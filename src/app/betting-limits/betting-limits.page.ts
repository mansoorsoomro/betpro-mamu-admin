import { Component, OnInit } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

interface Limit {
  id: string;
  title: string;
  value: number;
  description: string;
}

interface HistoryItem {
  id: string;
  date: string;
  amount: number;
  type: string;
  status: 'completed' | 'pending' | 'failed';
}

@Component({
  selector: 'app-betting-limits',
  templateUrl: './betting-limits.page.html',
  styleUrls: ['./betting-limits.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule]
})
export class BettingLimitsPage implements OnInit {
  dailyLimit: number = 1000;
  usedToday: number = 350;
  remainingLimit: number = 650;
  singleBetLimit: number = 500;
  weeklyLimit: number = 5000;
  monthlyLimit: number = 20000;

  limits: Limit[] = [
    {
      id: '1',
      title: 'Single Bet Limit',
      value: 500,
      description: 'Maximum amount you can bet on a single event'
    },
    {
      id: '2',
      title: 'Weekly Limit',
      value: 5000,
      description: 'Maximum amount you can bet in a week'
    },
    {
      id: '3',
      title: 'Monthly Limit',
      value: 20000,
      description: 'Maximum amount you can bet in a month'
    }
  ];

  usageHistory: HistoryItem[] = [
    {
      id: '1',
      date: '2024-03-20',
      amount: 150,
      type: 'Single Bet',
      status: 'completed'
    },
    {
      id: '2',
      date: '2024-03-20',
      amount: 200,
      type: 'Multiple Bet',
      status: 'pending'
    }
  ];

  constructor(private router: Router) {}

  ngOnInit() {
    this.calculateStats();
  }

  calculateStats() {
    this.remainingLimit = this.dailyLimit - this.usedToday;
  }

  getStatusColor(status: string): string {
    switch (status) {
      case 'completed':
        return '#22c55e';
      case 'pending':
        return '#f59e0b';
      case 'failed':
        return '#ef4444';
      default:
        return '#64748b';
    }
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  }

  onShare() {
    // Implement share functionality
    console.log('Share betting limits');
  }

  onHelp() {
    // Implement help functionality
    const whatsappNumber = '1234567890'; // Replace with actual support number
    const message = 'I need help with my betting limits';
    const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  }

  goBack() {
    this.router.navigate(['/profile']);
  }

  goToProfile() {
    this.router.navigate(['/profile']);
  }

  updateLimit(limitId: string) {
    // Implement limit update functionality
    console.log('Update limit:', limitId);
  }

  viewHistoryDetails(historyId: string) {
    // Implement history details view
    console.log('View history details:', historyId);
  }
} 