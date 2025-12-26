import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { IonicModule } from '@ionic/angular';
import { NetworkMonitorService } from '../../services/network-monitor.service';
import { PerformanceService } from '../../services/performance.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-performance-dashboard',
  templateUrl: './performance-dashboard.component.html',
  styleUrls: ['./performance-dashboard.component.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule]
})
export class PerformanceDashboardComponent implements OnInit, OnDestroy {
  isOnline: boolean = true;
  totalRequests: number = 0;
  failedRequests: number = 0;
  averageResponseTime: number = 0;
  successRate: string = '0%';
  networkQuality: string = 'excellent';
  cacheSize: number = 0;
  memoryUsage: number = 0;
  
  private subscriptions: Subscription[] = [];

  constructor(
    private networkMonitor: NetworkMonitorService,
    private performanceService: PerformanceService
  ) {}

  ngOnInit() {
    this.subscribeToMetrics();
    this.updateMetrics();
  }

  ngOnDestroy() {
    this.subscriptions.forEach(sub => sub.unsubscribe());
  }

  private subscribeToMetrics() {
    this.subscriptions.push(
      this.networkMonitor.getConnectionStatus().subscribe(status => {
        this.isOnline = status;
      })
    );

    this.subscriptions.push(
      this.networkMonitor.getRequestCount().subscribe(count => {
        this.totalRequests = count;
      })
    );

    this.subscriptions.push(
      this.networkMonitor.getFailedRequests().subscribe(count => {
        this.failedRequests = count;
      })
    );

    this.subscriptions.push(
      this.networkMonitor.getAverageResponseTime().subscribe(time => {
        this.averageResponseTime = time;
      })
    );
  }

  private updateMetrics() {
    const metrics = this.networkMonitor.getPerformanceMetrics();
    this.successRate = metrics.successRate;
    this.networkQuality = this.networkMonitor.getNetworkQuality();
    
    const perfMetrics = this.performanceService.getPerformanceMetrics();
    this.cacheSize = perfMetrics.cacheSize;
    this.memoryUsage = perfMetrics.memoryUsage || 0;
  }

  getStatusColor(): string {
    if (this.networkQuality === 'excellent') return 'success';
    if (this.networkQuality === 'good') return 'primary';
    if (this.networkQuality === 'fair') return 'warning';
    return 'danger';
  }

  getStatusIcon(): string {
    if (this.networkQuality === 'excellent') return 'checkmark-circle';
    if (this.networkQuality === 'good') return 'checkmark-circle-outline';
    if (this.networkQuality === 'fair') return 'warning';
    return 'alert-circle';
  }

  formatMemoryUsage(bytes: number): string {
    if (bytes === 0) return 'N/A';
    const mb = bytes / (1024 * 1024);
    return `${mb.toFixed(2)} MB`;
  }

  resetMetrics() {
    this.networkMonitor.resetMetrics();
    this.performanceService.clearAllCache();
    this.updateMetrics();
  }

  refreshMetrics() {
    this.updateMetrics();
  }
}