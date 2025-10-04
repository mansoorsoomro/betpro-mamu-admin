import { Component, OnInit } from '@angular/core';
import { IonicModule, ModalController } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ToastController } from '@ionic/angular';
import { ImageViewerModalComponent } from '../transactions/image-viewer-modal.component';

interface Transaction {
  id: string;
  userId: string;
  userName: string;
  type: 'deposit' | 'withdrawal';
  amount: number;
  status: 'completed' | 'failed';
  date: Date;
  paymentMethod?: string;
  referenceId?: string;
  proofImageUrl?: string;
  accountTitle?: string;
  accountNumber?: string;
}

@Component({
  selector: 'app-transaction-history',
  templateUrl: './transaction-history.component.html',
  styleUrls: ['./transaction-history.component.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule]
})
export class TransactionHistoryComponent implements OnInit {
  transactions: Transaction[] = [];
  filteredTransactions: Transaction[] = [];
  searchTerm: string = '';
  selectedFilter: string = 'all';
  selectedStatusFilter: string = 'all';
  isLoading: boolean = true;

  filters = [
    { value: 'all', label: 'All' },
    { value: 'deposit', label: 'Deposits' },
    { value: 'withdrawal', label: 'Withdrawals' }
  ];

  statusFilters = [
    { value: 'all', label: 'All Status' },
    { value: 'completed', label: 'Completed' },
    { value: 'failed', label: 'Failed' }
  ];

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

  loadTransactions() {
    // TODO: Replace with actual API call
    this.isLoading = true;
    setTimeout(() => {
      this.transactions = [
        {
          id: '5',
          userId: 'user4',
          userName: 'Emily Davis',
          type: 'withdrawal',
          amount: 300,
          status: 'failed',
          date: new Date('2023-10-26T11:45:00Z'),
          paymentMethod: 'Bank Transfer',
          referenceId: 'REF012',
          accountTitle: 'Emily Davis',
          accountNumber: '7891234560'
        },
        {
          id: '7',
          userId: 'user3',
          userName: 'Mike Johnson',
          type: 'deposit',
          amount: 500,
          status: 'failed',
          date: new Date('2023-10-26T12:30:00Z'),
          paymentMethod: 'EasyPaisa',
          referenceId: 'REF345',
          accountTitle: 'Mike Johnson',
          accountNumber: '4567891230'
        },
        {
          id: '8',
          userId: 'user1',
          userName: 'John Doe',
          type: 'deposit',
          amount: 1000,
          status: 'completed',
          date: new Date('2023-10-25T10:00:00Z'),
          paymentMethod: 'Bank Transfer',
          referenceId: 'REF123',
          proofImageUrl: 'https://easypaisa.com.pk/wp-content/uploads/2023/09/Asset-6-5.png',
          accountTitle: 'John Doe',
          accountNumber: '1234567890'
        }
      ];
      this.filteredTransactions = [...this.transactions];
      this.isLoading = false;
      this.filterTransactions();
    }, 1000);
  }

  applyFilter(filter: string) {
    this.selectedFilter = filter;
    this.filterTransactions();
  }

  applyStatusFilter(filter: string) {
    this.selectedStatusFilter = filter;
    this.filterTransactions();
  }

  filterTransactions() {
    this.filteredTransactions = this.transactions.filter(transaction => {
      const matchesSearch = this.searchTerm === '' || 
        transaction.userName.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        transaction.id.toLowerCase().includes(this.searchTerm.toLowerCase());

      const matchesTypeFilter = this.selectedFilter === 'all' || transaction.type === this.selectedFilter;
      const matchesStatusFilter = this.selectedStatusFilter === 'all' || transaction.status === this.selectedStatusFilter;

      return matchesSearch && matchesTypeFilter && matchesStatusFilter;
    });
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

  goBack() {
    this.router.navigate(['/admin/transactions']);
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
      queryParams: { source: 'transaction-history' }
    });
  }
} 