import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { IonicModule } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

interface Card {
  id: string;
  cardNumber: string;
  cardHolder: string;
  type: 'credit' | 'debit';
  status: 'active' | 'inactive';
  balance: number;
  expiryDate: string;
}

@Component({
  selector: 'app-cards',
  templateUrl: './cards.page.html',
  styleUrls: ['./cards.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class CardsPage implements OnInit {
  cards: Card[] = [];
  filteredCards: Card[] = [];
  searchQuery: string = '';
  activeFilter: 'all' | 'active' | 'inactive' = 'all';
  noCardsMessageTitle: string = 'No Cards Found';
  noCardsMessageSubtitle: string = 'Try adjusting your search or filters';

  constructor(private router: Router) {}

  ngOnInit() {
    this.loadCards();
  }

  loadCards() {
    // TODO: Replace with actual API call
    this.cards = [
      {
        id: '1',
        cardNumber: '**** **** **** 1234',
        cardHolder: 'John Doe',
        type: 'credit',
        status: 'active',
        balance: 5000,
        expiryDate: '12/25'
      },
      {
        id: '2',
        cardNumber: '**** **** **** 5678',
        cardHolder: 'Jane Smith',
        type: 'debit',
        status: 'active',
        balance: 2500,
        expiryDate: '09/24'
      },
      {
        id: '3',
        cardNumber: '**** **** **** 9012',
        cardHolder: 'Mike Johnson',
        type: 'credit',
        status: 'inactive',
        balance: 0,
        expiryDate: '03/23'
      }
    ];
    this.filterCards();
  }

  onSearch(event: any) {
    const query = event.target.value.toLowerCase();
    this.searchQuery = query;
    this.filterCards();
  }

  setFilter(filter: 'all' | 'active' | 'inactive') {
    this.activeFilter = filter;
    this.filterCards();
  }

  filterCards() {
    this.filteredCards = this.cards.filter(card => {
      const matchesSearch = 
        card.cardNumber.toLowerCase().includes(this.searchQuery) ||
        card.cardHolder.toLowerCase().includes(this.searchQuery);
      
      const matchesFilter = 
        this.activeFilter === 'all' ||
        card.status === this.activeFilter;

      return matchesSearch && matchesFilter;
    });

    this.updateNoCardsMessage();
  }

  updateNoCardsMessage() {
    if (this.filteredCards.length === 0) {
      if (this.searchQuery) {
        this.noCardsMessageTitle = 'No Cards Found';
        this.noCardsMessageSubtitle = 'Try adjusting your search';
      } else if (this.activeFilter !== 'all') {
        this.noCardsMessageTitle = 'No Cards Found';
        this.noCardsMessageSubtitle = `No ${this.activeFilter} cards available`;
      } else {
        this.noCardsMessageTitle = 'No Cards Available';
        this.noCardsMessageSubtitle = 'Add a new card to get started';
      }
    }
  }

  viewCardDetails(cardId: string) {
    this.router.navigate(['/admin/card-info', cardId]);
  }

  goBack() {
    this.router.navigate(['/admin']);
  }
} 