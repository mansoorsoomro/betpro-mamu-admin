import { Component, OnInit } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { Browser } from '@capacitor/browser';
import { initializeApp } from 'firebase/app';
import { getFirestore, doc, getDoc } from 'firebase/firestore';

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

@Component({
  selector: 'app-tab2',
  templateUrl: 'tab2.page.html',
  styleUrls: ['tab2.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule]
})
export class Tab2Page implements OnInit {
  tab2link: string | null = null;
  isLoading = true;
  error: string | null = null;

  constructor() {}

  async ngOnInit() {
    this.isLoading = true;
    this.error = null;
    try {
      const docRef = doc(db, 'tab2link', 'tab2link');
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        this.tab2link = docSnap.data()['tab2link'] || null;
      } else {
        this.error = 'No link found.';
      }
    } catch (e) {
      this.error = 'Error loading link.';
    } finally {
      this.isLoading = false;
    }
  }

  async openLoginPage() {
    if (this.tab2link) {
      await Browser.open({ url: this.tab2link });
    }
  }
}
