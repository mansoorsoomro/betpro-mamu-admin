import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ToastController } from '@ionic/angular';
import { IonicModule } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';

interface User {
  id: string;
  name: string;
  email: string;
  balance: number;
  status: 'active' | 'inactive';
  joinDate: Date;
}

@Component({
  selector: 'app-user-history',
  templateUrl: './user-history.page.html',
  styleUrls: ['./user-history.page.scss'],
  standalone: true,
  imports: [
    IonicModule,
    CommonModule,
    FormsModule
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class UserHistoryPage implements OnInit {
  users: User[] = [];
  filteredUsers: User[] = [];
  searchQuery: string = '';
  activeFilter: 'all' | 'active' | 'inactive' = 'all';

  constructor(
    private router: Router,
    private toastController: ToastController
  ) {}

  ngOnInit() {
    this.loadUsers();
  }

  loadUsers() {
    // TODO: Replace with actual API call
    this.users = [
      {
        id: '1',
        name: 'John Doe',
        email: 'john@example.com',
        balance: 5000,
        status: 'active',
        joinDate: new Date('2024-01-01')
      },
      {
        id: '2',
        name: 'Jane Smith',
        email: 'jane@example.com',
        balance: 3000,
        status: 'active',
        joinDate: new Date('2024-02-15')
      },
      {
        id: '3',
        name: 'Bob Johnson',
        email: 'bob@example.com',
        balance: 0,
        status: 'inactive',
        joinDate: new Date('2024-03-01')
      }
    ];
    this.filteredUsers = [...this.users];
  }

  onSearch(event: any) {
    const query = event.target.value.toLowerCase();
    this.filterUsers(query);
  }

  setFilter(filter: 'all' | 'active' | 'inactive') {
    this.activeFilter = filter;
    this.filterUsers(this.searchQuery);
  }

  private filterUsers(query: string) {
    this.filteredUsers = this.users.filter(user => {
      const matchesSearch = 
        user.name.toLowerCase().includes(query) ||
        user.email.toLowerCase().includes(query);
      
      const matchesFilter = 
        this.activeFilter === 'all' ||
        user.status === this.activeFilter;

      return matchesSearch && matchesFilter;
    });
  }

  viewUserDetails(userId: string) {
    this.router.navigate(['/admin/user-details', userId]);
  }

  goBack() {
    this.router.navigate(['/admin']);
  }

  async showToast(message: string) {
    const toast = await this.toastController.create({
      message,
      duration: 2000,
      position: 'bottom'
    });
    await toast.present();
  }
} 