import { Component, OnInit, Input } from '@angular/core';
import { ModalController, IonicModule } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface PendingUser {
  id: string;
  name: string;
  contact: string;
  balance: number;
  status: string;
  email?: string;
  createdAt: {
    seconds: number;
    nanoseconds: number;
  };
}

@Component({
  selector: 'app-user-details-modal',
  templateUrl: './user-details-modal.component.html',
  styleUrls: ['./user-details-modal.component.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule]
})
export class UserDetailsModalComponent implements OnInit {
  @Input() user!: PendingUser;

  constructor(private modalController: ModalController) { }

  ngOnInit() {
    // You can now access user data here, e.g., console.log(this.user);
  }

  async closeModal() {
    await this.modalController.dismiss();
  }

}
