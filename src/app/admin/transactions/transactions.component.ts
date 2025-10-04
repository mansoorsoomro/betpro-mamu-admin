import { Component, OnInit } from '@angular/core';
import { IonicModule, ModalController, IonicSafeString } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ToastController } from '@ionic/angular';
import { ImageViewerModalComponent } from './image-viewer-modal.component';
import { TransactionDetailsModalComponent } from './transaction-details-modal.component';
import { collection, query, where, getDocs, onSnapshot, doc, updateDoc } from 'firebase/firestore';
import { getFirestore } from 'firebase/firestore';
import { initializeApp } from 'firebase/app';
import { TimeAgoPipe } from 'src/app/shared/pipes/time-ago.pipe';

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

interface Transaction {
  id: string;
  userId: string;
  userName: string;
  type: 'deposit' | 'withdrawal';
  amount: number;
  status: 'pending' | 'completed' | 'rejected';
  date: Date;
  paymentMethod?: string;
  referenceId?: string;
  proofImageUrl?: string;
  accountTitle?: string;
  accountNumber?: string;
  bank?: string;
  phone?: number;
  BetProName?: string;
  BetProPassword?: string;
  BetProStatus?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  address?: string;
  userEmail?: string;
  senderName?: string;
  uid?: string;
  createdAt?: {
    seconds: number;
    nanoseconds: number;
  };
  updatedAt?: {
    seconds: number;
    nanoseconds: number;
  };
  userDetails?: any;
}

@Component({
  selector: 'app-transactions',
  templateUrl: './transactions.component.html',
  styleUrls: ['./transactions.component.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule, TransactionDetailsModalComponent, TimeAgoPipe]
})
export class TransactionsComponent implements OnInit {
  creditTransactions: Transaction[] = [];
  withdrawalTransactions: Transaction[] = [];
  filteredCreditTransactions: Transaction[] = [];
  filteredWithdrawalTransactions: Transaction[] = [];
  searchTerm: string = '';
  selectedFilter: string = 'deposit';
  isLoading: boolean = true;
  showAllTransactions: boolean = false;
  expandedTransactions: Set<string> = new Set();

  filters = [
    { value: 'deposit', label: 'Deposits' },
    { value: 'withdrawal', label: 'Withdrawals' }
  ];

  statusFilters = [
    { value: 'all', label: 'All Status' },
    { value: 'pending', label: 'Pending' },
    { value: 'completed', label: 'Completed' },
    { value: 'rejected', label: 'Rejected' }
  ];

  constructor(
    private router: Router,
    private toastController: ToastController,
    private modalController: ModalController
  ) {}

  ngOnInit() {
    this.selectedFilter = 'deposit';
    this.loadTransactions();
  }

  getTransactionIcon(type: string): string {
    switch (type) {
      case 'deposit':
        return 'add-circle-outline';
      case 'withdrawal':
        return 'remove-circle-outline';
      default:
        return 'swap-horizontal-outline';
    }
  }

  async fetchUserDetails(email: string): Promise<any> {
    try {
      const userDoc = await getDocs(query(collection(db, 'users'), where('email', '==', email)));
      if (!userDoc.empty) {
        const userData = userDoc.docs[0].data();
        return {
          ...userData,
          uid: userDoc.docs[0].id
        };
      }
      return null;
    } catch (error) {
      console.error('Error fetching user details:', error);
      return null;
    }
  }

  async loadTransactions() {
    this.isLoading = true;
    console.log('Loading transactions...');

    // Clear existing transactions
    this.creditTransactions = [];
    this.withdrawalTransactions = [];

    try {
      // First get all users
      const usersSnapshot = await getDocs(collection(db, 'users'));

      // For each user, set up real-time listeners
      for (const userDoc of usersSnapshot.docs) {
        const userData = userDoc.data();
        const userEmail = userData['email'];
        if (userEmail) {
          console.log('[*********************', userEmail, 'selectedFilter:', this.selectedFilter);
          if (this.selectedFilter === 'deposit') {
            // Set up real-time listener for deposit transactions
            const transactionsPath = `deposittransactions/${userEmail}/transactions`;
            onSnapshot(collection(db, transactionsPath), (transactionsSnapshot) => {
              const userTransactions = transactionsSnapshot.docs.map(doc => {
                const data = doc.data();
                
                // Map proof image URL from various possible field names
                const proofImageUrl = data['screenshot'] || data['proofImageUrl'] || data['depositImageUrl'] || data['receiptUrl'] || data['imageUrl'];
                
                return {
                  id: doc.id,
                  ...data,
                  type: 'deposit',
                  userEmail: userEmail,
                  firstName: userData['firstName'] || '',
                  lastName: userData['lastName'] || '',
                  BetProName: userData['BetProName'] || '',
                  BetProPassword: userData['BetProPassword'] || '',
                  date: data['date']?.toDate() || new Date(),
                  proofImageUrl: proofImageUrl // Explicitly set the proof image URL
                } as Transaction;
              });

              // Update credit transactions
              this.creditTransactions = [
                ...this.creditTransactions.filter(t => t.userEmail !== userEmail),
                ...(this.showAllTransactions ? userTransactions : userTransactions.filter(t => t.status === 'pending'))
              ];
              // Sort by date descending (newest first)
              this.creditTransactions.sort((a, b) => (b.date as any) - (a.date as any));
              this.filterTransactions();
            });
          }

          if (this.selectedFilter === 'withdrawal') {
            // Set up real-time listener for withdrawal transactions
            const transactionsPath = `credittransactions/${userEmail}/transactions`;
            onSnapshot(collection(db, transactionsPath), (transactionsSnapshot) => {
              const userTransactions = transactionsSnapshot.docs.map(doc => {
                const data = doc.data();
                
                // Map proof image URL from various possible field names
                const proofImageUrl = data['screenshot'] || data['proofImageUrl'] || data['withdrawalImageUrl'] || data['receiptUrl'] || data['imageUrl'];
                
                return {
                  id: doc.id,
                  ...data,
                  type: 'withdrawal',
                  userEmail: userEmail,
                  firstName: userData['firstName'] || '',
                  lastName: userData['lastName'] || '',
                  BetProName: userData['BetProName'] || '',
                  BetProPassword: userData['BetProPassword'] || '',
                  date: data['date']?.toDate() || new Date(),
                  proofImageUrl: proofImageUrl // Explicitly set the proof image URL
                } as Transaction;
              });

              // Update withdrawal transactions
              this.withdrawalTransactions = [
                ...this.withdrawalTransactions.filter(t => t.userEmail !== userEmail),
                ...(this.showAllTransactions ? userTransactions : userTransactions.filter(t => t.status === 'pending'))
              ];
              // Sort by date descending (newest first)
              this.withdrawalTransactions.sort((a, b) => (b.date as any) - (a.date as any));
              this.filterTransactions();
            });
          }

          if (this.selectedFilter === 'all') {
            // Set up real-time listeners for both types
            const depositPath = `deposittransactions/${userEmail}/transactions`;
            const withdrawalPath = `credittransactions/${userEmail}/transactions`;

            // Deposit transactions listener
            onSnapshot(collection(db, depositPath), (depositSnapshot) => {
              const depositTransactions = depositSnapshot.docs.map(doc => {
                const data = doc.data();
                
                // Map proof image URL from various possible field names
                const proofImageUrl = data['screenshot'] || data['proofImageUrl'] || data['depositImageUrl'] || data['receiptUrl'] || data['imageUrl'];
                
                return {
                  id: doc.id,
                  ...data,
                  type: 'deposit',
                  userEmail: userEmail,
                  firstName: userData['firstName'] || '',
                  lastName: userData['lastName'] || '',
                  BetProName: userData['BetProName'] || '',
                  BetProPassword: userData['BetProPassword'] || '',
                  date: data['date']?.toDate() || new Date(),
                  proofImageUrl: proofImageUrl // Explicitly set the proof image URL
                } as Transaction;
              });

              // Update credit transactions
              this.creditTransactions = [
                ...this.creditTransactions.filter(t => t.userEmail !== userEmail),
                ...(this.showAllTransactions ? depositTransactions : depositTransactions.filter(t => t.status === 'pending'))
              ];
            });

            // Withdrawal transactions listener
            onSnapshot(collection(db, withdrawalPath), (withdrawalSnapshot) => {
              const withdrawalTransactions = withdrawalSnapshot.docs.map(doc => {
                const data = doc.data();
                
                // Map proof image URL from various possible field names
                const proofImageUrl = data['screenshot'] || data['proofImageUrl'] || data['withdrawalImageUrl'] || data['receiptUrl'] || data['imageUrl'];
                
                return {
                  id: doc.id,
                  ...data,
                  type: 'withdrawal',
                  userEmail: userEmail,
                  firstName: userData['firstName'] || '',
                  lastName: userData['lastName'] || '',
                  BetProName: userData['BetProName'] || '',
                  BetProPassword: userData['BetProPassword'] || '',
                  date: data['date']?.toDate() || new Date(),
                  proofImageUrl: proofImageUrl // Explicitly set the proof image URL
                } as Transaction;
              });

              // Update withdrawal transactions
              this.withdrawalTransactions = [
                ...this.withdrawalTransactions.filter(t => t.userEmail !== userEmail),
                ...(this.showAllTransactions ? withdrawalTransactions : withdrawalTransactions.filter(t => t.status === 'pending'))
              ];
            });

            // Sort both arrays by date
            this.creditTransactions.sort((a, b) => (b.date as any) - (a.date as any));
            this.withdrawalTransactions.sort((a, b) => (b.date as any) - (a.date as any));
            this.filterTransactions();
          }
        }
      }
    } catch (error) {
      console.error('Error loading transactions:', error);
    } finally {
      this.isLoading = false;
    }
  }

  applyFilter(filter: string | number | undefined) {
    if (filter !== undefined) {
      this.selectedFilter = String(filter);
      this.loadTransactions();
    }
  }

  filterTransactions() {
    const filterBySearch = (transaction: Transaction) => {
      if (this.searchTerm === '') return true;
      
      const searchTermLower = this.searchTerm.toLowerCase();
      const firstName = (transaction.firstName || '').toLowerCase();
      const lastName = (transaction.lastName || '').toLowerCase();
      const fullName = `${firstName} ${lastName}`.trim();
      
      return fullName.includes(searchTermLower) ||
             transaction.id.toLowerCase().includes(searchTermLower);
    };

    // Filter based on selected type
    if (this.selectedFilter === 'deposit') {
      this.filteredCreditTransactions = this.creditTransactions.filter(filterBySearch);
      this.filteredWithdrawalTransactions = [];
    } else if (this.selectedFilter === 'withdrawal') {
      this.filteredCreditTransactions = [];
      this.filteredWithdrawalTransactions = this.withdrawalTransactions.filter(filterBySearch);
    } else {
      this.filteredCreditTransactions = this.creditTransactions.filter(filterBySearch);
      this.filteredWithdrawalTransactions = this.withdrawalTransactions.filter(filterBySearch);
    }

    console.log('Filtered credit transactions:', this.filteredCreditTransactions);
    console.log('Filtered withdrawal transactions:', this.filteredWithdrawalTransactions);
  }

  onSearch(event: any) {
    this.searchTerm = event.detail.value;
    this.filterTransactions();
  }

  async openImageViewer(imageUrl: string) {
    const modal = await this.modalController.create({
      component: ImageViewerModalComponent,
      componentProps: {
        imageUrl: imageUrl
      },
      cssClass: 'full-screen-image-viewer-modal'
    });
    await modal.present();
  }

  async updateTransactionStatus(transaction: Transaction, newStatus: 'completed' | 'rejected') {
    try {
      const collectionName = transaction.type === 'deposit' ? 'deposittransactions' : 'credittransactions';
      const transactionRef = doc(db, `${collectionName}/${transaction.userEmail}/transactions/${transaction.id}`);
      
      await updateDoc(transactionRef, {
        status: newStatus,
        updatedAt: new Date()
      });

      // Remove the transaction from the local list
      if (transaction.type === 'deposit') {
        this.creditTransactions = this.creditTransactions.filter(t => t.id !== transaction.id);
      } else {
        this.withdrawalTransactions = this.withdrawalTransactions.filter(t => t.id !== transaction.id);
      }
      
      this.filterTransactions();
      await this.showToast(`Transaction ${newStatus} successfully`);
    } catch (error) {
      console.error('Error updating transaction:', error);
      await this.showToast('Failed to update transaction status');
    }
  }

  toggleShowAll() {
    this.router.navigate(['/admin/transaction-status']);
  }

  goBack() {
    this.router.navigate(['/admin']);
  }

  async showToast(message: string) {
    const toast = await this.toastController.create({
      message,
      duration: 2000,
      position: 'bottom'
    });
    await toast.present();
  }

  openUserProfile(userId: string) {
    this.router.navigate(['/admin/user-details', userId], {
      queryParams: { source: 'transactions' }
    });
  }

  async openTransactionDetails(transaction: Transaction) {
    console.log('Opening transaction details for:', transaction);
    console.log('Transaction proofImageUrl:', transaction.proofImageUrl);
    console.log('All transaction fields:', Object.keys(transaction));
    
    const modal = await this.modalController.create({
      component: TransactionDetailsModalComponent,
      componentProps: {
        transaction: transaction
      }
    });

    await modal.present();

    const { data } = await modal.onWillDismiss();
    if (data?.action === 'viewProofImage') {
      this.openImageViewer(data.data);
    }
  }

  async showTransactionHistory(transaction: Transaction) {
    const modal = await this.modalController.create({
      component: 'ion-modal',
      componentProps: {
        header: 'Transaction History',
        content: `
          <ion-list>
            <ion-item>
              <ion-label>
                <h2>Created</h2>
                <p>${transaction.createdAt ? new Date(transaction.createdAt.seconds * 1000).toLocaleString() : 'N/A'}</p>
              </ion-label>
            </ion-item>
            <ion-item>
              <ion-label>
                <h2>Last Updated</h2>
                <p>${transaction.updatedAt ? new Date(transaction.updatedAt.seconds * 1000).toLocaleString() : 'N/A'}</p>
              </ion-label>
            </ion-item>
            <ion-item>
              <ion-label>
                <h2>Current Status</h2>
                <p>${transaction.status}</p>
              </ion-label>
            </ion-item>
          </ion-list>
        `
      }
    });
    await modal.present();
  }

  async showBetProDetails(details: { username: string, password: string }) {
    const modal = await this.modalController.create({
      component: 'ion-modal',
      componentProps: {
        header: 'BetPro Credentials',
        content: `
          <ion-content class="ion-padding">
            <ion-list>
              <ion-item>
                <ion-label>
                  <h2>BetPro Username</h2>
                  <p>${details.username}</p>
                </ion-label>
                <ion-button fill="clear" slot="end" (click)="copyToClipboard('${details.username}')">
                  <ion-icon name="copy-outline"></ion-icon>
                </ion-button>
              </ion-item>
              <ion-item>
                <ion-label>
                  <h2>BetPro Password</h2>
                  <p>${details.password}</p>
                </ion-label>
                <ion-button fill="clear" slot="end" (click)="copyToClipboard('${details.password}')">
                  <ion-icon name="copy-outline"></ion-icon>
                </ion-button>
              </ion-item>
            </ion-list>
          </ion-content>
        `
      }
    });
    await modal.present();
  }

  async copyToClipboard(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      this.showToast('Copied to clipboard');
    } catch (err) {
      this.showToast('Failed to copy');
    }
  }

  toggleTransactionExpansion(transactionId: string) {
    if (this.expandedTransactions.has(transactionId)) {
      this.expandedTransactions.delete(transactionId);
    } else {
      this.expandedTransactions.add(transactionId);
    }
  }

  isTransactionExpanded(transactionId: string): boolean {
    return this.expandedTransactions.has(transactionId);
  }
}

