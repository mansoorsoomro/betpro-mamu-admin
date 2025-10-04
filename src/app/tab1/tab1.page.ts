import { Component, OnInit, OnDestroy } from "@angular/core"
import { CommonModule } from "@angular/common"
import { IonicModule, ModalController } from "@ionic/angular"
import { Router } from "@angular/router"
import { Toast } from '@capacitor/toast'
import { AlertController } from '@ionic/angular'
import { initializeApp } from 'firebase/app';
import { getFirestore, doc, getDoc, collection, query, where, onSnapshot, updateDoc, setDoc, getDocs } from 'firebase/firestore';
import { ImageViewerModalComponent } from '../admin/transactions/image-viewer-modal.component';
import { BproInfoModalComponent } from './bpro-info-modal.component';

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
  amount: number;
  type: string;
  date: Date;
  status: 'pending' | 'approved' | 'rejected' | 'cancelled';
  paymentMethod?: string;
  bank?: string;
  senderName?: string;
  proofImageUrl?: string;
  accountTitle?: string;
  accountNumber?: string;
  mobileNumber?: string;
  isCancelling?: boolean;
  visible: boolean;
}

@Component({
  selector: 'app-tab1',
  templateUrl: 'tab1.page.html',
  styleUrls: ['tab1.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule]
})
export class Tab1Page implements OnInit, OnDestroy {
  accountBalance = "********"
  showBalance = false
  userIds = [""]
  transactions: Transaction[] = []
  contactInfo: string = '';
  downloadInfo: string = '';
  timeInfo: string = '';
  whatsappNumber: string = '';
  userStatus: 'pending' | 'active' | 'inactive' = 'pending';
  isLoadingStatus: boolean = true;
  websiteName: string = '';
  websiteUrl: string = '';
  contactEmail: string = '';
  userEmail: string = '';
  showAllTransactions: boolean = false;
  private unsubscribeTransactions: (() => void) | null = null;
  private unsubscribeUserDoc: (() => void) | null = null;
  depositTransactions: any[] = [];
  withdrawalTransactions: any[] = [];
  displayedDepositTransactions: any[] = [];
  displayedWithdrawalTransactions: any[] = [];
  historyBreakDate: Date | null = null;
  
  get displayedTransactions(): Transaction[] {
    if (this.showAllTransactions) {
      return this.transactions;
    }
    // console.log(this.transactions);
    return this.transactions.slice(0, 4);
  }

  constructor(
    private router: Router, 
    private alertController: AlertController,
    private modalController: ModalController
  ) {}

  ngOnInit() {
    this.setupRealTimeUserData();
    this.loadInfoFromFirebase();
    this.setupRealTimeTransactions();
    this.updateDepositTransactions();
  }

  ngOnDestroy() {
    if (this.unsubscribeTransactions) {
      this.unsubscribeTransactions();
      this.unsubscribeTransactions = null;
    }
    if (this.unsubscribeUserDoc) {
      this.unsubscribeUserDoc();
      this.unsubscribeUserDoc = null;
    }
  }

  setupRealTimeUserData() {
    try {
      const userData = localStorage.getItem('userData');
      if (!userData) {
        console.error('No user data found');
        return;
      }
      const parsedUserData = JSON.parse(userData);
      this.userEmail = parsedUserData.email;
      if (!this.userEmail) {
        console.error('No user email found');
        return;
      }
      const userRef = doc(db, 'users', this.userEmail);
      this.isLoadingStatus = true;
      this.unsubscribeUserDoc = onSnapshot(userRef, (userDoc) => {
        if (userDoc.exists()) {
          const userData = userDoc.data();
          this.userIds = [`${userData['BetProName']}`];
          this.userStatus = userData['status'] || 'pending';
          this.accountBalance = this.showBalance ? userData['amount']?.toString() || "0" : "********";
          this.historyBreakDate = userData['historyBreakDate']?.toDate() || null;
        } else {
          this.userIds = [`Email: ${this.userEmail}`];
          this.userStatus = 'inactive';
          this.accountBalance = "********";
        }
        this.isLoadingStatus = false;
      }, (error) => {
        console.error('Error in real-time user doc:', error);
        this.userIds = ['Error loading user data'];
        this.userStatus = 'inactive';
        this.accountBalance = "********";
        this.isLoadingStatus = false;
      });
    } catch (error) {
      console.error('Error setting up real-time user data:', error);
      this.userIds = ['Error loading user data'];
      this.userStatus = 'inactive';
      this.accountBalance = "********";
      this.isLoadingStatus = false;
    }
  }

  async loadInfoFromFirebase() {
    try {
      const infoDoc = await getDoc(doc(db, 'adminInfo', 'textInfo'));
      const whatsappDoc = await getDoc(doc(db, 'whatsappSettings', 'settings'));
      const websiteDoc = await getDoc(doc(db, 'websiteSettings', 'settings'));
      
      if (infoDoc.exists()) {
        const data = infoDoc.data();
        this.contactInfo = data['contactInfo'] || 'Contact information not available';
        this.downloadInfo = data['downloadInfo'] || 'Download information not available';
        this.timeInfo = data['timeInfo'] || 'Time information not available';
      }

      if (whatsappDoc.exists()) {
        const whatsappData = whatsappDoc.data();
        this.whatsappNumber = whatsappData['phoneNumber'] || '';
      }

      if (websiteDoc.exists()) {
        const websiteData = websiteDoc.data();
        this.websiteName = websiteData['websiteName'] || 'BatPro App';
        this.websiteUrl = websiteData['websiteUrl'] || 'https://BatProApp.app';
        this.contactEmail = websiteData['contactEmail'] || 'support@BatProApp.app';
      }
    } catch (error) {
      console.error('Error loading info from Firebase:', error);
      // Set default values if Firebase fails
      this.contactInfo = 'Contact information not available';
      this.downloadInfo = 'Download information not available';
      this.timeInfo = 'Time information not available';
      this.whatsappNumber = '';
              this.websiteName = 'BatPro App';
              this.websiteUrl = 'https://BatProApp.app';
        this.contactEmail = 'support@BatProApp.app';
    }
  }

  toggleBalance() {
    this.showBalance = !this.showBalance;
    this.setupRealTimeUserData(); // Reload user data to update balance
  }

  onDeposit() {
    this.router.navigate(['/payment-options'])
  }

  onWithdraw() {
    // this.router.navigate(['/withdraw'])
    this.router.navigate(['/tabs/tab3']);
  }

  async showBproInfo() {
    const bproUsername = this.userIds[0] || 'newuser';
    const bproPassword = this.userIds[0] ? this.userIds[0] + '3' : 'newuser3';
    
    const modal = await this.modalController.create({
      component: BproInfoModalComponent,
      componentProps: {
        username: bproUsername,
        password: bproPassword
      },
      presentingElement: await this.modalController.getTop(),
      showBackdrop: true,
      backdropDismiss: true
    });

    await modal.present();
  }

  copyUserId(userId: string) {
    navigator.clipboard.writeText(userId).then(() => {
      console.log("User ID copied to clipboard")
    })
  }

  copyText(text: string) {
    navigator.clipboard.writeText(text).then(async () => {
      console.log("Text copied to clipboard:", text)
      await Toast.show({
        text: 'Copied to clipboard',
        duration: 'short',
        position: 'bottom'
      });
    }).catch(async (error) => {
      console.error("Failed to copy text:", error)
      await Toast.show({
        text: 'Failed to copy',
        duration: 'short',
        position: 'bottom'
      });
    })
  }

  async clearHistory() {
    const alert = await this.alertController.create({
      header: 'Clear History',
      message: 'Are you sure you want to clear your completed transaction history? This will hide all completed transactions before the current date. Pending transactions will remain visible.',
      buttons: [
        {
          text: 'Cancel',
          role: 'cancel'
        },
        {
          text: 'Clear',
          handler: async () => {
            try {
              // Get user email from localStorage
              const userData = localStorage.getItem('userData');
              if (!userData) {
                console.error('No user data found');
                return;
              }

              const { email } = JSON.parse(userData);
              if (!email) {
                console.error('No email found in user data');
                return;
              }

              // Set visible = false for all non-pending deposit and withdrawal transactions
              const depositRef = collection(db, `deposittransactions/${email}/transactions`);
              const withdrawRef = collection(db, `credittransactions/${email}/transactions`);

              // Helper to update all non-pending transactions in a collection
              const hideCompletedTransactions = async (ref: any) => {
                const snapshot = await getDocs(ref);
                const updates = snapshot.docs.map(async (docSnap: any) => {
                  const data = docSnap.data();
                  if (data.status !== 'pending') {
                    await updateDoc(docSnap.ref, { visible: false });
                  }
                });
                await Promise.all(updates);
              };

              await Promise.all([
                hideCompletedTransactions(depositRef),
                hideCompletedTransactions(withdrawRef)
              ]);

              // Show success message
              await Toast.show({
                text: 'History cleared successfully',
                duration: 'short',
                position: 'bottom'
              });

              // Temporarily unsubscribe from real-time listeners
              if (this.unsubscribeTransactions) {
                this.unsubscribeTransactions();
                this.unsubscribeTransactions = null;
              }

              // Reload user data to update the history break date
              await this.setupRealTimeUserData();
              
              console.log('After loadUserData - historyBreakDate:', this.historyBreakDate);
              
              // Clear current transactions
              this.transactions = [];
              this.depositTransactions = [];
              this.withdrawalTransactions = [];
              
              console.log('Cleared transaction arrays, now resubscribing...');
              
              // Resubscribe to real-time listeners with new filtering
              this.setupRealTimeTransactions();
            } catch (error) {
              console.error('Error clearing history:', error);
              await Toast.show({
                text: 'Error clearing history',
                duration: 'short',
                position: 'bottom'
              });
            }
          }
        }
      ]
    });

    await alert.present();
  }

  goToProfile() {
    this.router.navigate(['/profile'])
  }

  async setupRealTimeTransactions() {
    try {
      const userData = localStorage.getItem('userData');
      if (!userData) {
        console.error('No user data found');
        return;
      }

      const { email } = JSON.parse(userData);
      
      if (!email) {
        console.error('No email found in user data');
        return;
      }
      
      // Reference to both deposit and withdrawal transactions
      const userDepositRef = collection(db, `deposittransactions/${email}/transactions`);
      const userWithdrawRef = collection(db, `credittransactions/${email}/transactions`);
      
      // Subscribe to deposit transactions
      const unsubscribeDeposits = onSnapshot(userDepositRef, (snapshot) => {
        const depositTransactions = snapshot.docs.map(doc => {
          const data = doc.data();
          console.log('Deposit transaction data:', {
            id: doc.id,
            screenshot: data['screenshot'],
            proofImageUrl: data['proofImageUrl'],
            depositImageUrl: data['depositImageUrl'],
            receiptUrl: data['receiptUrl'],
            imageUrl: data['imageUrl']
          });
          const finalImageUrl = data['screenshot'] || data['proofImageUrl'] || data['depositImageUrl'] || data['receiptUrl'] || data['imageUrl'];
          
          if (finalImageUrl) {
            console.log('Found image for deposit:', doc.id, 'URL:', finalImageUrl);
          }
          
          return {
            id: doc.id,
            amount: data['amount'],
            type: 'deposit',
            status: data['status'],
            paymentMethod: data['paymentMethod'],
            date: data['createdAt']?.toDate() || new Date(),
            proofImageUrl: finalImageUrl,
            accountTitle: data['accountTitle'],
            accountNumber: data['accountNumber'],
            senderName: data['senderName'],
            mobileNumber: data['mobileNumber'],
            visible: data['visible'] !== false
          };
        });
        
        // Update transactions array with deposits
        this.updateTransactions(depositTransactions, 'deposit');
      });

      // Subscribe to withdrawal transactions
      const unsubscribeWithdrawals = onSnapshot(userWithdrawRef, (snapshot) => {
        console.log('Withdrawal snapshot received:', snapshot.docs.length, 'documents');
        
        const withdrawTransactions = snapshot.docs.map(doc => {
          const data = doc.data();
          const transaction = {
            id: doc.id,
            amount: data['amount'],
            type: 'withdraw',
            status: data['status'],
            paymentMethod: data['paymentMethod'],
            date: data['createdAt']?.toDate() || new Date(),
            proofImageUrl: data['proofImageUrl'],
            accountTitle: data['accountTitle'],
            accountNumber: data['accountNumber'],
            senderName: data['senderName'],
            mobileNumber: data['mobileNumber'],
            visible: data['visible'] !== false
          };
          
          console.log('Withdrawal transaction:', {
            id: transaction.id,
            date: transaction.date,
            status: transaction.status,
            amount: transaction.amount
          });
          
          return transaction;
        });
        
        // Update transactions array with withdrawals
        this.updateTransactions(withdrawTransactions, 'withdraw');
      });

      // Store both unsubscribe functions
      this.unsubscribeTransactions = () => {
        unsubscribeDeposits();
        unsubscribeWithdrawals();
      };

    } catch (error) {
      console.error('Error setting up real-time transactions:', error);
    }
  }

  private updateTransactions(newTransactions: Transaction[], type: 'deposit' | 'withdraw') {
    console.log(`updateTransactions called for ${type}:`, newTransactions.length, 'transactions');
    console.log('Current historyBreakDate:', this.historyBreakDate);
    
    // Remove existing transactions of the same type
    this.transactions = this.transactions.filter(t => t.type !== type);
    
    // Add new transactions
    this.transactions = [...this.transactions, ...newTransactions];
    
    // Filter out transactions where visible === false
    this.transactions = this.transactions.filter(transaction => transaction.visible !== false);
    
    // Sort all transactions by date, newest first
    this.transactions.sort((a, b) => b.date.getTime() - a.date.getTime());
    
    // Filter transactions based on history break date
    this.transactions = this.transactions.filter(transaction => {
      // Always show pending transactions
      if (transaction.status === 'pending') return true;
      
      // For non-pending transactions, check the history break date
      if (!this.historyBreakDate) return true;
      
      // Compare dates only (ignore time) - hide all completed transactions from the same day as clear date
      const transactionDate = new Date(transaction.date.getFullYear(), transaction.date.getMonth(), transaction.date.getDate());
      const clearDate = new Date(this.historyBreakDate.getFullYear(), this.historyBreakDate.getMonth(), this.historyBreakDate.getDate());
      
      const shouldShow = transactionDate > clearDate;
      console.log(`Transaction ${transaction.id} (${transaction.type}):`, {
        date: transaction.date,
        transactionDateOnly: transactionDate,
        clearDateOnly: clearDate,
        status: transaction.status,
        shouldShow: shouldShow
      });
      
      return shouldShow;
    });
    
    console.log(`After filtering ${type}:`, this.transactions.length, 'transactions remain');
  }

  toggleShowAllTransactions() {
    this.showAllTransactions = !this.showAllTransactions;
  }

  getStatusColor(status: string): string {
    switch (status.toLowerCase()) {
      case 'pending':
        return '#FFD700'; // Yellow
      case 'completed':
      case 'approved':
        return '#4CAF50'; // Green
      case 'rejected':
        return '#FF5252'; // Red
      case 'cancelled':
        return '#FF5252'; // Red
      default:
        return '#808080'; // Gray
    }
  }

  getStatusIcon(status: string): string {
    switch (status.toLowerCase()) {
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

  getTransactionTypeIcon(type: string): string {
    return type === 'deposit' ? 'D' : 'W';
  }

  getTransactionTypeColor(type: string): string {
    return type === 'deposit' ? '#22c55e' : '#f97316';
  }

  updateDepositTransactions() {
    // Filter transactions based on history break date and status
    this.depositTransactions = this.transactions.filter(transaction => {
      if (transaction.type !== 'deposit') return false;
      // Always show pending transactions
      if (transaction.status === 'pending') return true;
      
      // For non-pending transactions, check the history break date
      if (!this.historyBreakDate) return true;
      return transaction.date >= this.historyBreakDate;
    });
    this.updateDisplayedDepositTransactions();
  }

  updateWithdrawalTransactions() {
    // Filter transactions based on history break date and status
    this.withdrawalTransactions = this.transactions.filter(transaction => {
      if (transaction.type !== 'withdraw') return false;
      // Always show pending transactions
      if (transaction.status === 'pending') return true;
      
      // For non-pending transactions, check the history break date
      if (!this.historyBreakDate) return true;
      return transaction.date >= this.historyBreakDate;
    });
    this.updateDisplayedWithdrawalTransactions();
  }

  updateDisplayedDepositTransactions() {
    this.displayedDepositTransactions = this.showAllTransactions 
      ? this.depositTransactions 
      : this.depositTransactions.slice(0, 4);
  }

  updateDisplayedWithdrawalTransactions() {
    this.displayedWithdrawalTransactions = this.showAllTransactions 
      ? this.withdrawalTransactions 
      : this.withdrawalTransactions.slice(0, 4);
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

  async cancelWithdrawal(transaction: Transaction) {
    const alert = await this.alertController.create({
      header: 'Cancel Withdrawal',
      message: 'Are you sure you want to cancel this withdrawal request?',
      buttons: [
        {
          text: 'No',
          role: 'cancel'
        },
        {
          text: 'Yes',
          handler: async () => {
            try {
              // Set loading state for the specific transaction
              transaction.isCancelling = true;
              
              // Reference to the specific withdrawal transaction
              const transactionRef = doc(db, `credittransactions/${this.userEmail}/transactions/${transaction.id}`);
              
              // Update the transaction status to 'cancelled'
              await updateDoc(transactionRef, {
                status: 'cancelled',
                cancelledAt: new Date()
              });

              await Toast.show({
                text: 'Withdrawal cancelled successfully',
                duration: 'short',
                position: 'bottom'
              });
            } catch (error) {
              console.error('Error cancelling withdrawal:', error);
              await Toast.show({
                text: 'Error cancelling withdrawal',
                duration: 'short',
                position: 'bottom'
              });
            } finally {
              // Reset loading state for the specific transaction
              transaction.isCancelling = false;
            }
          }
        }
      ]
    });

    await alert.present();
  }
}

export default Tab1Page
