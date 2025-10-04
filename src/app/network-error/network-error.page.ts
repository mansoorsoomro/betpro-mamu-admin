import { Component } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { NetworkService } from '../services/network.service';

@Component({
  selector: 'app-network-error',
  templateUrl: './network-error.page.html',
  styleUrls: ['./network-error.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule]
})
export class NetworkErrorPage {
  constructor(
    private router: Router,
    private networkService: NetworkService
  ) {}

  async checkConnection() {
    const isConnected = await this.networkService.checkNetworkStatus();
    if (isConnected) {
      this.router.navigate(['/']);
    }
  }
} 