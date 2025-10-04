import { Component, OnInit } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { getFirestore, doc, getDoc } from 'firebase/firestore';
import { AlertController, ToastController, MenuController } from '@ionic/angular';
import { Browser } from '@capacitor/browser';
import { initializeApp } from 'firebase/app';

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
  selector: 'app-tabs',
  templateUrl: 'tabs.page.html',
  styleUrls: ['tabs.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule]
})
export class TabsPage implements OnInit {
  userStatus: 'pending' | 'active' | 'inactive' = 'pending';
  userName: string = '';
  currentTab: string = 'dashboard';
  bproLink: string | null = null;

  constructor(
    private router: Router,
    private alertController: AlertController,
    private toastController: ToastController,
    private menuController: MenuController
  ) {}

  ngOnInit() {
    this.loadUserStatus();
    this.loadUserData();
    this.loadBProLink();
  }

  async loadBProLink() {
    try {
      const docRef = doc(db, 'tab2link', 'tab2link');
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        this.bproLink = docSnap.data()['tab2link'] || null;
      }
    } catch (error) {
      console.error('Error loading BPro link:', error);
    }
  }

  async loadUserStatus() {
    try {
      const userData = localStorage.getItem('userData');
      if (userData) {
        const parsedUserData = JSON.parse(userData);
        const userEmail = parsedUserData.email;
        
        if (userEmail) {
          const db = getFirestore();
          const userRef = doc(db, 'users', userEmail);
          const userDoc = await getDoc(userRef);
          
          if (userDoc.exists()) {
            const userData = userDoc.data();
            this.userStatus = userData['status'] || 'pending';
          }
        }
      }
    } catch (error) {
      console.error('Error loading user status:', error);
      this.userStatus = 'inactive';
    }
  }

  loadUserData() {
    try {
      const userData = localStorage.getItem('userData');
      if (userData) {
        const parsedUserData = JSON.parse(userData);
        this.userName = parsedUserData.name || parsedUserData.email || 'User';
      }
    } catch (error) {
      console.error('Error loading user data:', error);
    }
  }

  async navigateToTab(tab: string) {
    this.currentTab = tab;
    
    // Close the sidebar menu
    await this.menuController.close('start');
    
    switch (tab) {
      case 'dashboard':
        this.router.navigate(['/tabs/tab1']);
        break;
      case 'bpro':
        // Open BPro in in-app browser using the same method as tab2
        await this.openBProInAppBrowser();
        break;
      case 'withdraw':
        this.router.navigate(['/tabs/tab3']);
        break;
    }
  }

  private async openBProInAppBrowser() {
    if (!this.bproLink) {
      await this.showToast('BPro link not available. Please try again later.', 'error');
      return;
    }

    try {
      // Show loading toast
      const loadingToast = await this.toastController.create({
        message: 'Opening BPro...',
        duration: 1000,
        position: 'top',
        cssClass: 'loading-toast'
      });
      await loadingToast.present();

      // Open in Capacitor Browser using the same method as tab2
      await Browser.open({ url: this.bproLink });

    } catch (error) {
      console.error('Error opening BPro:', error);
      
      // Fallback to regular browser
      try {
        window.open(this.bproLink, '_blank');
      } catch (fallbackError) {
        console.error('Fallback error:', fallbackError);
        await this.showToast('Unable to open BPro. Please try again.', 'error');
      }
    }
  }

  async goToProfile() {
    // Close the sidebar menu
    await this.menuController.close('start');
    this.router.navigate(['/profile']);
  }

  async onHelp() {
    // Close the sidebar menu
    await this.menuController.close('start');
    
    // WhatsApp support functionality
    const phoneNumber = '+1234567890'; // Replace with actual support number
    const message = 'Hi, I need help with my betting app.';
    const whatsappUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  }

  async onShare() {
    // Close the sidebar menu
    await this.menuController.close('start');
    
    if (navigator.share) {
      navigator.share({
        title: 'BatPro App',
        text: 'Check out this amazing betting app!',
        url: window.location.href
      });
    } else {
      // Fallback for browsers that don't support Web Share API
      const shareUrl = window.location.href;
      navigator.clipboard.writeText(shareUrl).then(() => {
        this.showToast('Link copied to clipboard!', 'success');
      });
    }
  }

  getStatusIcon(status: string): string {
    switch (status) {
      case 'active':
        return 'shield-checkmark';
      case 'pending':
        return 'time';
      case 'inactive':
        return 'alert-circle';
      default:
        return 'help-circle';
    }
  }

  async logout() {
    const alert = await this.alertController.create({
      header: 'Confirm Logout',
      message: 'Are you sure you want to logout? You will need to sign in again to access your account.',
      buttons: [
        {
          text: 'Cancel',
          role: 'cancel',
          cssClass: 'alert-button-cancel'
        },
        {
          text: 'Logout',
          role: 'destructive',
          cssClass: 'alert-button-confirm',
          handler: () => {
            this.performLogout();
          }
        }
      ],
      cssClass: 'logout-alert'
    });

    await alert.present();
  }

  private async performLogout() {
    try {
      // Close the sidebar menu
      await this.menuController.close('start');
      
      // Show loading toast
      const loadingToast = await this.toastController.create({
        message: 'Logging out...',
        duration: 1000,
        position: 'top',
        cssClass: 'loading-toast'
      });
      await loadingToast.present();

      // Clear all user data
      localStorage.removeItem('isLogin');
      localStorage.removeItem('role');
      localStorage.removeItem('userData');
      
      // Clear any other app-specific data
      sessionStorage.clear();
      
      // Wait a moment for the toast to show
      setTimeout(async () => {
        // Show success message
        await this.showToast('Successfully logged out!', 'success');
        
        // Navigate to login page
        this.router.navigate(['/login'], { replaceUrl: true });
      }, 1000);

    } catch (error) {
      console.error('Error during logout:', error);
      await this.showToast('Error during logout. Please try again.', 'error');
    }
  }

  private async showToast(message: string, type: 'success' | 'error' | 'info' = 'info') {
    const toast = await this.toastController.create({
      message: message,
      duration: 3000,
      position: 'top',
      cssClass: `toast-${type}`,
      buttons: [
        {
          text: '✕',
          role: 'cancel'
        }
      ]
    });
    await toast.present();
  }

  onNotifications() {
    // Handle notifications - you can implement this based on your needs
    console.log('Notifications clicked');
    // You could navigate to a notifications page or show a modal
  }
}
