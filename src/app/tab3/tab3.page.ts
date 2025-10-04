import { Component, OnInit, OnDestroy } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { getFirestore, doc, getDoc, collection, addDoc, query, where, getDocs, updateDoc, onSnapshot } from 'firebase/firestore';

interface Bank {
  id: string;
  name: string;
  icon: string;
}

type TransactionStatus = 'pending' | 'completed' | 'rejected' | 'cancelled';

interface CreditTransaction {
  id: string;
  amount: number;
  bank: string;
  date: Date;
  status: TransactionStatus;
  senderName: string;
  accountNumber: string;
}

@Component({
  selector: 'app-tab3',
  templateUrl: 'tab3.page.html',
  styleUrls: ['tab3.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule]
})
export class Tab3Page implements OnInit, OnDestroy {
  creditAmount: number | null = null;
  selectedBank: Bank | null = null;
  senderName: string = '';
  accountNumber: string = '';
  bankName: string = '';
  creditTransactions: CreditTransaction[] = [];
  userStatus: 'pending' | 'active' | 'inactive' = 'pending';
  isSubmitting: boolean = false;
  cancelingTransactionId: string | null = null;
  readonly MIN_AMOUNT = 500;
  showAllTransactions: boolean = false;
  private unsubscribeTransactions: (() => void) | null = null;

  constructor(private router: Router) {}

  get displayedTransactions(): CreditTransaction[] {
    if (this.showAllTransactions) {
      return this.creditTransactions;
    }
    return this.creditTransactions.slice(0, 4);
  }

  toggleShowAllTransactions() {
    this.showAllTransactions = !this.showAllTransactions;
  }

  banks: Bank[] = [
    {
      id: 'hdfc',
      name: 'EasyPaisa',
      icon: 'card'
    },
    {
      id: 'icici',
      name: 'JazzCash',
      icon: 'card'
    },
    {
      id: 'sbi',
      name: 'Pakistan Bank',
      icon: 'card'
    }
  ];

  ngOnInit() {
    this.loadUserStatus();
    this.setupRealTimeTransactions();
  }

  ngOnDestroy() {
    if (this.unsubscribeTransactions) {
      this.unsubscribeTransactions();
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

  setupRealTimeTransactions() {
    try {
      const userData = localStorage.getItem('userData');
      if (userData) {
        const parsedUserData = JSON.parse(userData);
        const userEmail = parsedUserData.email;
        
        if (userEmail) {
          const db = getFirestore();
          const userTransactionsRef = collection(db, `credittransactions/${userEmail}/transactions`);
          
          // Set up real-time listener
          this.unsubscribeTransactions = onSnapshot(userTransactionsRef, (querySnapshot) => {
            this.creditTransactions = [];
            querySnapshot.forEach((doc) => {
              const data = doc.data();
              this.creditTransactions.push({
                id: doc.id,
                amount: data['amount'],
                bank: data['bank'],
                date: data['date'].toDate(),
                status: data['status'],
                senderName: data['senderName'],
                accountNumber: data['accountNumber']
              });
            });
            
            // Sort transactions by date (newest first)
            this.creditTransactions.sort((a, b) => b.date.getTime() - a.date.getTime());
          }, (error) => {
            console.error('Error in real-time listener:', error);
          });
        }
      }
    } catch (error) {
      console.error('Error setting up real-time listener:', error);
    }
  }

  selectBank(bank: Bank) {
    console.log('Selecting bank:', bank);
    this.selectedBank = bank;
    console.log('Selected bank is now:', this.selectedBank);
    
    // Clear form fields when selecting a new bank
    this.senderName = '';
    this.accountNumber = '';
    this.bankName = '';
    
    // Force change detection
    setTimeout(() => {
      console.log('Bank selection updated:', this.selectedBank);
    }, 0);
  }

  trackByBankId(index: number, bank: Bank): string {
    return bank.id;
  }

  isBankSelected(bank: Bank): boolean {
    return this.selectedBank?.id === bank.id;
  }

  getSelectedBankName(): string {
    return this.selectedBank?.name || 'No bank selected';
  }

  isPakistanBank(): boolean {
    return this.selectedBank?.id === 'sbi';
  }

  isFormValid(): boolean {
    if (this.hasPendingTransaction()) {
      return false;
    }
    const baseValidation = !!(
      this.creditAmount &&
      this.creditAmount >= this.MIN_AMOUNT &&
      this.selectedBank &&
      this.senderName.trim() &&
      this.accountNumber.trim()
    );

    if (this.isPakistanBank()) {
      return baseValidation && !!this.bankName.trim();
    }

    return baseValidation;
  }

  hasPendingTransaction(): boolean {
    return this.creditTransactions.some(transaction => transaction.status === 'pending');
  }

  getAmountError(): string {
    if (this.creditAmount === null || this.creditAmount === undefined) {
      return '';
    }
    if (this.creditAmount < this.MIN_AMOUNT) {
      return `Minimum amount is ${this.MIN_AMOUNT}`;
    }
    return '';
  }

  async submitCredit() {
    if (this.isFormValid() && this.selectedBank) {
      this.isSubmitting = true;
      try {
        const userData = localStorage.getItem('userData');
        if (userData) {
          const parsedUserData = JSON.parse(userData);
          const userEmail = parsedUserData.email;
          
          if (userEmail) {
            const db = getFirestore();
            const userTransactionsRef = collection(db, `credittransactions/${userEmail}/transactions`);
            
            const transaction = {
              userEmail: userEmail,
              amount: this.creditAmount!,
              bank: this.isPakistanBank() ? `${this.selectedBank.name} - ${this.bankName}` : this.selectedBank.name,
              date: new Date(),
              status: 'pending' as TransactionStatus,
              senderName: this.senderName,
              accountNumber: this.accountNumber
            };

            const docRef = await addDoc(userTransactionsRef, transaction);
            
            // Add to local array
            this.creditTransactions.unshift({
              id: docRef.id,
              ...transaction
            });
            
            // Reset form
            this.creditAmount = null;
            this.selectedBank = null;
            this.senderName = '';
            this.accountNumber = '';
            this.bankName = '';

            // Navigate to tab1
            this.router.navigate(['/tabs/tab1']);
          }
        }
      } catch (error) {
        console.error('Error submitting transaction:', error);
      } finally {
        this.isSubmitting = false;
      }
    }
  }

  async cancelTransaction(transaction: CreditTransaction) {
    this.cancelingTransactionId = transaction.id;
    try {
      const userData = localStorage.getItem('userData');
      if (userData) {
        const parsedUserData = JSON.parse(userData);
        const userEmail = parsedUserData.email;
        
        if (userEmail) {
          const db = getFirestore();
          const transactionRef = doc(db, `credittransactions/${userEmail}/transactions`, transaction.id);
          await updateDoc(transactionRef, {
            status: 'cancelled'
          });

          // Update local array
          const index = this.creditTransactions.findIndex(t => t.id === transaction.id);
          if (index !== -1) {
            this.creditTransactions[index].status = 'cancelled';
          }
        }
      }
    } catch (error) {
      console.error('Error canceling transaction:', error);
    } finally {
      this.cancelingTransactionId = null;
    }
  }

  getStatusColor(status: TransactionStatus): string {
    switch (status) {
      case 'pending':
        return '#f59e0b'; // Amber
      case 'completed':
        return '#22c55e'; // Green
      case 'rejected':
        return '#ef4444'; // Red
      case 'cancelled':
        return '#ef4444'; // Gray
      default:
        return '#64748b'; // Gray
    }
  }

  getStatusIcon(status: TransactionStatus): string {
    switch (status) {
      case 'pending':
        return 'time-outline';
      case 'completed':
        return 'checkmark-circle-outline';
      case 'rejected':
        return 'close-circle-outline';
      case 'cancelled':
        return 'close-circle-outline';
      default:
        return 'help-circle-outline';
    }
  }

  scrollToInput(event: any) {
    setTimeout(() => {
      const yOffset = event.target.getBoundingClientRect().top + window.scrollY - 100; // adjust offset as needed
      window.scrollTo({ top: yOffset, behavior: 'smooth' });
    }, 300); // delay to allow keyboard to open
  }
}
