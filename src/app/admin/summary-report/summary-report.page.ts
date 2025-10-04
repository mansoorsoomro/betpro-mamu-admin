import { Component, OnInit, OnDestroy } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { RouterModule } from '@angular/router';
import { TransactionService, Transaction } from '../../services/transaction.service';
import { CommonModule } from '@angular/common';
import { collection, query, getDocs } from 'firebase/firestore';
import { getFirestore } from 'firebase/firestore';

interface SummaryData {
  approvedDeposits: number;
  rejectedDeposits: number;
  approvedWithdrawals: number;
  rejectedWithdrawals: number;
}

@Component({
  selector: 'app-summary-report',
  templateUrl: './summary-report.page.html',
  styleUrls: ['./summary-report.page.scss'],
  standalone: true,
  imports: [IonicModule, RouterModule, CommonModule]
})
export class SummaryReportPage implements OnInit, OnDestroy {
  todaySummary: SummaryData = {
    approvedDeposits: 0,
    rejectedDeposits: 0,
    approvedWithdrawals: 0,
    rejectedWithdrawals: 0
  };
  yesterdaySummary: SummaryData = {
    approvedDeposits: 0,
    rejectedDeposits: 0,
    approvedWithdrawals: 0,
    rejectedWithdrawals: 0
  };
  monthSummary: SummaryData = {
    approvedDeposits: 0,
    rejectedDeposits: 0,
    approvedWithdrawals: 0,
    rejectedWithdrawals: 0
  };
  loading: boolean = true;
  private db = getFirestore();
  private lastLoadedDate: string | null = null;
  private dateCheckInterval: any;

  constructor(private transactionService: TransactionService) { }

  ngOnInit() {
    this.loadSummaryData();
    this.startDateChangeWatcher();
  }

  ngOnDestroy() {
    if (this.dateCheckInterval) {
      clearInterval(this.dateCheckInterval);
    }
  }

  ionViewWillEnter() {
    this.loadSummaryData();
  }

  private async loadSummaryData() {
    try {
      this.loading = true;
      const transactions = await this.fetchAllTransactions();

      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const todayEnd = new Date(today);
      todayEnd.setHours(23, 59, 59, 999);

      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayEnd = new Date(yesterday);
      yesterdayEnd.setHours(23, 59, 59, 999);

      const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
      const lastDayOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0, 23, 59, 59, 999);

      console.log(today);
      console.log(todayEnd);
      this.todaySummary = this.calculateSummary(transactions, today, todayEnd);
      console.log(this.todaySummary);
      console.log(yesterday);
      console.log(yesterdayEnd);
      this.yesterdaySummary = this.calculateSummary(transactions, yesterday, yesterdayEnd);
      console.log(this.yesterdaySummary);
      this.monthSummary = this.calculateSummary(transactions, firstDayOfMonth, lastDayOfMonth);
    } catch (error) {
      console.error('Error loading summary data:', error);
    } finally {
      this.loading = false;
    }
  }

  private async fetchAllTransactions(): Promise<Transaction[]> {
    const depositTransactions = await this.fetchTransactions('deposittransactions', 'deposit');
    const withdrawalTransactions = await this.fetchTransactions('credittransactions', 'withdrawal');
    return [...depositTransactions, ...withdrawalTransactions];
  }

  private async fetchTransactions(collectionName: string, type: 'deposit' | 'withdrawal'): Promise<Transaction[]> {
    const transactions: Transaction[] = [];
    const debugInfo: any[] = [];
    const usersSnapshot = await getDocs(collection(this.db, 'users'));
    
    for (const userDoc of usersSnapshot.docs) {
      const userData = userDoc.data();
      const userEmail = userData['email'];
      
      if (userEmail) {
        const transactionsPath = `${collectionName}/${userEmail}/transactions`;
        const transactionsSnapshot = await getDocs(collection(this.db, transactionsPath));
        
        transactionsSnapshot.docs.forEach(doc => {
          const data = doc.data();
          
          let transactionDate: Date;
          if (data['createdAt']?.seconds) {
            transactionDate = new Date(data['createdAt'].seconds * 1000);
          } else if (data['createdAt']?.toDate) {
            transactionDate = data['createdAt'].toDate();
          } else if (data['date']?.seconds) {
            transactionDate = new Date(data['date'].seconds * 1000);
          } else if (data['date']?.toDate) {
            transactionDate = data['date'].toDate();
          } else {
            transactionDate = new Date();
          }
          
          const transaction = {
            ...data,
            id: doc.id,
            userId: userEmail,
            type: type,
            amount: data['amount'] || 0,
            status: data['status'] || 'pending',
            date: transactionDate,
            firstName: userData['firstName'] || '',
            lastName: userData['lastName'] || ''
          } as Transaction;

          // Collect debug info
          debugInfo.push({
            date: transactionDate.toISOString(),
            type: type,
            status: transaction.status,
            amount: transaction.amount,
            user: userEmail
          });
          
          transactions.push(transaction);
        });
      }
    }
    // Print a single summary log for all transactions fetched in this call
    console.log(`[DEBUG] ${type} transactions fetched:`, debugInfo);
    return transactions;
  }

  private calculateSummary(transactions: Transaction[], startDate: Date, endDate: Date): SummaryData {
    const summary: SummaryData = {
      approvedDeposits: 0,
      rejectedDeposits: 0,
      approvedWithdrawals: 0,
      rejectedWithdrawals: 0
    };

    transactions.forEach(transaction => {
      const transactionDate = transaction.date;
      if (transactionDate >= startDate && transactionDate <= endDate) {
        if (transaction.type === 'deposit') {
          if (transaction.status === 'completed') {
            summary.approvedDeposits += transaction.amount;
          } else if (transaction.status === 'rejected') {
            summary.rejectedDeposits += transaction.amount;
          }
        } else if (transaction.type === 'withdrawal') {
          if (transaction.status === 'completed') {
            summary.approvedWithdrawals += transaction.amount;
          } else if (transaction.status === 'rejected') {
            summary.rejectedWithdrawals += transaction.amount;
          }
        }
      }
    });

    return summary;
  }

  private startDateChangeWatcher() {
    this.lastLoadedDate = this.getCurrentDateString();
    this.dateCheckInterval = setInterval(() => {
      const currentDate = this.getCurrentDateString();
      if (currentDate !== this.lastLoadedDate) {
        this.lastLoadedDate = currentDate;
        this.loadSummaryData();
      }
    }, 60 * 1000); // check every minute
  }

  private getCurrentDateString(): string {
    const now = new Date();
    return now.toISOString().split('T')[0]; // "YYYY-MM-DD"
  }

  // Helper methods for UI date display
  getCurrentDate(): string {
    const now = new Date();
    return now.toLocaleDateString('en-US', { 
      weekday: 'long', 
      month: 'short', 
      day: 'numeric' 
    });
  }

  getYesterdayDate(): string {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    return yesterday.toLocaleDateString('en-US', { 
      weekday: 'long', 
      month: 'short', 
      day: 'numeric' 
    });
  }

  getCurrentMonth(): string {
    const now = new Date();
    return now.toLocaleDateString('en-US', { 
      month: 'long', 
      year: 'numeric' 
    });
  }
}
