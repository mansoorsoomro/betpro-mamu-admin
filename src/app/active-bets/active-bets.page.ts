import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { IonicModule } from '@ionic/angular';
import { CommonModule } from '@angular/common';

interface Bet {
  id: string;
  match: string;
  type: string;
  amount: number;
  odds: number;
  status: 'active' | 'pending' | 'cancelled';
  startTime: string;
  potentialWin: number;
}

@Component({
  selector: 'app-active-bets',
  templateUrl: './active-bets.page.html',
  styleUrls: ['./active-bets.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule]
})
export class ActiveBetsPage implements OnInit {
  activeBets: Bet[] = [];
  activeBetsCount: number = 0;
  totalAmount: number = 0;
  potentialWin: number = 0;

  constructor(private router: Router) {
    // Initialize with sample data - replace with actual API calls
    this.activeBets = [
      {
        id: 'BET001',
        match: 'Manchester United vs Liverpool',
        type: 'Match Winner',
        amount: 100,
        odds: 2.5,
        status: 'active',
        startTime: '2024-03-20T15:00:00',
        potentialWin: 250
      },
      {
        id: 'BET002',
        match: 'Arsenal vs Chelsea',
        type: 'Over/Under 2.5',
        amount: 50,
        odds: 1.8,
        status: 'pending',
        startTime: '2024-03-21T16:30:00',
        potentialWin: 90
      },
      {
        id: 'BET003',
        match: 'Barcelona vs Real Madrid',
        type: 'Both Teams to Score',
        amount: 75,
        odds: 1.6,
        status: 'active',
        startTime: '2024-03-22T20:00:00',
        potentialWin: 120
      }
    ];

    this.calculateStats();
  }

  ngOnInit() {}

  calculateStats() {
    this.activeBetsCount = this.activeBets.length;
    this.totalAmount = this.activeBets.reduce((sum, bet) => sum + bet.amount, 0);
    this.potentialWin = this.activeBets.reduce((sum, bet) => sum + bet.potentialWin, 0);
  }

  getStatusColor(status: string): string {
    switch (status) {
      case 'active':
        return '#22c55e';
      case 'pending':
        return '#f59e0b';
      case 'cancelled':
        return '#ef4444';
      default:
        return '#64748b';
    }
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  onShare() {
    // Implement share functionality
    console.log('Share active bets');
  }

  onHelp() {
    // Implement help functionality
    const whatsappNumber = '1234567890'; // Replace with actual support number
    const message = 'I need help with my active bets';
    const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  }

  goBack() {
    this.router.navigate(['/profile']);
  }

  goToProfile() {
    this.router.navigate(['/profile']);
  }

  cancelBet(bet: Bet) {
    // Implement bet cancellation logic
    console.log('Cancel bet:', bet.id);
  }

  viewBetDetails(bet: Bet) {
    // Implement bet details view logic
    console.log('View bet details:', bet.id);
  }

  canCancelBet(bet: Bet): boolean {
    return bet.status === 'active' || bet.status === 'pending';
  }
} 