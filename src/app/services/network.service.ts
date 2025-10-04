import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Network, NetworkStatus } from '@capacitor/network';

@Injectable({
  providedIn: 'root'
})
export class NetworkService {
  private networkStatus = new BehaviorSubject<boolean>(true);
  networkStatus$ = this.networkStatus.asObservable();

  constructor() {
    this.initializeNetworkListener();
  }

  private async initializeNetworkListener() {
    // Get initial network status
    const status = await Network.getStatus();
    this.networkStatus.next(status.connected);

    // Listen for network status changes
    Network.addListener('networkStatusChange', (status: NetworkStatus) => {
      this.networkStatus.next(status.connected);
    });
  }

  async checkNetworkStatus(): Promise<boolean> {
    const status = await Network.getStatus();
    return status.connected;
  }
} 