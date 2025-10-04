import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router } from '@angular/router';
import { ModalController, IonicModule, ToastController, AlertController } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { UserDetailsModalComponent } from 'src/app/user-details-modal/user-details-modal.component';
import { getFirestore, doc, updateDoc, collection, query, where, onSnapshot, Unsubscribe, deleteDoc } from '@angular/fire/firestore';
import { TimeAgoPipe } from 'src/app/shared/pipes';

interface PendingUser {
  id: string;
  name: string;
  contact: string;
  balance: number;
  status: string;
  email: string;
  createdAt: {
    seconds: number;
    nanoseconds: number;
  };
  isExpanded?: boolean;
  betproName?: string;
  betproPassword?: string;
  isEditingCredentials?: boolean;
}

@Component({
  selector: 'app-pending-users',
  templateUrl: './pending-users.component.html',
  styleUrls: ['./pending-users.component.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule, TimeAgoPipe]
})
export class PendingUsersComponent implements OnInit, OnDestroy {
  pendingUsers: PendingUser[] = [];
  filteredUsers: PendingUser[] = [];
  searchQuery: string = '';
  activeFilter: string = 'all';
  private unsubscribe: Unsubscribe | null = null;
  isSaving: boolean = false;

  noUsersMessageTitle: string = '';
  noUsersMessageSubtitle: string = '';

  constructor(
    private router: Router, 
    private modalController: ModalController,
    private toastController: ToastController,
    private alertController: AlertController
  ) {
    const navigation = this.router.getCurrentNavigation();
    if (navigation?.extras.state) {
      this.pendingUsers = navigation.extras.state['users'];
      this.filteredUsers = [...this.pendingUsers];
      this.updateNoUsersMessage();
    }
  }

  ngOnInit() {
    this.setupRealtimeListener();
  }

  ngOnDestroy() {
    if (this.unsubscribe) {
      this.unsubscribe();
    }
  }

  private setupRealtimeListener() {
    const db = getFirestore();
    const usersQuery = query(
      collection(db, 'users'),
      where('status', '==', 'pending')
    );

    this.unsubscribe = onSnapshot(usersQuery, (snapshot) => {
      this.pendingUsers = snapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          name: data['firstName'] + ' ' + data['lastName'],
          contact: data['phone'] || '',
          balance: data['amount'] || 0,
          status: data['status'] || 'pending',
          email: data['email'],
          createdAt: data['createdAt'],
          betproName: data['BetProName'],
          betproPassword: data['BetProPassword']
        };
      });
      
      this.filterUsers(this.searchQuery);
    }, (error) => {
      console.error('Error in realtime listener:', error);
    });
  }

  goBack() {
    this.router.navigate(['/admin']);
  }

  onSearch(event: any) {
    const query = event.target.value.toLowerCase();
    this.filterUsers(query);
  }

  setFilter(filter: string) {
    this.activeFilter = filter;
    this.filterUsers(this.searchQuery);
  }

  toggleCard(user: PendingUser) {
    // Close all other cards and reset their edit state
    this.filteredUsers.forEach(u => {
      if (u.id !== user.id) {
        u.isExpanded = false;
        u.isEditingCredentials = false; // Reset edit state for other cards
      }
    });
    
    // Toggle current card
    user.isExpanded = !user.isExpanded;
    
    // Auto-generate credentials if card is expanded and not already set
    if (user.isExpanded && (!user.betproName || !user.betproPassword)) {
      user.betproName = this.generateUsername(user.name);
      user.betproPassword = user.betproName; // Set password exactly same as username
    }
  }

  toggleEdit(user: PendingUser) {
    user.isEditingCredentials = !user.isEditingCredentials;
    // When editing, ensure password always matches username exactly
    if (user.isEditingCredentials && user.betproName) {
      user.betproPassword = user.betproName;
    }
  }

  generateUsername(fullName: string): string {
    const parts = fullName.toLowerCase().split(' ');
    let username = '';
    if (parts.length > 0) {
      username = parts[0]; // first name
      if (parts.length > 1) {
        username += parts[parts.length - 1]; // last name
      }
    }
    const randomNumber = Math.floor(1000 + Math.random() * 9000); // Exactly 4-digit number
    return `${username}@${randomNumber}`; // Format: firstnamelastname@1234
  }

  async copyToClipboard(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      console.log('Text copied to clipboard:', text);
      // Optionally, show a toast message to the user that text is copied
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  }

  async saveCredentials(user: PendingUser) {
    if (user.betproName && user.betproPassword && user.id) {
      this.isSaving = true;
      try {
        const db = getFirestore();
        const userRef = doc(db, 'users', user.id);
        
        // Update user document with BetPro credentials and change status to active
        await updateDoc(userRef, {
          BetProName: user.betproName,
          BetProPassword: user.betproPassword,
          BetProStatus: true,
          status: 'active',
          updatedAt: new Date()
        });

        // Close the card after saving and exit edit mode
        user.isExpanded = false;
        user.isEditingCredentials = false;

        // Show success message
        const toast = await this.toastController.create({
          message: 'Credentials saved and user activated successfully',
          duration: 2000,
          position: 'bottom',
          cssClass: 'success-toast'
        });
        await toast.present();

      } catch (error) {
        console.error('Error saving credentials:', error);
        const toast = await this.toastController.create({
          message: 'Failed to save credentials',
          duration: 2000,
          position: 'bottom',
          cssClass: 'error-toast'
        });
        await toast.present();
      } finally {
        this.isSaving = false;
      }
    } else {
      const toast = await this.toastController.create({
        message: 'BetPro username and password are required',
        duration: 2000,
        position: 'bottom',
        cssClass: 'error-toast'
      });
      await toast.present();
    }
  }

  private filterUsers(query: string) {
    this.filteredUsers = this.pendingUsers.filter(user => {
      const matchesSearch = user.name.toLowerCase().includes(query.toLowerCase());
      
      const isToday = (date: Date) => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const compareDate = new Date(date);
        compareDate.setHours(0, 0, 0, 0);
        return compareDate.getTime() === today.getTime();
      };

      const userDate = new Date(user.createdAt.seconds * 1000);
      
      const matchesFilter = this.activeFilter === 'all' ||
                          (this.activeFilter === 'new' && isToday(userDate)) ||
                          (this.activeFilter === 'verified' && user.status === 'verified');

      return matchesSearch && matchesFilter;
    });

    console.log(this.filteredUsers)
    this.updateNoUsersMessage();
  }

  private updateNoUsersMessage() {
    if (this.filteredUsers.length === 0) {
      if (this.activeFilter === 'all') {
        this.noUsersMessageTitle = 'No Users Found';
        this.noUsersMessageSubtitle = 'No users match your search criteria.';
      } else if (this.activeFilter === 'new') {
        this.noUsersMessageTitle = 'No New Users Today';
        this.noUsersMessageSubtitle = 'There are no new users registered today.';
      } else if (this.activeFilter === 'verified') {
        this.noUsersMessageTitle = 'No Verified Users';
        this.noUsersMessageSubtitle = 'There are currently no verified users.';
      }
    } else {
      this.noUsersMessageTitle = '';
      this.noUsersMessageSubtitle = '';
    }
  }

  async viewUserDetails(userId: string) {
    const user = this.pendingUsers.find(u => u.id === userId);
    if (user) {
      const modal = await this.modalController.create({
        component: UserDetailsModalComponent,
        componentProps: {
          'user': user // Pass the user object to the modal
        },
        initialBreakpoint: 0.5, // Start at half height
        breakpoints: [0, 0.5, 0.75, 1], // Define available breakpoints
        cssClass: 'auto-height-modal' // Custom CSS class for styling
      });
      await modal.present();
    }
  }

  async deleteUser(user: PendingUser, event: Event) {
    // Prevent event bubbling to avoid triggering card expansion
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
              const userRef = doc(db, 'users', user.id);
              await deleteDoc(userRef);
              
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
