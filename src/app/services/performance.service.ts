import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class PerformanceService {
  private loadingStates = new Map<string, BehaviorSubject<boolean>>();
  private cache = new Map<string, any>();
  private cacheTimestamps = new Map<string, number>();
  private readonly CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

  constructor() {
    // Clean up expired cache entries every 10 minutes
    setInterval(() => this.cleanupCache(), 10 * 60 * 1000);
  }

  /**
   * Get loading state for a specific component
   */
  getLoadingState(componentId: string): Observable<boolean> {
    if (!this.loadingStates.has(componentId)) {
      this.loadingStates.set(componentId, new BehaviorSubject<boolean>(false));
    }
    return this.loadingStates.get(componentId)!.asObservable();
  }

  /**
   * Set loading state for a component
   */
  setLoadingState(componentId: string, isLoading: boolean): void {
    if (!this.loadingStates.has(componentId)) {
      this.loadingStates.set(componentId, new BehaviorSubject<boolean>(isLoading));
    } else {
      this.loadingStates.get(componentId)!.next(isLoading);
    }
  }

  /**
   * Cache data with timestamp
   */
  setCache(key: string, data: any): void {
    this.cache.set(key, data);
    this.cacheTimestamps.set(key, Date.now());
  }

  /**
   * Get cached data if not expired
   */
  getCache(key: string): any | null {
    const timestamp = this.cacheTimestamps.get(key);
    if (!timestamp || Date.now() - timestamp > this.CACHE_DURATION) {
      this.cache.delete(key);
      this.cacheTimestamps.delete(key);
      return null;
    }
    return this.cache.get(key) || null;
  }

  /**
   * Clear specific cache entry
   */
  clearCache(key: string): void {
    this.cache.delete(key);
    this.cacheTimestamps.delete(key);
  }

  /**
   * Clear all cache
   */
  clearAllCache(): void {
    this.cache.clear();
    this.cacheTimestamps.clear();
  }

  /**
   * Debounced search for better performance
   */
  createDebouncedSearch(delay: number = 300) {
    return (searchTerm: string, callback: (term: string) => void) => {
      const subject = new BehaviorSubject<string>(searchTerm);
      subject.pipe(
        debounceTime(delay),
        distinctUntilChanged()
      ).subscribe(callback);
      return subject;
    };
  }

  /**
   * Lazy load data with caching
   */
  async lazyLoad<T>(
    key: string, 
    loader: () => Promise<T>, 
    componentId: string
  ): Promise<T> {
    // Check cache first
    const cached = this.getCache(key);
    if (cached) {
      return cached;
    }

    // Set loading state
    this.setLoadingState(componentId, true);

    try {
      const data = await loader();
      this.setCache(key, data);
      return data;
    } finally {
      this.setLoadingState(componentId, false);
    }
  }

  /**
   * Batch operations for better performance
   */
  async batchOperation<T>(
    items: T[], 
    operation: (item: T) => Promise<any>, 
    batchSize: number = 10
  ): Promise<any[]> {
    const results: any[] = [];
    
    for (let i = 0; i < items.length; i += batchSize) {
      const batch = items.slice(i, i + batchSize);
      const batchResults = await Promise.all(
        batch.map(item => operation(item))
      );
      results.push(...batchResults);
    }
    
    return results;
  }

  /**
   * Virtual scrolling helper
   */
  getVisibleItems<T>(
    items: T[], 
    startIndex: number, 
    endIndex: number
  ): T[] {
    return items.slice(startIndex, endIndex);
  }

  /**
   * Clean up expired cache entries
   */
  private cleanupCache(): void {
    const now = Date.now();
    for (const [key, timestamp] of this.cacheTimestamps.entries()) {
      if (now - timestamp > this.CACHE_DURATION) {
        this.cache.delete(key);
        this.cacheTimestamps.delete(key);
      }
    }
  }

  /**
   * Get performance metrics
   */
  getPerformanceMetrics(): {
    cacheSize: number;
    loadingStates: number;
    memoryUsage?: number;
  } {
    return {
      cacheSize: this.cache.size,
      loadingStates: this.loadingStates.size,
      memoryUsage: (performance as any).memory?.usedJSHeapSize
    };
  }
}
