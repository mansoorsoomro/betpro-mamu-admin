import { Component, OnInit } from '@angular/core';
import { IonicModule, NavController } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ToastController } from '@ionic/angular';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.page.html',
  styleUrls: ['./profile.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule]
})
export class ProfilePage implements OnInit {
  addAmount: any = '';
  user = {
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    amount: 0,
    status: ''
  };

  constructor(
    private router: Router,
    private navCtrl: NavController,
    private toastController: ToastController
  ) {}

  ngOnInit() {
    this.loadUserData();
  }

  loadUserData() {
    const userData = localStorage.getItem('userData');
    console.log('Raw userData from localStorage:', userData);
    
    if (userData) {
      const parsedUserData = JSON.parse(userData);
      console.log('Parsed userData:', parsedUserData);
      
      this.user = {
        firstName: parsedUserData.firstName || 'Not available',
        lastName: parsedUserData.lastName || '',
        email: parsedUserData.email || 'Not available',
        phone: parsedUserData.phone || 'Not available',
        amount: parsedUserData.amount || 0,
        status: parsedUserData.status || 'inactive'
      };
      
      console.log('Processed user object:', this.user);
    } else {
      console.log('No userData found in localStorage');
    }
  }

  async addFunds() {
    if (this.addAmount <= 0) {
      const toast = await this.toastController.create({
        message: 'Please enter a valid amount',
        duration: 2000,
        color: 'warning',
        position: 'bottom'
      });
      toast.present();
      return;
    }

    // Here you would typically make an API call to add funds
    this.user.amount += this.addAmount;
    
    const toast = await this.toastController.create({
      message: `Successfully added $${this.addAmount} to your account`,
      duration: 2000,
      color: 'dark',
      position: 'bottom'
    });
    toast.present();
    
    this.addAmount = 0;
  }

  goBack() {
    this.router.navigate(['/tabs']);
  }

  openEditProfile() {
    // Navigate to edit profile page
    this.router.navigate(['/edit-profile']);
  }

  openBettingHistory() {
    // Navigate to betting history page
    this.router.navigate(['/betting-history']);
  }

  openActiveBets() {
    // Navigate to active bets page
    this.router.navigate(['/active-bets']);
  }

  openBettingLimits() {
    // Navigate to betting limits page
    this.router.navigate(['/betting-limits']);
  }

  openResponsibleGaming() {
    this.navCtrl.navigateForward('/responsible-gaming');
  }

  openNotifications() {
    // Navigate to notifications settings page
    this.router.navigate(['/notifications']);
  }

  openAboutUs() {
    this.navCtrl.navigateForward('/about-us');
  }

  makeCall() {
    // Open phone dialer with BetPro phone number
    window.open('tel:03001222227', '_system');
  }

  openWhatsApp() {
    // Open WhatsApp with BetPro number
    const whatsappUrl = `https://wa.me/923001222227?text=Hello BetPro, I need assistance`;
    window.open(whatsappUrl, '_system');
  }

  sendEmail() {
    // Open email client
    const emailUrl = `mailto:support@betpro.pk?subject=Support Request&body=Hello BetPro Team,`;
    window.open(emailUrl, '_system');
  }

  logout() {
    // Clear user data and navigate to login
    localStorage.removeItem('isLogin');
    localStorage.removeItem('role');
    localStorage.clear();
    this.router.navigate(['/login']);
  }
} 