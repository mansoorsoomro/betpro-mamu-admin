import { Component, OnInit, OnDestroy, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { IonicModule, ModalController, Platform, AlertController } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Share } from '@capacitor/share';
import { Browser } from '@capacitor/browser';
import { Toast } from '@capacitor/toast';
import { EditInfoModalComponent } from './edit-info-modal/edit-info-modal.component';
import { ImageViewerComponent } from './image-viewer/image-viewer.component';
import { FirebaseModule } from '../firebase.module';
import { Subscription } from 'rxjs';
import { PerformanceService } from '../services/performance.service';
import { OptimizedFirebaseService } from '../services/optimized-firebase.service';
import { NetworkMonitorService, NetworkStatus } from '../services/network-monitor.service';

// Firebase configuration moved to OptimizedFirebaseService

@Component({
  selector: 'app-admin',
  templateUrl: './admin.page.html',
  styleUrls: ['./admin.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FirebaseModule],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class AdminPage implements OnInit, OnDestroy {
  transactionsCount: number = 0;
  creditTransactionsCount: number = 0;
  withdrawalTransactionsCount: number = 0;
  pendingUsersCount: number = 0;
  totalUsersCount: number = 0;
  downloadInfo: string = '';
  contactInfo: string = '';
  timeInfo: string = '';
  users: any[] = [];
  creditTransactions: any[] = [];
  withdrawalTransactions: any[] = [];
  isLoadingTransactions = true;
  isLoadingPendingUsers = true;
  isLoadingTotalUsers = true;
  isLoadingInfo = true;
  networkStatus: NetworkStatus = {
    isOnline: true,
    speed: 'unknown',
    latency: 0,
    lastChecked: new Date()
  };
  private adminInfoUnsubscribe: (() => void) | null = null;
  private adminAllowUnsubscribe: (() => void) | null = null;
  private backButtonSubscription: Subscription | undefined;
  private networkSubscription: Subscription | undefined;

  constructor(
    private router: Router,
    private modalCtrl: ModalController,
    private platform: Platform,
    private alertController: AlertController,
    private performanceService: PerformanceService,
    private optimizedFirebaseService: OptimizedFirebaseService,
    private networkMonitorService: NetworkMonitorService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    // First check admin allow status before loading anything
    this.checkAdminAllowStatus();
    // Load critical data first with retry mechanism
    this.loadSimpleCounts();
    this.subscribeToInfoFromFirebase();
    this.loadUserCounts();
    // Setup back button handler
    this.setupBackButtonHandler();
    // Start network monitoring
    this.startNetworkMonitoring();
    // Subscribe to admin allow status changes
    this.subscribeToAdminAllowStatus();
  }

  ngOnDestroy() {
    if (this.adminInfoUnsubscribe) {
      this.adminInfoUnsubscribe();
      this.adminInfoUnsubscribe = null;
    }
    if (this.adminAllowUnsubscribe) {
      this.adminAllowUnsubscribe();
      this.adminAllowUnsubscribe = null;
    }
    // Clean up back button subscription
    if (this.backButtonSubscription) {
      this.backButtonSubscription.unsubscribe();
    }
    // Clean up network monitoring
    if (this.networkSubscription) {
      this.networkSubscription.unsubscribe();
    }
    this.networkMonitorService.destroy();
  }

  subscribeToInfoFromFirebase() {
    this.isLoadingInfo = true;
    
    // Use optimized service for better performance
    this.adminInfoUnsubscribe = this.optimizedFirebaseService.subscribeToAdminInfo((data) => {
      this.downloadInfo = data.downloadInfo;
      this.contactInfo = data.contactInfo;
      this.timeInfo = data.timeInfo;
      this.isLoadingInfo = false;
    });
  }

  async editInfo(type: string) {
    const modal = await this.modalCtrl.create({
      component: EditInfoModalComponent,
      componentProps: {
        infoText: type === 'download' ? this.downloadInfo : 
                 type === 'time' ? this.timeInfo :
                 type === 'contact' ? this.contactInfo : '',
        type: type
      }
    });

    await modal.present();

    const { data } = await modal.onWillDismiss();
    if (data) {
      try {
        // Update local state
        if (data.type === 'download') {
          this.downloadInfo = data.text;
        } else if (data.type === 'time') {
          this.timeInfo = data.text;
        } else if (data.type === 'contact') {
          this.contactInfo = data.text;
        }

        // Update Firebase using optimized service
        await this.optimizedFirebaseService.updateAdminInfo({
          downloadInfo: this.downloadInfo,
          contactInfo: this.contactInfo,
          timeInfo: this.timeInfo
        });

        // Show success message
        await Toast.show({
          text: 'Information updated successfully',
          duration: 'short',
          position: 'bottom'
        });
      } catch (error) {
        console.error('Error updating info:', error);
        await Toast.show({
          text: 'Failed to update information',
          duration: 'short',
          position: 'bottom'
        });
      }
    }
  }

  async loadStatistics() {
    try {
      console.log('Starting to load statistics...');
      
      // Load user counts first (most critical data)
      const userCounts = await this.optimizedFirebaseService.getUserCounts();
      console.log('User counts loaded:', userCounts);
      
      this.pendingUsersCount = userCounts.pendingUsers;
      this.totalUsersCount = userCounts.totalUsers;
      this.users = userCounts.users;
      this.isLoadingPendingUsers = false;
      this.isLoadingTotalUsers = false;
      
      console.log('Updated UI - Pending Users:', this.pendingUsersCount, 'Total Users:', this.totalUsersCount);
      
      // Force UI update
      this.cdr.detectChanges();

      // Load transaction counts in background to avoid blocking UI
      setTimeout(async () => {
        try {
          console.log('Loading transaction counts...');
          const transactionCounts = await this.optimizedFirebaseService.getTransactionCounts();
          console.log('Transaction counts loaded:', transactionCounts);
          
          this.transactionsCount = transactionCounts.totalTransactions;
          this.creditTransactionsCount = transactionCounts.creditTransactions;
          this.withdrawalTransactionsCount = transactionCounts.withdrawalTransactions;
          this.isLoadingTransactions = false;
          
          console.log('Updated UI - Transactions:', this.transactionsCount);
          
          // Force UI update
          this.cdr.detectChanges();
        } catch (error) {
          console.error('Error loading transaction counts:', error);
          this.isLoadingTransactions = false;
        }
      }, 100);

    } catch (error) {
      console.error('Error loading statistics:', error);
      this.isLoadingTransactions = false;
      this.isLoadingPendingUsers = false;
      this.isLoadingTotalUsers = false;
    }
  }

  // Simple counts loading
  async loadSimpleCounts() {
    try {
      console.log('Loading simple counts...');
      
      // Load user counts directly
      const userCounts = await this.optimizedFirebaseService.getUserCounts();
      this.pendingUsersCount = userCounts.pendingUsers;
      this.totalUsersCount = userCounts.totalUsers;
      this.isLoadingPendingUsers = false;
      this.isLoadingTotalUsers = false;
      
      console.log('User counts updated:', {
        pending: this.pendingUsersCount,
        total: this.totalUsersCount
      });
      
      // Force UI update
      this.cdr.detectChanges();
      
      // Load transaction counts separately
      setTimeout(async () => {
        try {
          const transactionCounts = await this.optimizedFirebaseService.getTransactionCounts();
          this.transactionsCount = transactionCounts.totalTransactions;
          this.isLoadingTransactions = false;
          
          console.log('Transaction count updated:', this.transactionsCount);
          this.cdr.detectChanges();
        } catch (error) {
          console.error('Error loading transaction counts:', error);
          this.isLoadingTransactions = false;
          this.cdr.detectChanges();
        }
      }, 200);
      
    } catch (error) {
      console.error('Error loading simple counts:', error);
      this.isLoadingPendingUsers = false;
      this.isLoadingTotalUsers = false;
      this.isLoadingTransactions = false;
      this.cdr.detectChanges();
    }
  }

  // Old methods removed - now using OptimizedFirebaseService


  async loadUserCounts() {
    // This method is now handled by loadStatistics() for better performance
    // Keeping it for compatibility but making it instant
    this.isLoadingPendingUsers = false;
    this.isLoadingTotalUsers = false;
  }

  async loadStatisticsWithRetry(maxRetries: number = 3) {
    let retries = 0;
    while (retries < maxRetries) {
      try {
        await this.loadStatistics();
        break; // Success, exit retry loop
      } catch (error) {
        retries++;
        console.warn(`Statistics load attempt ${retries} failed:`, error);
        
        if (retries >= maxRetries) {
          console.error('Failed to load statistics after all retries');
          // Set fallback values
          this.transactionsCount = 0;
          this.creditTransactionsCount = 0;
          this.withdrawalTransactionsCount = 0;
          this.pendingUsersCount = 0;
          this.totalUsersCount = 0;
          this.isLoadingTransactions = false;
          this.isLoadingPendingUsers = false;
          this.isLoadingTotalUsers = false;
        } else {
          // Wait before retry (exponential backoff)
          await new Promise(resolve => setTimeout(resolve, 1000 * retries));
        }
      }
    }
  }

  async refreshStatistics() {
    // Clear all caches and reload statistics
    this.optimizedFirebaseService.clearAllCaches();
    this.isLoadingTransactions = true;
    this.isLoadingPendingUsers = true;
    this.isLoadingTotalUsers = true;
    await this.loadSimpleCounts();
  }

  async refreshCounts(event?: Event) {
    if (event) {
      event.stopPropagation();
    }
    console.log('Manually refreshing counts...');
    
    // Clear all caches to get fresh data
    this.optimizedFirebaseService.clearAllCaches();
    this.performanceService.clearAllCache();
    
    this.isLoadingTransactions = true;
    this.isLoadingPendingUsers = true;
    this.isLoadingTotalUsers = true;
    this.cdr.detectChanges();
    await this.loadSimpleCounts();
  }

  goBack() {
    // Clear authentication state
    localStorage.removeItem('isLogin');
    localStorage.removeItem('role');
    localStorage.removeItem('userData');
    
    // Navigate back to login page
    this.router.navigate(['/login'], { replaceUrl: true });
  }

  async navigateTo(route: string) {
    console.log('Navigating to:', route);
    
    // Ensure users data is loaded before navigation
    if (route === 'total-users' || route === 'pending-users') {
      if (this.users.length === 0) {
        console.log('Users data not loaded, loading now...');
        await this.loadSimpleCounts();
      }
    }
    
    switch (route) {
      case 'transactions':
        // if (this.transactionsCount > 0) {
        //   this.router.navigate(['/admin/transactions']);
        // }
        this.router.navigate(['/admin/transactions']);
        break;
      case 'pending-users':
        console.log('Navigating to pending users, current data:', {
          pendingUsersCount: this.pendingUsersCount,
          usersLength: this.users.length
        });
        
        const pendingUsers = this.users.filter(user => user.status === 'pending');
        console.log('Filtered pending users:', pendingUsers);
        
        // Always navigate, even if no pending users
        this.router.navigate(['/admin/pending-users'], {
          state: { 
            users: pendingUsers.map(user => ({
              id: user.uid || user.id,
              name: `${user.firstName || ''} ${user.lastName || ''}`.trim() || 'Unknown User',
              contact: user.phone || '',
              balance: user.amount || 0,
              status: user.status || 'pending',
              email: user.email || '',
              createdAt: user.createdAt || new Date().toISOString()
            }))
          }
        });
        break;
      case 'total-users':
        console.log('Navigating to total users, current data:', {
          totalUsersCount: this.totalUsersCount,
          usersLength: this.users.length,
          users: this.users
        });
        
        // If no users data, try to load it
        if (this.users.length === 0) {
          console.log('No users data available, loading fresh data...');
          try {
            const userCounts = await this.optimizedFirebaseService.getUserCounts();
            this.users = userCounts.users;
            console.log('Loaded fresh users data:', this.users.length);
          } catch (error) {
            console.error('Failed to load users data:', error);
          }
        }
        
        // Always navigate, even if no users (let the component handle empty state)
        this.router.navigate(['/admin/total-users'], {
          state: { 
            users: this.users.map(user => ({
              id: user.uid || user.id,
              name: `${user.firstName || ''} ${user.lastName || ''}`.trim() || 'Unknown User',
              contact: user.phone || '',
              balance: user.amount || 0,
              status: user.status || 'unknown',
              email: user.email || ''
            }))
          }
        });
        break;
      case 'user-history':
        this.router.navigate(['/admin/user-history']);
        break;
      case 'website-settings':
        this.router.navigate(['/admin/website-settings']);
        break;
      case 'whatsapp-settings':
        this.router.navigate(['/admin/whatsapp-settings']);
        break;
      case 'payment-settings':
        this.router.navigate(['/admin/payment-settings']);
        break;
      case 'add-payment':
        this.router.navigate(['/admin/add-payment']);
        break;
      case 'cards':
        this.router.navigate(['/admin/cards']);
        break;
      case 'admin-profile':
        this.router.navigate(['/admin/admin-profile']);
        break;
      case 'summary-report':
        this.router.navigate(['/admin/summary-report']);
        break;
    }
  }

  async onShare() {
    try {
      const shareData = {
                  title: 'BatPro App Admin',
          text: 'Join me on BatPro App - The best sports betting platform!',
        url: 'https://batproapp.app',
                  dialogTitle: 'Share BatPro App'
      };
      
      await Share.share(shareData);
    } catch (error) {
      await Toast.show({
        text: 'Unable to share at this moment',
        duration: 'short',
        position: 'bottom'
      });
    }
  }

  async onHelp() {
    try {
      const whatsappNumber = '03103208154'; // Using the support number from the info card
      const whatsappUrl = `https://wa.me/${whatsappNumber}?text=Hi, I need help with Betpro Master admin panel`;
      await Browser.open({ url: whatsappUrl });
    } catch (error) {
      await Toast.show({
        text: 'Unable to open WhatsApp',
        duration: 'short',
        position: 'bottom'
      });
    }
  }

  async viewImage(imageUrl: string, imageName: string) {
    const modal = await this.modalCtrl.create({
      component: ImageViewerComponent,
      componentProps: {
        imageUrl: imageUrl,
        imageName: imageName,
        uploadDate: new Date().toLocaleDateString()
      }
    });

    await modal.present();
  }

  private setupBackButtonHandler() {
    // Subscribe to hardware back button events with high priority (10)
    this.backButtonSubscription = this.platform.backButton.subscribeWithPriority(10, () => {
      // Do nothing on back press (prevent exit or navigation)
      return;
    });
  }

  private startNetworkMonitoring() {
    this.networkSubscription = this.networkMonitorService.networkStatus$.subscribe(status => {
      this.networkStatus = status;
      this.cdr.detectChanges();
    });
  }

  public getNetworkSpeedIcon(): string {
    return this.networkMonitorService.getSpeedIcon(this.networkStatus.speed);
  }

  public getNetworkSpeedColor(): string {
    return this.networkMonitorService.getSpeedColor(this.networkStatus.speed);
  }

  public getNetworkSpeedText(): string {
    return this.networkMonitorService.getSpeedText(this.networkStatus.speed);
  }

  public refreshNetworkStatus(): void {
    this.networkMonitorService.manualCheck();
  }

  public getNetworkStatusText(): string {
    if (!this.networkStatus.isOnline) {
      return 'Offline';
    }
    
    const speedText = this.getNetworkSpeedText();
    const latencyText = this.networkStatus.latency > 0 ? ` (${this.networkStatus.latency}ms)` : '';
    
    return `${speedText}${latencyText}`;
  }

  /**
   * Shows a confirmation dialog asking the user if they want to exit the app
   * Uses Ionic's AlertController for better UX and native feel
   */
  // Removed exit confirmation alert per requirement

  /**
   * Exits the app using cross-platform methods
   * Handles both Cordova/Capacitor mobile apps and web browsers
   */
  private exitApp() {
    // Cross-platform app exit
    if (this.platform.is('cordova') || this.platform.is('capacitor')) {
      // For mobile apps
      (window as any).navigator?.app?.exitApp?.();
    } else {
      // For web apps, close the window
      window.close();
    }
  }

  /**
   * Check admin allow status on page load
   * If allow !== 1, logout immediately
   */
  private async checkAdminAllowStatus() {
    try {
      const allowStatus = await this.optimizedFirebaseService.getAdminAllowStatus();
      console.log('Admin allow status on load:', allowStatus);
      
      if (allowStatus !== 1) {
        console.warn('Admin access denied. Allow status:', allowStatus);
        await this.logoutAdmin('Admin access has been disabled');
      }
    } catch (error) {
      console.error('Error checking admin allow status:', error);
      // On error, allow access but log the error
      // You can change this behavior if needed
    }
  }

  /**
   * Subscribe to admin allow status changes
   * Automatically logout if allow status changes to !== 1
   */
  private subscribeToAdminAllowStatus() {
    this.adminAllowUnsubscribe = this.optimizedFirebaseService.subscribeToAdminAllowStatus((allow) => {
      console.log('Admin allow status changed:', allow);
      
      if (allow !== 1) {
        console.warn('Admin access revoked. Logging out...');
        this.logoutAdmin('Admin access has been disabled');
      }
    });
  }

  /**
   * Logout admin and redirect to login page
   */
  private async logoutAdmin(message?: string) {
    try {
      // Clear authentication state
      localStorage.removeItem('isLogin');
      localStorage.removeItem('role');
      localStorage.removeItem('userData');
      
      // Show toast message if provided
      if (message) {
        await Toast.show({
          text: message,
          duration: 'long',
          position: 'bottom'
        });
      }
      
      // Small delay to ensure toast is shown
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Navigate to login page
      this.router.navigate(['/login'], { replaceUrl: true });
    } catch (error) {
      console.error('Error during logout:', error);
      // Still navigate to login even if toast fails
      this.router.navigate(['/login'], { replaceUrl: true });
    }
  }

}
