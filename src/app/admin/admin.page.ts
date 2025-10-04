import { Component, OnInit, OnDestroy } from '@angular/core';
import { IonicModule, ModalController, Platform, AlertController } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Share } from '@capacitor/share';
import { Browser } from '@capacitor/browser';
import { Toast } from '@capacitor/toast';
import { EditInfoModalComponent } from './edit-info-modal/edit-info-modal.component';
import { ImageViewerComponent } from './image-viewer/image-viewer.component';
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, query, where, getDocs, onSnapshot, doc, setDoc, getDoc, updateDoc } from 'firebase/firestore';
import { FirebaseModule } from '../firebase.module';
import { Subscription } from 'rxjs';

const firebaseConfig = {
  apiKey: "AIzaSyAjCPVBgKKnPmeHwRmfhv4Eyyc8KRenHBk",
  authDomain: "betpro2-c5be0.firebaseapp.com",
  projectId: "betpro2-c5be0",
  storageBucket: "betpro2-c5be0.firebasestorage.app",
  messagingSenderId: "540912114924",
  appId: "1:540912114924:web:b37e1a52bc288d7fad99c9",
  measurementId: "G-W2Z5RM7GCK"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

@Component({
  selector: 'app-admin',
  templateUrl: './admin.page.html',
  styleUrls: ['./admin.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FirebaseModule]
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
  private adminInfoUnsubscribe: (() => void) | null = null;
  private backButtonSubscription: Subscription | undefined;

  constructor(
    private router: Router,
    private modalCtrl: ModalController,
    private platform: Platform,
    private alertController: AlertController
  ) {}

  ngOnInit() {
    this.loadStatistics();
    this.subscribeToInfoFromFirebase();
    this.loadUserCounts();
    // Setup back button handler
    this.setupBackButtonHandler();
  }

  ngOnDestroy() {
    if (this.adminInfoUnsubscribe) {
      this.adminInfoUnsubscribe();
      this.adminInfoUnsubscribe = null;
    }
    // Clean up back button subscription
    if (this.backButtonSubscription) {
      this.backButtonSubscription.unsubscribe();
    }
  }

  subscribeToInfoFromFirebase() {
    this.isLoadingInfo = true;
    const infoDocRef = doc(db, 'adminInfo', 'textInfo');
    this.adminInfoUnsubscribe = onSnapshot(infoDocRef, async (infoDoc) => {
      if (infoDoc.exists()) {
        const data = infoDoc.data();
        this.downloadInfo = data['downloadInfo'] || '';
        this.contactInfo = data['contactInfo'] || '';
        this.timeInfo = data['timeInfo'] || '';
      } else {
        // If document doesn't exist, create it with default values
        await setDoc(infoDocRef, {
          downloadInfo: this.downloadInfo,
          contactInfo: this.contactInfo,
          timeInfo: this.timeInfo
        });
      }
      this.isLoadingInfo = false;
    }, (error) => {
      console.error('Error loading info from Firebase:', error);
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

        // Update Firebase
        await updateDoc(doc(db, 'adminInfo', 'textInfo'), {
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
      // First get all users
      const usersSnapshot = await getDocs(collection(db, 'users'));
      
      // For each user, set up real-time listeners for transactions
      for (const userDoc of usersSnapshot.docs) {
        const userData = userDoc.data();
        const userEmail = userData['email'];

        if (userEmail) {
          // Set up real-time listener for deposit transactions
          const depositPath = `deposittransactions/${userEmail}/transactions`;
          onSnapshot(collection(db, depositPath), (depositSnapshot) => {
            const depositTransactions = depositSnapshot.docs.map(doc => {
              const data = doc.data();
              return {
                id: doc.id,
                ...data,
                type: 'deposit',
                userEmail: userEmail,
                firstName: userData['firstName'] || '',
                lastName: userData['lastName'] || '',
                date: data['date']?.toDate() || new Date()
              };
            });

            // Update deposit transactions
            this.creditTransactions = [
              ...this.creditTransactions.filter(t => t.userEmail !== userEmail),
              ...depositTransactions
            ];
            this.updateTransactionCounts();
          });

          // Set up real-time listener for withdrawal transactions
          const withdrawalPath = `credittransactions/${userEmail}/transactions`;
          onSnapshot(collection(db, withdrawalPath), (withdrawalSnapshot) => {
            const withdrawalTransactions = withdrawalSnapshot.docs.map(doc => {
              const data = doc.data();
              return {
                id: doc.id,
                ...data,
                type: 'withdrawal',
                userEmail: userEmail,
                firstName: userData['firstName'] || '',
                lastName: userData['lastName'] || '',
                date: data['date']?.toDate() || new Date()
              };
            });

            // Update withdrawal transactions
            this.withdrawalTransactions = [
              ...this.withdrawalTransactions.filter(t => t.userEmail !== userEmail),
              ...withdrawalTransactions
            ];
            this.updateTransactionCounts();
          });
        }
      }

      // Listen for pending users count
      const pendingUsersQuery = query(collection(db, 'users'), where('status', '==', 'pending'));
      onSnapshot(pendingUsersQuery, (snapshot) => {
        this.pendingUsersCount = snapshot.size;
        this.isLoadingPendingUsers = false;
      });

      // Listen for total users count and fetch all users
      const totalUsersQuery = query(collection(db, 'users'));
      onSnapshot(totalUsersQuery, (snapshot) => {
        // Filter out pending users from the total count
        const nonPendingUsers = snapshot.docs.filter(doc => {
          const userData = doc.data();
          return userData['status'] !== 'pending';
        });
        
        this.totalUsersCount = nonPendingUsers.length;
        this.users = nonPendingUsers.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        this.isLoadingTotalUsers = false;
      });

    } catch (error) {
      console.error('Error loading statistics:', error);
      this.isLoadingTransactions = false;
      this.isLoadingPendingUsers = false;
      this.isLoadingTotalUsers = false;
    }
  }

  private updateTransactionCounts() {
    // Count pending transactions from both credit and deposit transactions
    const pendingCreditTransactions = this.creditTransactions.filter(t => t.status === 'pending');
    const pendingWithdrawalTransactions = this.withdrawalTransactions.filter(t => t.status === 'pending');
    
    this.creditTransactionsCount = pendingCreditTransactions.length;
    this.withdrawalTransactionsCount = pendingWithdrawalTransactions.length;
    this.transactionsCount = this.creditTransactionsCount + this.withdrawalTransactionsCount;
    this.isLoadingTransactions = false;
  }

  async loadUserCounts() {
    try {
      this.isLoadingPendingUsers = true;
      this.isLoadingTotalUsers = true;
      
      // Load your counts here
      // After loading is complete:
      this.isLoadingPendingUsers = false;
      this.isLoadingTotalUsers = false;
    } catch (error) {
      console.error('Error loading user counts:', error);
      this.isLoadingPendingUsers = false;
      this.isLoadingTotalUsers = false;
    }
  }

  goBack() {
    // Clear authentication state
    localStorage.removeItem('isLogin');
    localStorage.removeItem('role');
    localStorage.removeItem('userData');
    
    // Navigate back to login page
    this.router.navigate(['/login'], { replaceUrl: true });
  }

  navigateTo(route: string) {
    switch (route) {
      case 'transactions':
        // if (this.transactionsCount > 0) {
        //   this.router.navigate(['/admin/transactions']);
        // }
        this.router.navigate(['/admin/transactions']);
        break;
      case 'pending-users':
        if (this.pendingUsersCount > 0) {
          const pendingUsers = this.users.filter(user => user.status === 'pending');
          this.router.navigate(['/admin/pending-users'], {
            state: { 
              users: pendingUsers.map(user => ({
                id: user.uid,
                name: `${user.firstName} ${user.lastName}`,
                contact: user.phone || '',
                balance: user.amount,
                status: user.status,
                email: user.email,
                createdAt: user.createdAt
              }))
            }
          });
        }
        break;
      case 'total-users':
        if (this.totalUsersCount > 0) {
          this.router.navigate(['/admin/total-users'], {
            state: { 
              users: this.users.map(user => ({
                id: user.uid,
                name: `${user.firstName} ${user.lastName}`,
                contact: user.phone || '',
                balance: user.amount,
                status: user.status,
                email: user.email
              }))
            }
          });
        }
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
      // Show exit confirmation dialog
      this.showExitConfirmation();
    });
  }

  /**
   * Shows a confirmation dialog asking the user if they want to exit the app
   * Uses Ionic's AlertController for better UX and native feel
   */
  private async showExitConfirmation() {
    // Use Ionic alert controller for better UX
    const alert = await this.alertController.create({
      header: 'Exit App',
      message: 'Do you want to exit the app?',
      buttons: [
        {
          text: 'Cancel',
          role: 'cancel',
          cssClass: 'secondary'
        },
        {
          text: 'Exit',
          handler: () => {
            this.exitApp();
          }
        }
      ]
    });

    await alert.present();
  }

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


}
