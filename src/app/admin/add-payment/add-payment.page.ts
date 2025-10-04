import { Component, OnInit } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { NavController } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ToastController, LoadingController } from '@ionic/angular';
import { collection, addDoc, getFirestore, getDocs, deleteDoc, doc, updateDoc, query, where } from 'firebase/firestore';
import { getApp } from 'firebase/app';

interface PaymentMethod {
  id?: string;
  accountTitle: string;
  mobileNumber: string;
  cnic: string;
  type: 'easypaisa';
  isActive: boolean;
  createdAt: Date;
  isLoading?: boolean; // Add loading state for individual items
}

@Component({
  selector: 'app-add-payment',
  templateUrl: './add-payment.page.html',
  styleUrls: ['./add-payment.page.scss'],
  standalone: true,
  imports: [
    IonicModule, 
    CommonModule, 
    FormsModule
  ]
})
export class AddPaymentPage implements OnInit {
  paymentMethod: PaymentMethod = {
    accountTitle: '',
    mobileNumber: '',
    cnic: '12345-1234567-1',
    type: 'easypaisa',
    isActive: false,
    createdAt: new Date()
  };

  paymentMethods: PaymentMethod[] = [];
  isSaving = false; // Loading state for save operation

  constructor(
    private navCtrl: NavController,
    private toastController: ToastController,
    private loadingController: LoadingController
  ) { }

  ngOnInit() {
    this.loadExistingPaymentMethods();
  }
  
  async loadExistingPaymentMethods() {
    try {
      const db = getFirestore(getApp());
      const paymentMethodsRef = collection(db, 'paymentMethodsAdmin');
      const querySnapshot = await getDocs(paymentMethodsRef);
      
      this.paymentMethods = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        isLoading: false
      })) as PaymentMethod[];
    } catch (error) {
      console.error('Error loading payment methods:', error);
      const toast = await this.toastController.create({
        message: 'Error loading payment methods data',
        duration: 2000,
        position: 'bottom',
        color: 'danger'
      });
      toast.present();
    }
  }

  goBack() {
    this.navCtrl.back();
  }

  async savePaymentMethod() {
    if (this.isSaving) return; // Prevent multiple submissions
    
    this.isSaving = true;
    const loading = await this.loadingController.create({
      message: 'Adding payment method...',
      spinner: 'crescent'
    });
    await loading.present();

    try {
      const db = getFirestore(getApp());
      const paymentMethodsAdminRef = collection(db, 'paymentMethodsAdmin');
      const paymentMethodsRef = collection(db, 'paymentMethods');
      
      // Add the new payment method to admin collection
      const newPaymentMethod = {
        ...this.paymentMethod,
        isActive: true, // Always make new payment method active
        createdAt: new Date()
      };
      
      const docRef = await addDoc(paymentMethodsAdminRef, newPaymentMethod);
      
      // Deactivate all existing payment methods
      const allPaymentMethods = await getDocs(paymentMethodsAdminRef);
      const deactivatePromises = allPaymentMethods.docs
        .filter(doc => doc.id !== docRef.id) // Don't deactivate the new one
        .map(doc => updateDoc(doc.ref, { isActive: false }));
      await Promise.all(deactivatePromises);
      
      // Clear the public collection and add only the new active one
      const publicMethods = await getDocs(paymentMethodsRef);
      const deletePromises = publicMethods.docs.map(doc => deleteDoc(doc.ref));
      await Promise.all(deletePromises);
      
      // Add the new active payment method to public collection
      await addDoc(paymentMethodsRef, {
        accountTitle: newPaymentMethod.accountTitle,
        mobileNumber: newPaymentMethod.mobileNumber,
        cnic: newPaymentMethod.cnic,
        type: newPaymentMethod.type,
        createdAt: newPaymentMethod.createdAt,
        adminId: docRef.id
      });
      
      // Reset form
      this.paymentMethod = {
        accountTitle: '',
        mobileNumber: '',
        cnic: '12345-1234567-1',
        type: 'easypaisa',
        isActive: false,
        createdAt: new Date()
      };
      
      // Reload payment methods
      await this.loadExistingPaymentMethods();
      
      await loading.dismiss();
      
      const toast = await this.toastController.create({
        message: 'Payment method added and activated successfully! 🎉',
        duration: 3000,
        position: 'bottom',
        color: 'success',
        buttons: [
          {
            text: 'OK',
            role: 'cancel'
          }
        ]
      });
      toast.present();
    } catch (error) {
      console.error('Error saving payment method:', error);
      await loading.dismiss();
      
      const toast = await this.toastController.create({
        message: 'Error adding payment method. Please try again.',
        duration: 3000,
        position: 'bottom',
        color: 'danger',
        buttons: [
          {
            text: 'OK',
            role: 'cancel'
          }
        ]
      });
      toast.present();
    } finally {
      this.isSaving = false;
    }
  }

  async togglePaymentMethod(paymentMethod: PaymentMethod) {
    if (paymentMethod.isLoading) return; // Prevent multiple clicks
    
    paymentMethod.isLoading = true;
    const loading = await this.loadingController.create({
      message: paymentMethod.isActive ? 'Deactivating payment method...' : 'Activating payment method...',
      spinner: 'crescent'
    });
    await loading.present();

    try {
      const db = getFirestore(getApp());
      const paymentMethodsAdminRef = collection(db, 'paymentMethodsAdmin');
      const paymentMethodsRef = collection(db, 'paymentMethods');
      
      if (!paymentMethod.isActive) {
        // Activating this payment method
        // First, deactivate all other payment methods
        const allPaymentMethods = await getDocs(paymentMethodsAdminRef);
        const deactivatePromises = allPaymentMethods.docs.map(doc => 
          updateDoc(doc.ref, { isActive: false })
        );
        await Promise.all(deactivatePromises);
        
        // Activate the selected payment method
        await updateDoc(doc(db, 'paymentMethodsAdmin', paymentMethod.id!), {
          isActive: true
        });
        
        // Clear the public collection and add only this one
        const publicMethods = await getDocs(paymentMethodsRef);
        const deletePromises = publicMethods.docs.map(doc => deleteDoc(doc.ref));
        await Promise.all(deletePromises);
        
        // Add the active payment method to public collection
        await addDoc(paymentMethodsRef, {
          accountTitle: paymentMethod.accountTitle,
          mobileNumber: paymentMethod.mobileNumber,
          cnic: paymentMethod.cnic,
          type: paymentMethod.type,
          createdAt: paymentMethod.createdAt,
          adminId: paymentMethod.id
        });
        
        // Update local array
        this.paymentMethods.forEach(pm => pm.isActive = false);
        paymentMethod.isActive = true;
        
      } else {
        // Deactivating this payment method
        await updateDoc(doc(db, 'paymentMethodsAdmin', paymentMethod.id!), {
          isActive: false
        });
        
        // Remove from public collection
        const q = query(paymentMethodsRef, where("adminId", "==", paymentMethod.id));
        const querySnapshot = await getDocs(q);
        const deletePromises = querySnapshot.docs.map(doc => deleteDoc(doc.ref));
        await Promise.all(deletePromises);
        
        // Update local array
        paymentMethod.isActive = false;
      }
      
      await loading.dismiss();
      
      const toast = await this.toastController.create({
        message: `Payment method ${paymentMethod.isActive ? 'activated' : 'deactivated'} successfully! ${paymentMethod.isActive ? '✅' : '⏸️'}`,
        duration: 3000,
        position: 'bottom',
        color: 'success',
        buttons: [
          {
            text: 'OK',
            role: 'cancel'
          }
        ]
      });
      toast.present();
    } catch (error) {
      console.error('Error toggling payment method:', error);
      await loading.dismiss();
      
      const toast = await this.toastController.create({
        message: 'Error updating payment method status. Please try again.',
        duration: 3000,
        position: 'bottom',
        color: 'danger',
        buttons: [
          {
            text: 'OK',
            role: 'cancel'
          }
        ]
      });
      toast.present();
    } finally {
      paymentMethod.isLoading = false;
    }
  }

  async deletePaymentMethod(paymentMethod: PaymentMethod) {
    if (paymentMethod.isLoading) return; // Prevent multiple clicks
    
    paymentMethod.isLoading = true;
    const loading = await this.loadingController.create({
      message: 'Deleting payment method...',
      spinner: 'crescent'
    });
    await loading.present();

    try {
      const db = getFirestore(getApp());
      const paymentMethodsAdminRef = doc(db, 'paymentMethodsAdmin', paymentMethod.id!);
      const paymentMethodsRef = collection(db, 'paymentMethods');
      
      // Delete from admin collection
      await deleteDoc(paymentMethodsAdminRef);
      
      // If this was the active one, remove from public collection
      if (paymentMethod.isActive) {
        const q = query(paymentMethodsRef, where("adminId", "==", paymentMethod.id));
        const querySnapshot = await getDocs(q);
        const deletePromises = querySnapshot.docs.map(doc => deleteDoc(doc.ref));
        await Promise.all(deletePromises);
      }
      
      // Remove from local array
      this.paymentMethods = this.paymentMethods.filter(pm => pm.id !== paymentMethod.id);
      
      await loading.dismiss();
      
      const toast = await this.toastController.create({
        message: 'Payment method deleted successfully! 🗑️',
        duration: 3000,
        position: 'bottom',
        color: 'success',
        buttons: [
          {
            text: 'OK',
            role: 'cancel'
          }
        ]
      });
      toast.present();
    } catch (error) {
      console.error('Error deleting payment method:', error);
      await loading.dismiss();
      
      const toast = await this.toastController.create({
        message: 'Error deleting payment method. Please try again.',
        duration: 3000,
        position: 'bottom',
        color: 'danger',
        buttons: [
          {
            text: 'OK',
            role: 'cancel'
          }
        ]
      });
      toast.present();
    } finally {
      paymentMethod.isLoading = false;
    }
  }

  isFormValid(): boolean {
    return !!(
      this.paymentMethod.accountTitle &&
      this.paymentMethod.mobileNumber
    );
  }
}
