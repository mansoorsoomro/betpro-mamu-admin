import { Injectable } from '@angular/core';
import { getStorage, ref, getDownloadURL } from 'firebase/storage';
import { initializeApp } from 'firebase/app';

const firebaseConfig = {
  apiKey: "AIzaSyAjCPVBgKKnPmeHwRmfhv4Eyyc8KRenHBk",
  authDomain: "betpro2-c5be0.firebaseapp.com",
  projectId: "betpro2-c5be0",
  storageBucket: "betpro2-c5be0.firebasestorage.app",
  messagingSenderId: "540912114924",
  appId: "1:540912114924:web:b37e1a52bc288d7fad99c9",
  measurementId: "G-W2Z5RM7GCK"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const storage = getStorage(app);

@Injectable({
  providedIn: 'root'
})
export class OptimizedImageService {
  private imageCache = new Map<string, string>();
  private loadingPromises = new Map<string, Promise<string>>();

  constructor() {}

  /**
   * Get optimized image URL with quality reduction for faster loading
   * @param imageUrl - Original Firebase Storage URL
   * @param quality - Quality percentage (10-100), default 30 for fast loading
   * @param width - Optional width for resizing
   * @returns Optimized image URL
   */
  async getOptimizedImageUrl(imageUrl: string, quality: number = 30, width?: number): Promise<string> {
    // Check cache first
    const cacheKey = `${imageUrl}_${quality}_${width || 'original'}`;
    if (this.imageCache.has(cacheKey)) {
      return this.imageCache.get(cacheKey)!;
    }

    // Check if already loading
    if (this.loadingPromises.has(cacheKey)) {
      return this.loadingPromises.get(cacheKey)!;
    }

    // Create loading promise
    const loadingPromise = this.createOptimizedUrl(imageUrl, quality, width);
    this.loadingPromises.set(cacheKey, loadingPromise);

    try {
      const optimizedUrl = await loadingPromise;
      this.imageCache.set(cacheKey, optimizedUrl);
      this.loadingPromises.delete(cacheKey);
      return optimizedUrl;
    } catch (error) {
      this.loadingPromises.delete(cacheKey);
      console.error('Error optimizing image:', error);
      return imageUrl; // Return original URL as fallback
    }
  }

  private async createOptimizedUrl(imageUrl: string, quality: number, width?: number): Promise<string> {
    try {
      // If it's a Firebase Storage URL, we can add transformation parameters
      if (imageUrl.includes('firebasestorage.googleapis.com')) {
        // Add Firebase Storage transformation parameters
        let optimizedUrl = imageUrl;
        
        // Add quality parameter
        if (quality < 100) {
          const separator = optimizedUrl.includes('?') ? '&' : '?';
          optimizedUrl += `${separator}quality=${quality}`;
        }
        
        // Add width parameter if specified
        if (width) {
          const separator = optimizedUrl.includes('?') ? '&' : '?';
          optimizedUrl += `${separator}width=${width}`;
        }
        
        return optimizedUrl;
      }
      
      // For other URLs, return as is (could implement other optimization services)
      return imageUrl;
    } catch (error) {
      console.error('Error creating optimized URL:', error);
      return imageUrl;
    }
  }

  /**
   * Get thumbnail URL for quick preview
   * @param imageUrl - Original image URL
   * @returns Thumbnail URL
   */
  async getThumbnailUrl(imageUrl: string): Promise<string> {
    return this.getOptimizedImageUrl(imageUrl, 20, 150);
  }

  /**
   * Get medium quality URL for normal display
   * @param imageUrl - Original image URL
   * @returns Medium quality URL
   */
  async getMediumQualityUrl(imageUrl: string): Promise<string> {
    return this.getOptimizedImageUrl(imageUrl, 50, 400);
  }

  /**
   * Get high quality URL for full view
   * @param imageUrl - Original image URL
   * @returns High quality URL
   */
  async getHighQualityUrl(imageUrl: string): Promise<string> {
    return this.getOptimizedImageUrl(imageUrl, 80);
  }

  /**
   * Preload images for better performance
   * @param imageUrls - Array of image URLs to preload
   */
  async preloadImages(imageUrls: string[]): Promise<void> {
    const preloadPromises = imageUrls.map(url => 
      this.getThumbnailUrl(url).catch(error => {
        console.warn('Failed to preload image:', url, error);
        return url;
      })
    );
    
    // Use Promise.all with individual error handling instead of allSettled
    try {
      await Promise.all(preloadPromises);
    } catch (error) {
      // Individual promises already handle errors, so this is just for safety
      console.warn('Some images failed to preload:', error);
    }
  }

  /**
   * Clear image cache to free memory
   */
  clearCache(): void {
    this.imageCache.clear();
    this.loadingPromises.clear();
  }

  /**
   * Get cache statistics
   */
  getCacheStats(): { size: number, keys: string[] } {
    return {
      size: this.imageCache.size,
      keys: Array.from(this.imageCache.keys())
    };
  }
}
