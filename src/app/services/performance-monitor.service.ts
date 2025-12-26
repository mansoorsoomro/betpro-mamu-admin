import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class PerformanceMonitorService {
  private metrics = new BehaviorSubject<PerformanceMetrics>({
    pageLoadTime: 0,
    imageLoadTime: 0,
    dataLoadTime: 0,
    cacheHitRate: 0,
    memoryUsage: 0,
    networkRequests: 0
  });

  private startTimes = new Map<string, number>();
  private cacheHits = 0;
  private cacheMisses = 0;
  private networkRequestCount = 0;

  constructor() {
    // Monitor memory usage
    this.startMemoryMonitoring();
  }

  getMetrics(): BehaviorSubject<PerformanceMetrics> {
    return this.metrics;
  }

  startTiming(operation: string): void {
    this.startTimes.set(operation, performance.now());
  }

  endTiming(operation: string): number {
    const startTime = this.startTimes.get(operation);
    if (!startTime) return 0;
    
    const duration = performance.now() - startTime;
    this.startTimes.delete(operation);
    
    this.updateMetrics(operation, duration);
    return duration;
  }

  recordCacheHit(): void {
    this.cacheHits++;
    this.updateCacheHitRate();
  }

  recordCacheMiss(): void {
    this.cacheMisses++;
    this.updateCacheHitRate();
  }

  recordNetworkRequest(): void {
    this.networkRequestCount++;
    this.updateMetrics('networkRequests', this.networkRequestCount);
  }

  private updateMetrics(operation: string, value: number): void {
    const currentMetrics = this.metrics.value;
    const updatedMetrics = { ...currentMetrics };

    switch (operation) {
      case 'pageLoad':
        updatedMetrics.pageLoadTime = value;
        break;
      case 'imageLoad':
        updatedMetrics.imageLoadTime = value;
        break;
      case 'dataLoad':
        updatedMetrics.dataLoadTime = value;
        break;
      case 'networkRequests':
        updatedMetrics.networkRequests = value;
        break;
    }

    this.metrics.next(updatedMetrics);
  }

  private updateCacheHitRate(): void {
    const total = this.cacheHits + this.cacheMisses;
    const hitRate = total > 0 ? (this.cacheHits / total) * 100 : 0;
    
    const currentMetrics = this.metrics.value;
    this.metrics.next({
      ...currentMetrics,
      cacheHitRate: hitRate
    });
  }

  private startMemoryMonitoring(): void {
    setInterval(() => {
      if ((performance as any).memory) {
        const memoryUsage = (performance as any).memory.usedJSHeapSize / 1024 / 1024; // MB
        const currentMetrics = this.metrics.value;
        this.metrics.next({
          ...currentMetrics,
          memoryUsage: memoryUsage
        });
      }
    }, 5000); // Check every 5 seconds
  }

  resetMetrics(): void {
    this.cacheHits = 0;
    this.cacheMisses = 0;
    this.networkRequestCount = 0;
    this.startTimes.clear();
    
    this.metrics.next({
      pageLoadTime: 0,
      imageLoadTime: 0,
      dataLoadTime: 0,
      cacheHitRate: 0,
      memoryUsage: 0,
      networkRequests: 0
    });
  }

  getPerformanceReport(): string {
    const metrics = this.metrics.value;
    return `
Performance Report:
- Page Load Time: ${metrics.pageLoadTime.toFixed(2)}ms
- Image Load Time: ${metrics.imageLoadTime.toFixed(2)}ms
- Data Load Time: ${metrics.dataLoadTime.toFixed(2)}ms
- Cache Hit Rate: ${metrics.cacheHitRate.toFixed(1)}%
- Memory Usage: ${metrics.memoryUsage.toFixed(2)}MB
- Network Requests: ${metrics.networkRequests}
    `;
  }
}

export interface PerformanceMetrics {
  pageLoadTime: number;
  imageLoadTime: number;
  dataLoadTime: number;
  cacheHitRate: number;
  memoryUsage: number;
  networkRequests: number;
}
