import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, interval } from 'rxjs';

export interface NetworkStatus {
  isOnline: boolean;
  speed: 'fast' | 'medium' | 'slow' | 'unknown';
  latency: number; // in milliseconds
  lastChecked: Date;
  connectionType?: string;
}

@Injectable({
  providedIn: 'root'
})
export class NetworkMonitorService {
  private networkStatusSubject = new BehaviorSubject<NetworkStatus>({
    isOnline: navigator.onLine,
    speed: 'unknown',
    latency: 0,
    lastChecked: new Date()
  });

  public networkStatus$ = this.networkStatusSubject.asObservable();
  private checkInterval: any;

  constructor() {
    this.startMonitoring();
    this.setupOnlineOfflineListeners();
  }

  private startMonitoring() {
    // Check network status every 30 seconds
    this.checkInterval = setInterval(() => {
      this.checkNetworkSpeed();
    }, 30000);

    // Initial check
    this.checkNetworkSpeed();
  }

  private setupOnlineOfflineListeners() {
    window.addEventListener('online', () => {
      this.updateNetworkStatus({
        isOnline: true,
        speed: 'unknown',
        latency: 0,
        lastChecked: new Date()
      });
      this.checkNetworkSpeed();
    });

    window.addEventListener('offline', () => {
      this.updateNetworkStatus({
        isOnline: false,
        speed: 'unknown',
        latency: 0,
        lastChecked: new Date()
      });
    });
  }

  private async checkNetworkSpeed() {
    if (!navigator.onLine) {
      this.updateNetworkStatus({
        isOnline: false,
        speed: 'unknown',
        latency: 0,
        lastChecked: new Date()
      });
      return;
    }

    try {
      const startTime = performance.now();
      
      // Test with a small request to Firebase or a reliable endpoint
      const testUrl = 'https://firestore.googleapis.com/v1/projects/betpro2-c5be0/databases/(default)/documents';
      
      const response = await fetch(testUrl, {
        method: 'HEAD',
        cache: 'no-cache',
        mode: 'cors'
      });

      const endTime = performance.now();
      const latency = Math.round(endTime - startTime);

      let speed: 'fast' | 'medium' | 'slow' = 'slow';
      
      if (latency < 200) {
        speed = 'fast';
      } else if (latency < 500) {
        speed = 'medium';
      } else {
        speed = 'slow';
      }

      this.updateNetworkStatus({
        isOnline: true,
        speed: speed,
        latency: latency,
        lastChecked: new Date(),
        connectionType: this.getConnectionType()
      });

    } catch (error) {
      console.warn('Network speed test failed:', error);
      this.updateNetworkStatus({
        isOnline: navigator.onLine,
        speed: 'unknown',
        latency: 0,
        lastChecked: new Date()
      });
    }
  }

  private getConnectionType(): string {
    const connection = (navigator as any).connection || 
                      (navigator as any).mozConnection || 
                      (navigator as any).webkitConnection;
    
    if (connection) {
      return connection.effectiveType || connection.type || 'unknown';
    }
    
    return 'unknown';
  }

  private updateNetworkStatus(status: NetworkStatus) {
    this.networkStatusSubject.next(status);
  }

  public getCurrentStatus(): NetworkStatus {
    return this.networkStatusSubject.value;
  }

  public getSpeedIcon(speed: string): string {
    switch (speed) {
      case 'fast':
        return 'flash';
      case 'medium':
        return 'time';
      case 'slow':
        return 'hourglass';
      default:
        return 'help-circle';
    }
  }

  public getSpeedColor(speed: string): string {
    switch (speed) {
      case 'fast':
        return 'success';
      case 'medium':
        return 'warning';
      case 'slow':
        return 'danger';
      default:
        return 'medium';
    }
  }

  public getSpeedText(speed: string): string {
    switch (speed) {
      case 'fast':
        return 'Fast';
      case 'medium':
        return 'Medium';
      case 'slow':
        return 'Slow';
      default:
        return 'Unknown';
    }
  }

  public manualCheck(): void {
    this.checkNetworkSpeed();
  }

  public trackRequest<T>(promise: Promise<T>, requestName: string): Promise<T> {
    const startTime = performance.now();
    
    return promise.then((result: T) => {
      const endTime = performance.now();
      const duration = Math.round(endTime - startTime);
      
      console.log(`Network Request: ${requestName} completed in ${duration}ms`);
      
      // Update network status based on request performance
      if (duration < 200) {
        this.updateNetworkStatus({
          ...this.getCurrentStatus(),
          speed: 'fast',
          latency: duration
        });
      } else if (duration < 500) {
        this.updateNetworkStatus({
          ...this.getCurrentStatus(),
          speed: 'medium',
          latency: duration
        });
      } else {
        this.updateNetworkStatus({
          ...this.getCurrentStatus(),
          speed: 'slow',
          latency: duration
        });
      }
      
      return result;
    }).catch((error) => {
      const endTime = performance.now();
      const duration = Math.round(endTime - startTime);
      
      console.warn(`Network Request: ${requestName} failed after ${duration}ms`, error);
      
      // Mark as slow on error
      this.updateNetworkStatus({
        ...this.getCurrentStatus(),
        speed: 'slow',
        latency: duration
      });
      
      throw error;
    });
  }

  public destroy(): void {
    if (this.checkInterval) {
      clearInterval(this.checkInterval);
    }
  }
}