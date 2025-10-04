  import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ToastController, NavController } from '@ionic/angular';
import { IonicModule } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { initializeApp } from 'firebase/app';
import { getFirestore, doc, getDoc, setDoc } from 'firebase/firestore';
import { FirebaseModule } from '../../firebase.module';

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

interface WebsiteSettings {
  websiteName: string;
  websiteUrl: string;
  contactEmail: string;
  socialMedia: {
    facebook: string;
    twitter: string;
    instagram: string;
  };
  maintenanceMode: boolean;
  maintenanceMessage: string;
  seo: {
    metaTitle: string;
    metaDescription: string;
    keywords: string;
  };
}

@Component({
  selector: 'app-website-settings',
  templateUrl: './website-settings.page.html',
  styleUrls: ['./website-settings.page.scss'],
  standalone: true,
  imports: [
    IonicModule,
    CommonModule,
    FormsModule,
    FirebaseModule
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class WebsiteSettingsPage implements OnInit {
  settings: WebsiteSettings = {
    websiteName: '',
    websiteUrl: '',
    contactEmail: '',
    socialMedia: {
      facebook: '',
      twitter: '',
      instagram: ''
    },
    maintenanceMode: false,
    maintenanceMessage: '',
    seo: {
      metaTitle: '',
      metaDescription: '',
      keywords: ''
    }
  };

  constructor(
    private router: Router,
    private navCtrl: NavController,
    private toastController: ToastController
  ) {}

  ngOnInit() {
    this.loadSettings();
  }

  async loadSettings() {
    try {
      const settingsDoc = await getDoc(doc(db, 'websiteSettings', 'settings'));
      if (settingsDoc.exists()) {
        this.settings = settingsDoc.data() as WebsiteSettings;
      } else {
        // If document doesn't exist, create it with default values
        await setDoc(doc(db, 'websiteSettings', 'settings'), this.settings);
      }
    } catch (error) {
      console.error('Error loading settings from Firebase:', error);
      await this.showToast('Failed to load settings');
    }
  }

  async saveSettings() {
    try {
      await setDoc(doc(db, 'websiteSettings', 'settings'), this.settings);
      await this.showToast('Settings saved successfully');
      this.goBack();
    } catch (error) {
      console.error('Error saving settings to Firebase:', error);
      await this.showToast('Failed to save settings');
    }
  }

  goBack() {
    this.navCtrl.back();
  }

  async showToast(message: string) {
    const toast = await this.toastController.create({
      message,
      duration: 2000,
      position: 'bottom'
    });
    await toast.present();
  }
} 