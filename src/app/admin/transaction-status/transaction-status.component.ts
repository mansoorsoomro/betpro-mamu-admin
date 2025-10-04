import { Component, OnInit } from '@angular/core';
import { IonicModule, ModalController } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ToastController } from '@ionic/angular';
import { collection, query, where, getDocs, doc, updateDoc, onSnapshot } from 'firebase/firestore';
import { getFirestore } from 'firebase/firestore';
import { initializeApp } from 'firebase/app';
import { ImageViewerModalComponent } from '../transactions/image-viewer-modal.component';
import { TransactionDetailsModalComponent } from '../transactions/transaction-details-modal.component';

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
  status: 'pending' | 'completed' | 'rejected' | 'cancelled';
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
  selector: 'app-transaction-status',
  templateUrl: './transaction-status.component.html',
  styleUrls: ['./transaction-status.component.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule, TransactionDetailsModalComponent]
})
export class TransactionStatusComponent implements OnInit {
  creditTransactions: Transaction[] = [];
  withdrawalTransactions: Transaction[] = [];
  filteredCreditTransactions: Transaction[] = [];
  filteredWithdrawalTransactions: Transaction[] = [];
  searchTerm: string = '';
  selectedFilter: string = 'deposit';
  isLoading: boolean = true;

  constructor(
    private router: Router,
    private toastController: ToastController,
    private modalController: ModalController
  ) {}

  ngOnInit() {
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

  async loadTransactions() {
    this.isLoading = true;
    console.log('Loading transactions...');

    // Clear existing transactions
    this.creditTransactions = [];
    this.withdrawalTransactions = [];

    try {
      // First get all users
      const usersSnapshot = await getDocs(collection(db, 'users'));
      const allTransactions: Transaction[] = [];

      // For each user, set up real-time listeners
      for (const userDoc of usersSnapshot.docs) {
        const userData = userDoc.data();
        const userEmail = userData['email'];

        if (userEmail) {
          // Set up real-time listener for deposit transactions
          const depositPath = `deposittransactions/${userEmail}/transactions`;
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
                proofImageUrl: proofImageUrl, // Explicitly set the proof image URL
                date: data['date']?.toDate?.() 
                  || data['createdAt']?.toDate?.() 
                  || (data['date']?._seconds ? new Date(data['date']._seconds * 1000) : undefined)
                  || (data['createdAt']?._seconds ? new Date(data['createdAt']._seconds * 1000) : undefined)
                  || new Date()
              } as Transaction;
            });

            // Update credit transactions
            this.creditTransactions = [
              ...this.creditTransactions.filter(t => t.userEmail !== userEmail),
              ...depositTransactions.filter(t => t.status === 'completed' || t.status === 'rejected' || t.status === 'cancelled')
            ];
            // Sort by date descending (newest first)
            this.creditTransactions.sort((a, b) => (b.date as any) - (a.date as any));
            this.filterTransactions();
          });

          // Set up real-time listener for withdrawal transactions
          const withdrawalPath = `credittransactions/${userEmail}/transactions`;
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
                proofImageUrl: proofImageUrl, // Explicitly set the proof image URL
                date: data['date']?.toDate?.() 
                  || data['createdAt']?.toDate?.() 
                  || (data['date']?._seconds ? new Date(data['date']._seconds * 1000) : undefined)
                  || (data['createdAt']?._seconds ? new Date(data['createdAt']._seconds * 1000) : undefined)
                  || new Date()
              } as Transaction;
            });

            // Update withdrawal transactions
            this.withdrawalTransactions = [
              ...this.withdrawalTransactions.filter(t => t.userEmail !== userEmail),
              ...withdrawalTransactions.filter(t => t.status === 'completed' || t.status === 'rejected' || t.status === 'cancelled')
            ];
            // Sort by date descending (newest first)
            this.withdrawalTransactions.sort((a, b) => (b.date as any) - (a.date as any));
            this.filterTransactions();
          });
        }
      }
    } catch (error) {
      console.error('Error loading transactions:', error);
      await this.showToast('Error loading transactions');
    } finally {
      this.isLoading = false;
    }
  }

  applyFilter(filter: string) {
    this.selectedFilter = filter;
    this.filterTransactions();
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
    
    console.log('Current filter:', this.selectedFilter);
    console.log('All withdrawal transactions:', this.withdrawalTransactions);
    
    // Filter based on selected type and status
    if (this.selectedFilter === 'deposit') {
      this.filteredCreditTransactions = this.creditTransactions.filter(t => 
        t.status === 'completed' && filterBySearch(t)
      );
      this.filteredWithdrawalTransactions = [];
    } else if (this.selectedFilter === 'withdrawal') {
      this.filteredCreditTransactions = [];
      this.filteredWithdrawalTransactions = this.withdrawalTransactions.filter(t => 
        t.status === 'completed' && filterBySearch(t)
      );
    } else if (this.selectedFilter === 'rejected-deposit') {
      this.filteredCreditTransactions = this.creditTransactions.filter(t => 
        t.status === 'rejected' && filterBySearch(t)
      );
      this.filteredWithdrawalTransactions = [];
    } else if (this.selectedFilter === 'rejected-withdrawal') {
      this.filteredCreditTransactions = [];
      this.filteredWithdrawalTransactions = this.withdrawalTransactions.filter(t => 
        t.status === 'rejected' && filterBySearch(t)
      );
    } else if (this.selectedFilter === 'cancelled-withdrawal') {
      console.log('Filtering cancelled withdrawals');
      this.filteredCreditTransactions = [];
      this.filteredWithdrawalTransactions = this.withdrawalTransactions.filter(t => {
        console.log('Transaction status:', t.status);
        return t.status === 'cancelled' && filterBySearch(t);
      });
      console.log('Filtered cancelled withdrawals:', this.filteredWithdrawalTransactions);
    }
  }

  onSearch(event: any) {
    this.searchTerm = event.detail.value;
    this.filterTransactions();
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

  async updateTransactionStatus(transaction: Transaction, newStatus: 'completed' | 'rejected' | 'cancelled') {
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

  openUserProfile(userId: string) {
    this.router.navigate(['/admin/user-details', userId], {
      queryParams: { source: 'transactions' }
    });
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
} 