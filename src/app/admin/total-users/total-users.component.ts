import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { IonicModule, AlertController, ToastController } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { getFirestore, doc, deleteDoc } from '@angular/fire/firestore';

interface User {
  id: string;
  name: string;
  contact: string;
  balance: number;
  status: 'active' | 'inactive'; // Changed status types
  email?: string;
}

@Component({
  selector: 'app-total-users',
  templateUrl: './total-users.component.html',
  styleUrls: ['./total-users.component.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule]
})
export class TotalUsersComponent implements OnInit {
  users: User[] = []; // Changed variable name
  filteredUsers: User[] = [];
  searchQuery: string = '';
  activeFilter: 'all' | 'active' | 'inactive' = 'all'; // Changed filter options

  noUsersMessageTitle: string = '';
  noUsersMessageSubtitle: string = '';

  constructor(
    private router: Router,
    private alertController: AlertController,
    private toastController: ToastController
  ) {
    const navigation = this.router.getCurrentNavigation();
    console.log(navigation);
    if (navigation?.extras.state) {
      this.users = navigation.extras.state['users'];
      this.filteredUsers = [...this.users];
      this.updateNoUsersMessage();
    }
  }

  ngOnInit() {
    if (!this.users.length) {
      this.router.navigate(['/admin']);
    }
  }

  loadUsers() {
    // Remove mock data since we're getting real data from admin page
    if (!this.users.length) {
      this.router.navigate(['/admin']);
    }
  }

  goBack() {
    this.router.navigate(['/admin']);
  }

  onSearch(event: any) {
    const query = event.detail.value.toLowerCase();
    this.searchQuery = query;
    this.filterUsers(query);
  }

  setFilter(filter: 'all' | 'active' | 'inactive') {
    this.activeFilter = filter;
    this.filterUsers(this.searchQuery);
  }

  private filterUsers(query: string) {
    this.filteredUsers = this.users.filter(user => {
      const matchesSearch = user.name.toLowerCase().includes(query) ||
                          (user.contact?.toString().toLowerCase().includes(query)) ||
                          (user.email && user.email.toLowerCase().includes(query));
      
      const matchesFilter = this.activeFilter === 'all' ||
                          user.status === this.activeFilter;

      return matchesSearch && matchesFilter;
    });

    this.updateNoUsersMessage();
  }

  private updateNoUsersMessage() {
    if (this.filteredUsers.length === 0) {
      if (this.activeFilter === 'all') {
        this.noUsersMessageTitle = 'No Users Found';
        this.noUsersMessageSubtitle = 'No users match your search or filter criteria.';
      } else if (this.activeFilter === 'active') { // Changed filter message
        this.noUsersMessageTitle = 'No Active Users';
        this.noUsersMessageSubtitle = 'There are currently no active users.';
      } else if (this.activeFilter === 'inactive') { // Changed filter message
        this.noUsersMessageTitle = 'No Inactive Users';
        this.noUsersMessageSubtitle = 'There are currently no inactive users.';
      }
    } else {
      this.noUsersMessageTitle = '';
      this.noUsersMessageSubtitle = '';
    }
  }

  viewUserDetails(userId: string) {
    const user = this.users.find(u => u.id === userId);
    if (user?.email) {
      this.router.navigate(['/admin/user-details', user.email], {
        queryParams: { source: 'total-users' }
      });
    }
  }

  async deleteUser(user: User, event: Event) {
    // Prevent event bubbling to avoid triggering card click
    event.stopPropagation();
    
    const alert = await this.alertController.create({
      header: 'Confirm Delete',
      message: `Are you sure you want to delete ${user.name}? This action cannot be undone.`,
      buttons: [
        {
          text: 'Cancel',
          role: 'cancel',
          cssClass: 'secondary'
        },
        {
          text: 'Delete',
          cssClass: 'danger',
          handler: async () => {
            try {
              const db = getFirestore();
              const userRef = doc(db, 'users', user.email || user.id);
              await deleteDoc(userRef);
              
              // Remove from local arrays
              this.users = this.users.filter(u => u.id !== user.id);
              this.filteredUsers = this.filteredUsers.filter(u => u.id !== user.id);
              this.updateNoUsersMessage();
              
              // Show success message
              const toast = await this.toastController.create({
                message: `${user.name} has been deleted successfully`,
                duration: 2000,
                position: 'bottom',
                cssClass: 'success-toast'
              });
              await toast.present();
              
            } catch (error) {
              console.error('Error deleting user:', error);
              const toast = await this.toastController.create({
                message: 'Failed to delete user. Please try again.',
                duration: 2000,
                position: 'bottom',
                cssClass: 'error-toast'
              });
              await toast.present();
            }
          }
        }
      ]
    });
    await alert.present();
  }
}
