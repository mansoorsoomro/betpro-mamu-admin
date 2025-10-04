import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { Router } from '@angular/router';
import { Share } from '@capacitor/share';
import { Browser } from '@capacitor/browser';
import { Toast } from '@capacitor/toast';

interface Bet {
  id: string;
  match: string;
  type: string;
  amount: number;
  odds: number;
  status: 'won' | 'lost' | 'pending';
  date: string;
}

@Component({
  selector: 'app-betting-history',
  templateUrl: './betting-history.page.html',
  styleUrls: ['./betting-history.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule]
})
export class BettingHistoryPage {
  totalBets = 0;
  wonBets = 0;
  winRate = 0;
  bettingHistory: Bet[] = [];

  constructor(private router: Router) {
    // Sample data - replace with actual API call
    this.bettingHistory = [
      {
        id: 'BET001',
        match: 'CSK vs MI',
        type: 'Match Winner',
        amount: 1000,
        odds: 1.85,
        status: 'won',
        date: '2024-03-15'
      },
      {
        id: 'BET002',
        match: 'RCB vs KKR',
        type: 'Total Runs',
        amount: 500,
        odds: 2.10,
        status: 'lost',
        date: '2024-03-14'
      },
      {
        id: 'BET003',
        match: 'DC vs PBKS',
        type: 'First Wicket',
        amount: 750,
        odds: 3.25,
        status: 'pending',
        date: '2024-03-13'
      }
    ];

    this.calculateStats();
  }

  calculateStats() {
    this.totalBets = this.bettingHistory.length;
    this.wonBets = this.bettingHistory.filter(bet => bet.status === 'won').length;
    this.winRate = this.totalBets > 0 ? Math.round((this.wonBets / this.totalBets) * 100) : 0;
  }

  getStatusColor(status: string): string {
    switch (status) {
      case 'won':
        return '#22c55e'; // Green
      case 'lost':
        return '#ef4444'; // Red
      case 'pending':
        return '#f59e0b'; // Amber
      default:
        return '#64748b'; // Gray
    }
  }

  async onShare() {
    try {
      const shareData = {
        title: 'SportsBet App',
        text: 'Check out my betting history on SportsBet!',
        url: 'https://sportsbet.app',
        dialogTitle: 'Share SportsBet App'
      };
      
      await Share.share(shareData);
    } catch (error) {
      await Toast.show({
        text: 'Unable to share at this moment',
        duration: 'short',
        position: 'bottom'
      });
    }
  }

  async onHelp() {
    try {
      const whatsappNumber = '1234567890'; // Replace with your actual WhatsApp support number
      const whatsappUrl = `https://wa.me/${whatsappNumber}?text=Hi, I need help with my betting history`;
      await Browser.open({ url: whatsappUrl });
    } catch (error) {
      await Toast.show({
        text: 'Unable to open WhatsApp',
        duration: 'short',
        position: 'bottom'
      });
    }
  }

  goBack() {
    this.router.navigate(['/profile']);
  }

  goToProfile() {
    this.router.navigate(['/profile']);
  }
} 