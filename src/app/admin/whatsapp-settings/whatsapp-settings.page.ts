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

interface QuickReply {
  shortcut: string;
  message: string;
}

interface AutoReply {
  enabled: boolean;
  welcomeMessage: string;
  awayMessage: string;
}

interface WhatsAppSettings {
  phoneNumber: string;
  businessName: string;
  businessDescription: string;
  autoReply: AutoReply;
  quickReplies: QuickReply[];
}

@Component({
  selector: 'app-whatsapp-settings',
  templateUrl: './whatsapp-settings.page.html',
  styleUrls: ['./whatsapp-settings.page.scss'],
  standalone: true,
  imports: [
    IonicModule,
    CommonModule,
    FormsModule,
    FirebaseModule
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class WhatsAppSettingsPage implements OnInit {
  settings: WhatsAppSettings = {
    phoneNumber: '',
    businessName: '',
    businessDescription: '',
    autoReply: {
      enabled: false,
      welcomeMessage: '',
      awayMessage: ''
    },
    quickReplies: []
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
      const settingsDoc = await getDoc(doc(db, 'whatsappSettings', 'settings'));
      if (settingsDoc.exists()) {
        this.settings = settingsDoc.data() as WhatsAppSettings;
      } else {
        // If document doesn't exist, create it with default values
        await setDoc(doc(db, 'whatsappSettings', 'settings'), this.settings);
      }
    } catch (error) {
      console.error('Error loading settings from Firebase:', error);
      await this.showToast('Failed to load settings');
    }
  }

  addQuickReply() {
    this.settings.quickReplies.push({
      shortcut: '',
      message: ''
    });
  }

  removeQuickReply(index: number) {
    this.settings.quickReplies.splice(index, 1);
  }

  async saveSettings() {
    try {
      await setDoc(doc(db, 'whatsappSettings', 'settings'), this.settings);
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