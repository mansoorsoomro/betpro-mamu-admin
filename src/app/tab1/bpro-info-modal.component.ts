import { Component, Input, OnInit } from '@angular/core';
import { ModalController, ToastController } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { Toast } from '@capacitor/toast';
import { Browser } from '@capacitor/browser';
import { getFirestore, doc, getDoc } from 'firebase/firestore';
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
  selector: 'app-bpro-info-modal',
  template: `
    <ion-header>
      <ion-toolbar color="light">
        <ion-buttons slot="start">
          <ion-button (click)="dismiss()">
            <ion-icon name="arrow-back" slot="icon-only"></ion-icon>
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>
    
    <ion-content class="ion-padding">
      <div class="bpro-modal-content">
        <div class="credential-item">
          <h3 class="credential-title">BPro Username</h3>
          <div class="credential-card">
            <span class="credential-value">{{ username }}</span>
            <ion-button fill="clear" class="copy-btn" (click)="copyText(username)">
              <ion-icon name="copy-outline"></ion-icon>
            </ion-button>
          </div>
        </div>

        <div class="credential-item">
          <h3 class="credential-title">BPro Password</h3>
          <div class="credential-card">
            <span class="credential-value">{{ password }}</span>
            <ion-button fill="clear" class="copy-btn" (click)="copyText(password)">
              <ion-icon name="copy-outline"></ion-icon>
            </ion-button>
          </div>
        </div>

        <div class="bpro-link-section">
          <ion-button 
            expand="block" 
            class="bpro-link-btn" 
            (click)="openBProLink()"
            [disabled]="!bproLink">
            <ion-icon name="globe-outline" slot="start"></ion-icon>
            Open BPro
          </ion-button>
        </div>
      </div>
    </ion-content>
  `,
  styles: [`
    ion-header {
      box-shadow: none;
    }
    
    ion-toolbar {
      --background: white;
      --color: #1f2937;
    }
    
    ion-content {
      --background: white;
    }
    
    .bpro-modal-content {
      padding: 0;
      background: white;
    }

    .credential-item {
      margin-bottom: 24px;
    }

    .credential-title {
      font-size: 1.2rem;
      font-weight: 600;
      color: #1f2937;
      margin: 0 0 12px 0;
    }

    .credential-card {
      background: #f8f9fa;
      border: 1px solid #e9ecef;
      border-radius: 12px;
      padding: 16px 20px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .credential-value {
      font-size: 1rem;
      font-weight: 500;
      color: #374151;
      letter-spacing: 0.5px;
    }

    .copy-btn {
      --color: #6b7280;
      --padding-start: 8px;
      --padding-end: 8px;
      margin: 0;
    }

    .copy-btn ion-icon {
      font-size: 20px;
    }

    .bpro-link-section {
      margin-top: 32px;
      padding-top: 24px;
      border-top: 1px solid #e9ecef;
    }

    .bpro-link-btn {
      --background: #007bff;
      --background-activated: #0056b3;
      --background-hover: #0056b3;
      --color: white;
      --border-radius: 12px;
      --padding-top: 16px;
      --padding-bottom: 16px;
      font-weight: 600;
      font-size: 1rem;
      margin: 0;
    }

    .bpro-link-btn[disabled] {
      --background: #6c757d;
      --color: #dee2e6;
    }

    .bpro-link-btn ion-icon {
      font-size: 20px;
      margin-right: 8px;
    }
  `],
  standalone: true,
  imports: [CommonModule, IonicModule]
})
export class BproInfoModalComponent implements OnInit {
  @Input() username: string = '';
  @Input() password: string = '';
  bproLink: string | null = null;

  constructor(
    private modalController: ModalController,
    private toastController: ToastController
  ) {}

  ngOnInit() {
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

  async openBProLink() {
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

      // Open in Capacitor Browser using the same method as tabs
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

  async copyText(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      await Toast.show({
        text: 'Copied to clipboard',
        duration: 'short',
        position: 'bottom'
      });
    } catch (error) {
      console.error('Failed to copy:', error);
    }
  }

  dismiss() {
    this.modalController.dismiss();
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
} 