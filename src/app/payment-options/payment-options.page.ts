import { Component, OnInit } from '@angular/core';
import { IonicModule, ToastController } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Firestore, collection, query, getDocs, where, addDoc, serverTimestamp } from '@angular/fire/firestore';
import { firestore } from '../firebase.config';

@Component({
  selector: 'app-payment-options',
  templateUrl: './payment-options.page.html',
  styleUrls: ['./payment-options.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule],
  providers: [
    {
      provide: Firestore,
      useValue: firestore
    }
  ]
})
export class PaymentOptionsPage implements OnInit {
  selectedAmount: number | null = null;
  userEmail: string | null = null;
  showPaymentProof = false;
  isSubmitting = false;
  selectedImage: string | null = null;
  
  // New properties for improved UI
  quickAmounts: number[] = [500, 1000, 2000, 5000, 10000, 25000];
  showAmountError = false;
  amountErrorMessage = '';

  paymentMethods: Array<{
    name: string;
    description: string;
    icon: string;
    type: string;
    accountTitle: string;
    mobileNumber: string;
  }> = [];

  selectedMethod: {
    name: string;
    description: string;
    icon: string;
    type: string;
    accountTitle: string;
    mobileNumber: string;
  } | null = null;

  constructor(
    private router: Router,
    private toastController: ToastController,
    private firestore: Firestore
  ) {}

  ngOnInit() {
    this.loadUserData();
    this.loadPaymentMethods();
  }

  async loadPaymentMethods() {
    try {
      const paymentMethodsRef = collection(this.firestore, 'paymentMethods');
      const querySnapshot = await getDocs(paymentMethodsRef);
      
      this.paymentMethods = querySnapshot.docs.map(doc => {
        const data = doc.data();
        return {
          name: data['name'] || '',
          description: data['description'] || '',
          icon: data['icon'] || 'card-outline',
          type: data['type'] || '',
          accountTitle: data['accountTitle'] || '',
          mobileNumber: data['mobileNumber'] || ''
        };
      });
      
      console.log('Payment methods loaded:', this.paymentMethods);
    } catch (error) {
      console.error('Error loading payment methods:', error);
      // Fallback to empty array if Firebase fails
      this.paymentMethods = [];
    }
  }

  async loadUserData() {
    try {
      const userData = localStorage.getItem('userData');
      if (userData) {
        const parsedUserData = JSON.parse(userData);
        this.userEmail = parsedUserData.email;
        // Check for pending deposits when loading user data
        await this.checkPendingDeposits();
      } else {
        this.router.navigate(['/login']);
      }
    } catch (error) {
      console.error('Error loading user data:', error);
      this.router.navigate(['/login']);
    }
  }

  async checkPendingDeposits() {
    if (!this.userEmail) return;

    try {
      const userDepositRef = collection(this.firestore, `deposittransactions/${this.userEmail}/transactions`);
      const q = query(userDepositRef, where('status', '==', 'pending'));
      const querySnapshot = await getDocs(q);

      if (!querySnapshot.empty) {
        const toast = await this.toastController.create({
          message: 'You already have a pending deposit. Please wait for it to be processed.',
          duration: 3000,
          position: 'bottom',
          color: 'warning'
        });
        await toast.present();
        this.router.navigate(['/tabs/tab1']);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error checking pending deposits:', error);
      return false;
    }
  }

  goBack() {
    this.router.navigate(['/tabs/tab1']);
  }

  async proceedToNext() {
    if (!this.selectedAmount || this.selectedAmount < 500) {
      const toast = await this.toastController.create({
        message: 'Please enter an amount of at least 500',
        duration: 2000,
        position: 'bottom',
      });
      await toast.present();
      return;
    }

    // Check for pending deposits before proceeding
    const hasPendingDeposit = await this.checkPendingDeposits();
    if (hasPendingDeposit) {
      return;
    }

    // Navigate to the next step (you can specify the route you want to navigate to)
    // For now, I'll navigate to a payment method selection page or another route
    this.router.navigate(['/payment-method'], { queryParams: { amount: this.selectedAmount } });
  }

  // New: Select a payment method and show proof upload
  async selectPaymentMethod(method: {
    name: string;
    description: string;
    icon: string;
    type: string;
    accountTitle: string;
    mobileNumber: string;
  }) {
    if (!this.selectedAmount || this.selectedAmount < 500) {
      const toast = await this.toastController.create({
        message: 'Please enter an amount of at least 500 first',
        duration: 2000,
        position: 'bottom',
      });
      await toast.present();
      return;
    }

    // Check for pending deposits before allowing new one
    const hasPendingDeposit = await this.checkPendingDeposits();
    if (hasPendingDeposit) {
      return;
    }

    this.selectedMethod = method;
    this.showPaymentProof = true;
  }

  // New: Copy account/mobile number to clipboard
  async copyAccountNumber(value: string | null | undefined) {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      const toast = await this.toastController.create({
        message: 'Copied to clipboard',
        duration: 1500,
        position: 'bottom'
      });
      await toast.present();
    } catch (err) {
      const fallback = document.createElement('textarea');
      fallback.value = value;
      document.body.appendChild(fallback);
      fallback.select();
      document.execCommand('copy');
      document.body.removeChild(fallback);
      const toast = await this.toastController.create({
        message: 'Copied to clipboard',
        duration: 1500,
        position: 'bottom'
      });
      await toast.present();
    }
  }

  // New: Open file picker and read image as data URL
  openGallery() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = () => {
      const file = input.files && input.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        this.selectedImage = typeof reader.result === 'string' ? reader.result : null;
      };
      reader.readAsDataURL(file);
    };
    input.click();
  }

  // New: Remove selected image
  removeImage(event?: Event) {
    event?.stopPropagation();
    this.selectedImage = null;
  }

  // New methods for improved amount UI
  selectAmount(amount: number) {
    this.selectedAmount = amount;
    this.validateAmount();
  }

  onAmountChange(event: any) {
    const value = event.target.value;
    this.selectedAmount = value ? Number(value) : null;
    this.validateAmount();
  }

  validateAmount() {
    this.showAmountError = false;
    this.amountErrorMessage = '';

    if (!this.selectedAmount) {
      return;
    }

    if (this.selectedAmount < 500) {
      this.showAmountError = true;
      this.amountErrorMessage = 'Amount must be at least PKR 500';
    } else if (this.selectedAmount > 100000) {
      this.showAmountError = true;
      this.amountErrorMessage = 'Amount cannot exceed PKR 100,000';
    }
  }

  // Show payment proof section
  showPaymentProofSection() {
    if (!this.selectedAmount || this.selectedAmount < 500) {
      this.toastController.create({
        message: 'Please enter a valid amount first',
        duration: 2000,
        position: 'bottom',
        color: 'warning'
      }).then(toast => toast.present());
      return;
    }

    // Check for pending deposits before showing payment proof
    this.checkPendingDeposits().then(hasPending => {
      if (!hasPending) {
        this.showPaymentProof = true;
      }
    });
  }

  // New: Submit payment proof to Firestore
  async submitPayment() {
    if (!this.userEmail) {
      const toast = await this.toastController.create({
        message: 'Not logged in. Please login again.',
        duration: 2000,
        position: 'bottom',
        color: 'danger'
      });
      await toast.present();
      this.router.navigate(['/login']);
      return;
    }

    if (!this.selectedAmount || this.selectedAmount < 500) {
      const toast = await this.toastController.create({
        message: 'Please enter an amount of at least 500',
        duration: 2000,
        position: 'bottom',
        color: 'warning'
      });
      await toast.present();
      return;
    }

    if (!this.selectedImage) {
      const toast = await this.toastController.create({
        message: 'Please upload your payment screenshot',
        duration: 2000,
        position: 'bottom',
        color: 'warning'
      });
      await toast.present();
      return;
    }

    if (!this.selectedMethod) {
      const toast = await this.toastController.create({
        message: 'Please select a payment method',
        duration: 2000,
        position: 'bottom',
        color: 'warning'
      });
      await toast.present();
      return;
    }

    try {
      this.isSubmitting = true;

      const userDepositRef = collection(this.firestore, `deposittransactions/${this.userEmail}/transactions`);
      await addDoc(userDepositRef, {
        amount: this.selectedAmount,
        methodType: this.selectedMethod?.type || 'Easypaisa',
        accountTitle: this.selectedMethod?.accountTitle || 'Husna Khatoon',
        mobileNumber: this.selectedMethod?.mobileNumber || '03426593530',
        screenshot: this.selectedImage,
        status: 'pending',
        createdAt: serverTimestamp()
      });

      const toast = await this.toastController.create({
        message: 'Payment submitted. You will be notified once approved.',
        duration: 2500,
        position: 'bottom',
        color: 'success'
      });
      await toast.present();

      // Reset UI
      this.isSubmitting = false;
      this.showPaymentProof = false;
      this.selectedImage = null;
      this.selectedAmount = null;

      // Navigate back to home or transactions page
      this.router.navigate(['/tabs/tab1']);
    } catch (error) {
      console.error('Error submitting payment:', error);
      const toast = await this.toastController.create({
        message: 'Failed to submit payment. Please try again.',
        duration: 2500,
        position: 'bottom',
        color: 'danger'
      });
      await toast.present();
      this.isSubmitting = false;
    }
  }
} 