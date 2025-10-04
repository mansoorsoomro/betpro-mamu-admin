import { Component, OnInit } from '@angular/core';
import { IonicModule, NavController, ToastController } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';

interface Admin {
  id: string;
  name: string;
  email: string;
  phone: string;
  lastLogin: Date;
}

@Component({
  selector: 'app-admin-profile',
  templateUrl: './admin-profile.page.html',
  styleUrls: ['./admin-profile.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule]
})
export class AdminProfilePage implements OnInit {
  admin: Admin = {
    id: 'ADM001',
    name: 'Admin User',
          email: 'admin@batproapp.com',
    phone: '+92 310 3208154',
    lastLogin: new Date()
  };

  constructor(
    private router: Router,
    private navCtrl: NavController,
    private toastController: ToastController
  ) {}

  ngOnInit() {
    // Load admin data from service
  }

  goBack() {
    this.navCtrl.back();
  }

  openWebsiteSettings() {
    this.router.navigate(['/admin/website-settings']);
  }

  openWhatsAppSettings() {
    this.router.navigate(['/admin/whatsapp-settings']);
  }

  openPaymentSettings() {
    this.router.navigate(['/admin/payment-settings']);
  }

  openSecuritySettings() {
    this.router.navigate(['/admin/security-settings']);
  }

  async logout() {
    // const toast = await this.toastController.create({
    //   message: 'Logging out...',
    //   duration: 2000,
    //   position: 'bottom'
    // });
    // await toast.present();

    // Clear admin session
    localStorage.removeItem('isLogin');
    localStorage.removeItem('role');
    localStorage.clear();
    this.router.navigate(['/login']);
  }
} 