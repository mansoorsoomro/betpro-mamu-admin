import { Component, Input, OnInit } from '@angular/core';
import { IonicModule, ModalController, ToastController } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { getFirestore } from 'firebase/firestore';
import { OptimizedImageService } from '../../services/optimized-image.service';

interface TransactionHistory {
  type: 'deposit' | 'withdrawal';
  amount: number;
  date: Date;
  status: string;
}

@Component({
  selector: 'app-transaction-details-modal',
  template: `
    <ion-header>
      <ion-toolbar class="modal-header">
        <ion-title>Transaction Details</ion-title>
        <ion-buttons slot="end">
          <ion-button (click)="dismiss()" class="close-btn">CLOSE</ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>
    <ion-content class="ion-padding modal-content">
      <!-- Background Pattern -->
      <div class="background-pattern"></div>
      
      <!-- Sports Elements -->
      <div class="sports-elements">
        <div class="sport-icon sport-1">🏆</div>
        <div class="sport-icon sport-2">⚽</div>
        <div class="sport-icon sport-3">🏀</div>
        <div class="sport-icon sport-4">🎾</div>
        <div class="sport-icon sport-5">🏈</div>
        <div class="sport-icon sport-6">🏐</div>
      </div>

      <div class="transaction-details-container">
        <!-- Proof Image Section -->
        <div class="detail-section" *ngIf="transaction.proofImageUrl">
          <h3>Proof Image</h3>
          <div class="proof-image-container" (click)="viewProofImage()">
            <img [src]="optimizedImageUrl" alt="Transaction Proof" class="proof-image" loading="lazy">
            <div class="image-overlay">
              <ion-icon name="expand-outline"></ion-icon>
              <span>Click to view full image</span>
            </div>
          </div>
        </div>

        <!-- BetPro Details Section -->
        <div class="detail-section" *ngIf="userDetails?.BetProName">
          <h3>BetPro Credentials</h3>
          <ion-list lines="none">
            <ion-item>
              <ion-label>
                <h2>BetPro Username</h2>
                <p>{{ userDetails.BetProName }}</p>
              </ion-label>
              <ion-button fill="clear" slot="end" (click)="copyToClipboard(userDetails.BetProName)" class="copy-btn">
                <ion-icon name="copy-outline"></ion-icon>
              </ion-button>
            </ion-item>
            <ion-item>
              <ion-label>
                <h2>BetPro Password</h2>
                <p>{{ userDetails.BetProPassword }}</p>
              </ion-label>
              <ion-button fill="clear" slot="end" (click)="copyToClipboard(userDetails.BetProPassword)" class="copy-btn">
                <ion-icon name="copy-outline"></ion-icon>
              </ion-button>
            </ion-item>
          </ion-list>
        </div>

        <!-- Transaction Summary Section -->
        <div class="detail-section">
          <h3>Transaction Summary</h3>
          <ion-list lines="none">
            <ion-item>
              <ion-label>
                <h2>Total Deposits</h2>
                <p class="amount credit-amount">+ {{ totalDeposits | number:'1.0-0' }} PKR</p>
              </ion-label>
            </ion-item>
            <ion-item>
              <ion-label>
                <h2>Total Withdrawals</h2>
                <p class="amount withdrawal-amount">- {{ totalWithdrawals | number:'1.0-0' }} PKR</p>
              </ion-label>
            </ion-item>
          </ion-list>
        </div>

        <!-- Transaction History Section 
        <div class="detail-section">
          <h3>Transaction History</h3>
          <ion-list lines="none">
            <ion-item *ngFor="let history of transactionHistory">
              <ion-label>
                <h2>{{ history.type | titlecase }}</h2>
                <p>{{ history.date | date:'medium' }}</p>
              </ion-label>
              <div slot="end">
                <p class="amount" [class]="history.type === 'deposit' ? 'credit-amount' : 'withdrawal-amount'">
                  {{ history.type === 'deposit' ? '+' : '-' }}{{ history.amount | number:'1.0-0' }} PKR
                </p>
                <p class="status" [class]="history.status">{{ history.status }}</p>
              </div>
            </ion-item>
          </ion-list>
        </div> -->

      </div>
    </ion-content>
  `,
  styles: [`
    :host {
      --background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    }

    .modal-header {
      --background: linear-gradient(135deg, rgba(255, 255, 255, 0.1), rgba(255, 255, 255, 0.05));
      backdrop-filter: blur(15px);
      border: 1px solid rgba(255, 255, 255, 0.2);
      --color: white;
    }

    ion-title {
      color: white;
      font-weight: 700;
      background: linear-gradient(45deg, #ffffff, #f0f0f0);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }

    .close-btn {
      --color: white;
      --background: rgba(255, 255, 255, 0.2);
      --border-radius: 8px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      backdrop-filter: blur(10px);
      transition: all 0.3s ease;

      &:hover {
        --background: rgba(255, 255, 255, 0.25);
        transform: scale(1.05);
      }
    }

    .modal-content {
      --background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      position: relative;
      overflow: hidden;
    }

    .background-pattern {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: 
        radial-gradient(circle at 20% 80%, rgba(255, 255, 255, 0.1) 0%, transparent 50%),
        radial-gradient(circle at 80% 20%, rgba(255, 255, 255, 0.1) 0%, transparent 50%),
        radial-gradient(circle at 40% 40%, rgba(255, 255, 255, 0.05) 0%, transparent 50%);
      z-index: 1;
    }

    .sports-elements {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      pointer-events: none;
      z-index: 1;

      .sport-icon {
        position: absolute;
        font-size: 1.5rem;
        opacity: 0.08;
        animation: float 6s ease-in-out infinite;

        &.sport-1 {
          top: 15%;
          left: 10%;
          animation-delay: 0s;
        }
        &.sport-2 {
          top: 25%;
          right: 15%;
          animation-delay: 1s;
        }
        &.sport-3 {
          top: 65%;
          left: 5%;
          animation-delay: 2s;
        }
        &.sport-4 {
          top: 75%;
          right: 10%;
          animation-delay: 3s;
        }
        &.sport-5 {
          top: 45%;
          left: 20%;
          animation-delay: 4s;
        }
        &.sport-6 {
          top: 35%;
          right: 25%;
          animation-delay: 5s;
        }
      }
    }

    .transaction-details-container {
      padding: 16px;
      z-index: 2;
      position: relative;
    }

    .detail-section {
      margin-bottom: 24px;
      background: rgba(255, 255, 255, 0.95);
      border-radius: 18px;
      padding: 20px;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
      backdrop-filter: blur(15px);
      border: 1px solid rgba(255, 255, 255, 0.3);
      transition: all 0.3s ease;

      &:hover {
        transform: translateY(-2px);
        box-shadow: 0 12px 32px rgba(0, 0, 0, 0.2);
        background: rgba(255, 255, 255, 0.98);
      }
    }

    .detail-section h3 {
      font-size: 18px;
      font-weight: 600;
      margin-bottom: 16px;
      color: #333333;
      background: linear-gradient(45deg, #667eea, #764ba2);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }

    .proof-image-container {
      position: relative;
      width: 100%;
      height: 200px;
      border-radius: 12px;
      overflow: hidden;
      cursor: pointer;
      background: rgba(238, 238, 238, 0.8);
      backdrop-filter: blur(10px);
      transition: all 0.3s ease;

      &:hover {
        transform: scale(1.02);
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.2);
      }
    }

    .proof-image {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .image-overlay {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0, 0, 0, 0.4);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      color: white;
      opacity: 0;
      transition: opacity 0.3s;
    }

    .proof-image-container:hover .image-overlay {
      opacity: 1;
    }

    .image-overlay ion-icon {
      font-size: 32px;
      margin-bottom: 8px;
    }

    ion-list {
      background: transparent;
      padding: 0;
    }

    ion-item {
      --padding-start: 0px;
      --padding-end: 0px;
      --background: transparent;
      border-bottom: 1px solid rgba(238, 238, 238, 0.8);
      margin-bottom: 0;
      border-radius: 0;
      --inner-padding-end: 0;
      transition: all 0.3s ease;

      &:hover {
        --background: rgba(255, 255, 255, 0.1);
        border-radius: 8px;
      }
    }

    ion-item:last-child {
      border-bottom: none;
    }

    ion-item ion-label {
      margin-top: 10px;
      margin-bottom: 10px;
    }

    ion-item h2 {
      font-size: 14px;
      font-weight: 500; 
      margin-bottom: 4px;
      color: #666666;
    }

    ion-item p {
      font-size: 16px;
      color: #333333;
      font-weight: 600; 
    }

    .copy-btn {
      --color: #667eea;
      --background: rgba(102, 126, 234, 0.1);
      --border-radius: 8px;
      transition: all 0.3s ease;

      &:hover {
        --background: rgba(102, 126, 234, 0.2);
        transform: scale(1.1);
      }

      ion-icon {
        font-size: 18px;
      }
    }

    .amount {
      font-size: 16px;
      font-weight: 700;
    }

    .credit-amount {
      color: #16a34a;
    }

    .withdrawal-amount {
      color: #dc2626;
    }

    .status {
      font-size: 12px;
      text-transform: uppercase;
      margin-top: 4px;
      font-weight: 700;
    }

    .status.pending {
      color: #ea580c;
    }

    .status.completed {
      color: #16a34a;
    }

    .status.rejected {
      color: #dc2626;
    }

    @keyframes float {
      0%, 100% {
        transform: translateY(0px);
      }
      50% {
        transform: translateY(-10px);
      }
    }

    @media (max-width: 576px) {
      .transaction-details-container {
        padding: 12px;
      }

      .detail-section {
        padding: 16px;
      }
    }
  `],
  standalone: true,
  imports: [IonicModule, CommonModule]
})
export class TransactionDetailsModalComponent implements OnInit {
  @Input() transaction: any;
  transactionHistory: TransactionHistory[] = [];
  totalDeposits: number = 0;
  totalWithdrawals: number = 0;
  netBalance: number = 0;
  userDetails: any = null; // New property to store fetched user details
  optimizedImageUrl: string = '';

  constructor(
    private modalCtrl: ModalController,
    private toastCtrl: ToastController,
    private optimizedImageService: OptimizedImageService
  ) {}

  async ngOnInit() {
    console.log('Transaction Details Modal - Transaction object:', this.transaction);
    console.log('Transaction Details Modal - proofImageUrl:', this.transaction?.proofImageUrl);
    console.log('Transaction Details Modal - All transaction fields:', Object.keys(this.transaction || {}));
    
    // Load optimized image URL
    if (this.transaction?.proofImageUrl) {
      this.optimizedImageUrl = await this.optimizedImageService.getMediumQualityUrl(this.transaction.proofImageUrl);
    }
    
    await this.loadUserDetails(); // Fetch user details on init
    await this.loadTransactionHistory();
  }

  async loadUserDetails() {
    try {
      const db = getFirestore();
      if (this.transaction.userEmail) {
        const usersRef = collection(db, 'users');
        const q = query(usersRef, where('email', '==', this.transaction.userEmail));
        const querySnapshot = await getDocs(q);
        if (!querySnapshot.empty) {
          this.userDetails = querySnapshot.docs[0].data();
        } else {
          console.warn('User not found for email:', this.transaction.userEmail);
        }
      }
    } catch (error) {
      console.error('Error fetching user details:', error);
    }
  }

  async loadTransactionHistory() {
    try {
      const db = getFirestore();
      const userEmail = this.transaction.userEmail;
      
      // Load deposit transactions
      const depositPath = `deposittransactions/${userEmail}/transactions`;
      const depositSnapshot = await getDocs(collection(db, depositPath));
      const depositTransactions = depositSnapshot.docs.map(doc => ({
        type: 'deposit' as const,
        amount: doc.data()['amount'] || 0,
        date: doc.data()['date']?.toDate() || new Date(),
        status: doc.data()['status'] || 'pending'
      }));

      // Load withdrawal transactions
      const withdrawalPath = `credittransactions/${userEmail}/transactions`;
      const withdrawalSnapshot = await getDocs(collection(db, withdrawalPath));
      const withdrawalTransactions = withdrawalSnapshot.docs.map(doc => ({
        type: 'withdrawal' as const,
        amount: doc.data()['amount'] || 0,
        date: doc.data()['date']?.toDate() || new Date(),
        status: doc.data()['status'] || 'pending'
      }));

      // Combine and sort all transactions
      this.transactionHistory = [...depositTransactions, ...withdrawalTransactions]
        .sort((a, b) => b.date.getTime() - a.date.getTime());

      // Calculate totals only for completed transactions
      this.totalDeposits = depositTransactions
        .filter(t => t.status === 'completed')
        .reduce((sum, t) => sum + t.amount, 0);
      
      this.totalWithdrawals = withdrawalTransactions
        .filter(t => t.status === 'completed')
        .reduce((sum, t) => sum + t.amount, 0);
      
      this.netBalance = this.totalDeposits - this.totalWithdrawals;
    } catch (error) {
      console.error('Error loading transaction history:', error);
    }
  }

  dismiss() {
    this.modalCtrl.dismiss();
  }

  viewProofImage() {
    this.modalCtrl.dismiss({ action: 'viewProofImage', data: this.transaction.proofImageUrl });
  }

  async copyToClipboard(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      const toast = await this.toastCtrl.create({
        message: 'Copied to clipboard',
        duration: 2000,
        position: 'bottom'
      });
      await toast.present();
    } catch (err) {
      const toast = await this.toastCtrl.create({
        message: 'Failed to copy',
        duration: 2000,
        position: 'bottom'
      });
      await toast.present();
    }
  }
}