import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { IonicModule } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ToastController } from '@ionic/angular';

interface Card {
  id: string;
  cardNumber: string;
  cardHolder: string;
  type: 'credit' | 'debit';
  status: 'active' | 'inactive';
  balance: number;
  expiryDate: string;
  issueDate: string;
  cvv: string;
  bankName: string;
  accountNumber: string;
}

interface CardTransaction {
  id: string;
  type: 'credit' | 'debit';
  amount: number;
  description: string;
  date: string;
  status: 'completed' | 'pending' | 'failed';
}

@Component({
  selector: 'app-card-info',
  templateUrl: './card-info.page.html',
  styleUrls: ['./card-info.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule]
})
export class CardInfoPage implements OnInit {
  card: Card | null = null;
  transactions: CardTransaction[] = [];
  isEditMode = false;
  editedCard: Card = {
    id: '',
    cardNumber: '',
    cardHolder: '',
    type: 'credit',
    status: 'active',
    balance: 0,
    expiryDate: '',
    issueDate: '',
    cvv: '',
    bankName: '',
    accountNumber: ''
  };

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private toastController: ToastController
  ) {}

  ngOnInit() {
    const cardId = this.route.snapshot.paramMap.get('id');
    if (cardId) {
      this.loadCardDetails(cardId);
      this.loadTransactions(cardId);
    }
  }

  loadCardDetails(cardId: string) {
    // TODO: Replace with actual API call
    this.card = {
      id: cardId,
      cardNumber: '**** **** **** 1234',
      cardHolder: 'John Doe',
      type: 'credit',
      status: 'active',
      balance: 5000,
      expiryDate: '12/25',
      issueDate: '12/20',
      cvv: '***',
      bankName: 'HDFC Bank',
      accountNumber: '**** **** **** 5678'
    };
    this.editedCard = { ...this.card };
  }

  loadTransactions(cardId: string) {
    // TODO: Replace with actual API call
    this.transactions = [
      {
        id: '1',
        type: 'credit',
        amount: 1000,
        description: 'Salary Deposit',
        date: '2024-03-15',
        status: 'completed'
      },
      {
        id: '2',
        type: 'debit',
        amount: 500,
        description: 'Online Purchase',
        date: '2024-03-14',
        status: 'completed'
      },
      {
        id: '3',
        type: 'debit',
        amount: 200,
        description: 'ATM Withdrawal',
        date: '2024-03-13',
        status: 'completed'
      }
    ];
  }

  toggleEditMode() {
    if (this.isEditMode) {
      this.cancelEdit();
    } else {
      this.isEditMode = true;
      if (this.card) {
        this.editedCard = { ...this.card };
      }
    }
  }

  saveChanges() {
    if (this.card) {
      // TODO: Replace with actual API call
      this.card = { ...this.editedCard };
      this.isEditMode = false;
      this.showToast('Card details updated successfully', 'success');
    }
  }

  cancelEdit() {
    if (this.card) {
      this.editedCard = { ...this.card };
    }
    this.isEditMode = false;
  }

  toggleCardStatus() {
    if (this.card) {
      this.card.status = this.card.status === 'active' ? 'inactive' : 'active';
      // TODO: Replace with actual API call
      this.showToast(`Card ${this.card.status === 'active' ? 'activated' : 'deactivated'} successfully`, 'success');
    }
  }

  async showToast(message: string, type: 'success' | 'error') {
    const toast = await this.toastController.create({
      message,
      duration: 2000,
      position: 'bottom',
      cssClass: `custom-toast ${type}`,
      buttons: [
        {
          text: 'Dismiss',
          role: 'cancel'
        }
      ]
    });
    await toast.present();
  }

  goBack() {
    this.router.navigate(['/admin/cards']);
  }
} 