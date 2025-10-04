import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router, NavigationExtras } from '@angular/router';
import { ToastController } from '@ionic/angular';
import { IonicModule } from '@ionic/angular';
import { CommonModule, DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { getFirestore, doc, getDoc, updateDoc, collection, query, where, orderBy, limit, getDocs, addDoc } from 'firebase/firestore';

interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  amount: number;
  status: 'active' | 'inactive' | 'pending';
  joinDate: Date;
  phone: string;
  address: string;
  transaction: Transaction[];
  uid: string;
  createdAt: any;
  updatedAt: any;
  BetProName: string;
  BetProPassword: string;
  BetProStatus: boolean;
  Password: string;
}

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
  selector: 'app-user-details',
  templateUrl: './user-details.page.html',
  styleUrls: ['./user-details.page.scss'],
  standalone: true,
  imports: [
    IonicModule,
    CommonModule,
    FormsModule
  ],
  providers: [DatePipe],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class UserDetailsPage implements OnInit {
  user: User | null = null;
  transactions: Transaction[] = [];
  displayedTransactions: Transaction[] = [];
  showAllTransactions = false;
  isLoadingTransactions = false;
  isEditMode = false;
  showPassword = false;
  showBetProPassword = false;
  totalCompletedDeposit: number = 0;
  totalCompletedWithdrawal: number = 0;
  editedUser: User = {
    id: '',
    firstName: '',
    lastName: '',
    email: '',
    amount: 0,
    status: 'inactive',
    joinDate: new Date(),
    phone: '',
    address: '',
    transaction: [],
    uid: '',
    createdAt: null,
    updatedAt: null,
    BetProName: '',
    BetProPassword: '',
    BetProStatus: false,
    Password: ''
  };
  sourcePage: string = '';
  private db = getFirestore();

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private toastController: ToastController
  ) {}

  ngOnInit() {
    const userId = this.route.snapshot.paramMap.get('id');
    this.sourcePage = this.route.snapshot.queryParams['source'] || 'pending-users';
    
    if (userId) {
      this.loadUserDetails(userId);
    } else {
      this.goBack();
    }
  }

  async loadUserDetails(userId: string) {
    try {
      const userDoc = await getDoc(doc(this.db, 'users', userId));
      if (userDoc.exists()) {
        const userData = userDoc.data();
        this.user = {
          id: userId,
          firstName: userData['firstName'] || '',
          lastName: userData['lastName'] || '',
          email: userData['email'] || '',
          amount: userData['amount'] || 0,
          status: userData['status'] || 'pending',
          joinDate: userData['createdAt']?.toDate() || new Date(),
          phone: userData['phone'] || '',
          address: userData['address'] || '',
          transaction: userData['transaction'] || [],
          uid: userData['uid'] || userId,
          createdAt: userData['createdAt'],
          updatedAt: userData['updatedAt'],
          BetProName: userData['BetProName'] || '',
          BetProPassword: userData['BetProPassword'] || '',
          BetProStatus: userData['BetProStatus'] || false,
          Password: userData['Password'] || ''
        };
        this.editedUser = { ...this.user };
        console.log(userData);
        
        // Load user transactions after user data is loaded
        await this.loadUserTransactions(userId);
      } else {
        await this.showToast('User not found', 'error');
        this.goBack();
      }
    } catch (error) {
      console.error('Error loading user details:', error);
      await this.showToast('Failed to load user details', 'error');
      this.goBack();
    }
  }

  async loadUserTransactions(userId: string) {
    try {
      this.isLoadingTransactions = true;
      console.log(this.user)
      if (!this.user?.email) {
        console.error('User email not found');
        return;
      }

      // Load deposit transactions
      const depositPath = `deposittransactions/${this.user.email}/transactions`;
      const depositSnapshot = await getDocs(collection(this.db, depositPath));
      const depositTransactions = depositSnapshot.docs.map(doc => {
        const data = doc.data();
        
        // Map proof image URL from various possible field names
        const proofImageUrl = data['screenshot'] || data['proofImageUrl'] || data['depositImageUrl'] || data['receiptUrl'] || data['imageUrl'];
        
        return {
          id: doc.id,
          userId: userId,
          userName: `${this.user?.firstName || ''} ${this.user?.lastName || ''}`.trim(),
          type: 'deposit' as const,
          amount: doc.data()['amount'] || 0,
          status: doc.data()['status'] || 'pending',
          date: doc.data()['date']?.toDate() || new Date(),
          paymentMethod: doc.data()['paymentMethod'],
          referenceId: doc.data()['referenceId'],
          proofImageUrl: proofImageUrl, // Use the mapped proof image URL
          accountTitle: doc.data()['accountTitle'],
          accountNumber: doc.data()['accountNumber'],
          bank: doc.data()['bank'],
          phone: doc.data()['phone'],
          BetProName: doc.data()['BetProName'],
          BetProPassword: doc.data()['BetProPassword'],
          BetProStatus: doc.data()['BetProStatus'],
          firstName: this.user?.firstName,
          lastName: this.user?.lastName,
          email: this.user?.email,
          address: this.user?.address,
          userEmail: this.user?.email,
          createdAt: doc.data()['createdAt'],
          updatedAt: doc.data()['updatedAt']
        };
      });

      // Load withdrawal transactions
      const withdrawalPath = `credittransactions/${this.user.email}/transactions`;
      const withdrawalSnapshot = await getDocs(collection(this.db, withdrawalPath));
      const withdrawalTransactions = withdrawalSnapshot.docs.map(doc => {
        const data = doc.data();
        
        // Map proof image URL from various possible field names
        const proofImageUrl = data['screenshot'] || data['proofImageUrl'] || data['withdrawalImageUrl'] || data['receiptUrl'] || data['imageUrl'];
        
        return {
          id: doc.id,
          userId: userId,
          userName: `${this.user?.firstName || ''} ${this.user?.lastName || ''}`.trim(),
          type: 'withdrawal' as const,
          amount: doc.data()['amount'] || 0,
          status: doc.data()['status'] || 'pending',
          date: doc.data()['date']?.toDate() || new Date(),
          paymentMethod: doc.data()['paymentMethod'],
          referenceId: doc.data()['referenceId'],
          proofImageUrl: proofImageUrl, // Use the mapped proof image URL
          accountTitle: doc.data()['accountTitle'],
          accountNumber: doc.data()['accountNumber'],
          bank: doc.data()['bank'],
          phone: doc.data()['phone'],
          BetProName: doc.data()['BetProName'],
          BetProPassword: doc.data()['BetProPassword'],
          BetProStatus: doc.data()['BetProStatus'],
          firstName: this.user?.firstName,
          lastName: this.user?.lastName,
          email: this.user?.email,
          address: this.user?.address,
          userEmail: this.user?.email,
          createdAt: doc.data()['createdAt'],
          updatedAt: doc.data()['updatedAt']
        };
      });

      // Combine and sort all transactions
      this.transactions = [...depositTransactions, ...withdrawalTransactions]
        .sort((a, b) => b.date.getTime() - a.date.getTime());

      // Calculate totals for completed transactions
      this.totalCompletedDeposit = this.transactions
        .filter(t => t.type === 'deposit' && t.status === 'completed')
        .reduce((sum, t) => sum + (t.amount || 0), 0);

      this.totalCompletedWithdrawal = this.transactions
        .filter(t => t.type === 'withdrawal' && t.status === 'completed')
        .reduce((sum, t) => sum + (t.amount || 0), 0);

      // Initially show only 2 transactions
      this.updateDisplayedTransactions();

      console.log('Deposit Transactions:', depositTransactions);
      console.log('Withdrawal Transactions:', withdrawalTransactions);
      console.log('All Transactions:', this.transactions);

    } catch (error) {
      console.error('Error loading transactions:', error);
      await this.showToast('Failed to load transactions', 'error');
    } finally {
      this.isLoadingTransactions = false;
    }
  }

  updateDisplayedTransactions() {
    if (this.showAllTransactions) {
      this.displayedTransactions = [...this.transactions];
    } else {
      this.displayedTransactions = this.transactions.slice(0, 2);
    }
  }

  toggleShowAllTransactions() {
    this.showAllTransactions = !this.showAllTransactions;
    this.updateDisplayedTransactions();
  }

  viewAllTransactions() {
    // TODO: Navigate to full transaction history page
    this.showToast('View all transactions feature coming soon');
  }

  async sendPayment() {
    // TODO: Implement payment sending functionality
    this.showToast('Payment feature coming soon');
  }

  async toggleUserStatus() {
    if (!this.user) return;

    try {
      const newStatus = this.user.status === 'active' ? 'inactive' : 'active';
      await updateDoc(doc(this.db, 'users', this.user.id), {
        status: newStatus
      });
      
      this.user.status = newStatus;
      const message = newStatus === 'active' 
        ? 'User has been activated successfully' 
        : 'User has been deactivated successfully';
      
      await this.showToast(message, 'success');
    } catch (error) {
      console.error('Error updating user status:', error);
      await this.showToast('Failed to update user status', 'error');
    }
  }

  editUser() {
    this.toggleEditMode();
  }

  goBack() {
    switch (this.sourcePage) {
      case 'pending-users':
        this.router.navigate(['/admin/pending-users']);
        break;
      case 'total-users':
        this.router.navigate(['/admin/total-users']);
        break;
      case 'transactions':
        this.router.navigate(['/admin/transactions']);
        break;
      default:
        this.router.navigate(['/admin/pending-users']);
    }
  }

  toggleEditMode() {
    this.isEditMode = !this.isEditMode;
    if (this.isEditMode && this.user) {
      this.editedUser = { ...this.user };
    }
  }

  async saveChanges() {
    try {
      if (!this.user) return;

      const updateData = {
        firstName: this.editedUser.firstName,
        lastName: this.editedUser.lastName,
        email: this.editedUser.email,
        phone: this.editedUser.phone,
        address: this.editedUser.address,
        amount: this.editedUser.amount,
        BetProName: this.editedUser.BetProName,
        BetProPassword: this.editedUser.BetProPassword,
        BetProStatus: this.editedUser.BetProStatus,
        Password: this.editedUser.Password,
        updatedAt: new Date()
      };

      await updateDoc(doc(this.db, 'users', this.user.id), updateData);

      // Add a transaction record if amount is changed
      if (this.editedUser.amount !== this.user.amount) {
        const transactionRef = collection(this.db, 'users', this.user.id, 'transactions');
        await addDoc(transactionRef, {
          type: this.editedUser.amount > this.user.amount ? 'credit' : 'debit',
          amount: Math.abs(this.editedUser.amount - this.user.amount),
          date: new Date(),
          description: 'Amount update'
        });
      }

      this.user = {
        ...this.user,
        ...updateData
      };

      await this.showToast('Changes saved successfully');
      this.isEditMode = false;
    } catch (error) {
      console.error('Error saving changes:', error);
      await this.showToast('Failed to save changes', 'error');
    }
  }

  cancelEdit() {
    this.isEditMode = false;
    if (this.user) {
      this.editedUser = { ...this.user };
    }
  }

  async showToast(message: string, type: 'success' | 'error' = 'success') {
    const toast = await this.toastController.create({
      message,
      duration: 2000,
      position: 'bottom',
      cssClass: `custom-toast ${type}`,
      buttons: [{
        text: 'OK',
        role: 'cancel'
      }]
    });
    await toast.present();
  }
} 