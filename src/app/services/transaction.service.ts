import { Injectable } from '@angular/core';
import { Observable, from } from 'rxjs';
import { collection, query, where, getDocs, doc, updateDoc } from 'firebase/firestore';
import { getFirestore } from 'firebase/firestore';
import { initializeApp } from 'firebase/app';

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

export interface Transaction {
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

@Injectable({
  providedIn: 'root'
})
export class TransactionService {
  private db = getFirestore();

  constructor() {}

  getAllTransactions(): Observable<Transaction[]> {
    return from(this.fetchAllTransactions());
  }

  private async fetchUserDetails(email: string): Promise<any> {
    try {
      const userDoc = await getDocs(query(collection(this.db, 'users'), where('email', '==', email)));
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

  private async fetchAllTransactions(): Promise<Transaction[]> {
    const depositTransactions = await this.fetchTransactions('deposittransactions', 'deposit');
    const withdrawalTransactions = await this.fetchTransactions('credittransactions', 'withdrawal');
    return [...depositTransactions, ...withdrawalTransactions];
  }

  private async fetchTransactions(collectionName: string, type: 'deposit' | 'withdrawal'): Promise<Transaction[]> {
    const q = query(collection(this.db, collectionName));
    const querySnapshot = await getDocs(q);
    return Promise.all(querySnapshot.docs.map(async doc => {
      const data = doc.data();
      let userDetails = null;
      
      if (data['userEmail']) {
        userDetails = await this.fetchUserDetails(data['userEmail']);
      }

      return {
        id: doc.id,
        ...data,
        type: type,
        userDetails: userDetails,
        firstName: userDetails?.firstName || data['firstName'] || '',
        lastName: userDetails?.lastName || data['lastName'] || '',
        date: data['date']?.toDate() || new Date()
      } as Transaction;
    }));
  }

  async updateTransactionStatus(transactionId: string, newStatus: string, transactionType: 'deposit' | 'withdrawal'): Promise<void> {
    const collectionName = transactionType === 'deposit' ? 'deposittransactions' : 'credittransactions';
    const transactionRef = doc(this.db, collectionName, transactionId);
    await updateDoc(transactionRef, { status: newStatus });
  }
} 