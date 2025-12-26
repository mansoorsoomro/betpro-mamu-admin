import { Injectable } from '@angular/core';
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, query, where, getDocs, onSnapshot, doc, setDoc, getDoc, updateDoc, limit, orderBy, startAfter, QueryDocumentSnapshot } from 'firebase/firestore';
import { PerformanceService } from './performance.service';
import { NetworkMonitorService } from './network-monitor.service';

const firebaseConfig = {
  apiKey: "AIzaSyAjCPVBgKKnPmeHwRmfhv4Eyyc8KRenHBk",
  authDomain: "betpro2-c5be0.firebaseapp.com",
  projectId: "betpro2-c5be0",
  storageBucket: "betpro2-c5be0.firebasestorage.app",
  messagingSenderId: "540912114924",
  appId: "1:540912114924:web:b37e1a52bc288d7fad99c9",
  measurementId: "G-W2Z5RM7GCK"
};

@Injectable({
  providedIn: 'root'
})
export class OptimizedFirebaseService {
  private app = initializeApp(firebaseConfig);
  private db = getFirestore(this.app);
  private requestQueue: Map<string, Promise<any>> = new Map();
  private readonly CACHE_DURATION = 2 * 60 * 1000; // 2 minutes for faster updates

  constructor(
    private performanceService: PerformanceService,
    private networkMonitor: NetworkMonitorService
  ) {}

  /**
   * Get optimized user counts with caching
   */
  async getUserCounts(): Promise<{
    pendingUsers: number;
    totalUsers: number;
    users: any[];
  }> {
    const cacheKey = 'user_counts';
    const cached = this.performanceService.getCache(cacheKey);
    if (cached) {
      console.log('Using cached user counts:', cached);
      return cached;
    }

    try {
      console.log('Fetching fresh user counts...');
      // Use batch operations for better performance
      const [pendingUsers, totalUsers] = await Promise.all([
        this.getPendingUsersCount(),
        this.getTotalUsersCountOptimized()
      ]);

      // Get all users data for navigation
      const allUsersQuery = query(collection(this.db, 'users'));
      const allUsersSnapshot = await getDocs(allUsersQuery);
      const allUsers = allUsersSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));

      const result = {
        pendingUsers,
        totalUsers,
        users: allUsers // All users data for navigation
      };

      console.log('Fresh user counts fetched:', result);
      this.performanceService.setCache(cacheKey, result);
      return result;
    } catch (error) {
      console.error('Error getting user counts:', error);
      return { pendingUsers: 0, totalUsers: 0, users: [] };
    }
  }

  private async getPendingUsersCount(): Promise<number> {
    const queryRef = query(
      collection(this.db, 'users'),
      where('status', '==', 'pending')
      // No limit - get all pending users
    );
    const snapshotPromise = getDocs(queryRef);
    return this.networkMonitor.trackRequest(snapshotPromise, 'Get Pending Users Count')
      .then((snapshot: any) => {
        console.log('Pending users count (no limit):', snapshot.size);
        return snapshot.size;
      });
  }

  private async getTotalUsersCount(): Promise<number> {
    const queryRef = query(
      collection(this.db, 'users'),
      limit(200) // Increased limit to handle more users
    );
    const snapshotPromise = getDocs(queryRef);
    return this.networkMonitor.trackRequest(snapshotPromise, 'Get Total Users Count')
      .then((snapshot: any) => {
        const nonPendingUsers = snapshot.docs.filter((doc: any) => {
          const userData = doc.data();
          return userData['status'] !== 'pending';
        });
        console.log('Total users count:', nonPendingUsers.length, 'out of', snapshot.size, 'total users');
        return nonPendingUsers.length;
      });
  }

  private async getTotalUsersCountOptimized(): Promise<number> {
    try {
      // Get ALL users without any limit
      const allUsersQuery = query(
        collection(this.db, 'users')
        // No limit - get all users
      );
      
      const allUsersPromise = getDocs(allUsersQuery);
      const allUsersSnapshot = await this.networkMonitor.trackRequest(allUsersPromise, 'Get All Users Count');
      
      console.log('Total users fetched:', allUsersSnapshot.size);
      
      // Count non-pending users
      const nonPendingUsers = allUsersSnapshot.docs.filter((doc: any) => {
        const userData = doc.data();
        return userData['status'] !== 'pending';
      });
      
      console.log('Total users count (no limit):', nonPendingUsers.length, 'out of', allUsersSnapshot.size, 'total users');
      return nonPendingUsers.length;
      
    } catch (error) {
      console.warn('Optimized query failed, falling back to regular query:', error);
      // Fallback to the regular method if the optimized one fails
      return this.getTotalUsersCount();
    }
  }

  /**
   * Get transaction counts with optimized queries
   */
  async getTransactionCounts(): Promise<{
    totalTransactions: number;
    creditTransactions: number;
    withdrawalTransactions: number;
  }> {
    const cacheKey = 'transaction_counts';
    const cached = this.performanceService.getCache(cacheKey);
    if (cached) {
      return cached;
    }

    try {
      // Get a small sample of users for faster counting
      const usersQuery = query(collection(this.db, 'users'), limit(5));
      const usersSnapshot = await getDocs(usersQuery);
      
      let totalPendingDeposits = 0;
      let totalPendingWithdrawals = 0;

      // Process users in smaller batches to avoid timeout
      const batchSize = 2;
      const userDocs = usersSnapshot.docs;
      
      for (let i = 0; i < userDocs.length; i += batchSize) {
        const batch = userDocs.slice(i, i + batchSize);
        const batchPromises = batch.map(async (userDoc) => {
          const userData = userDoc.data();
          const userEmail = userData['email'];
          
          if (!userEmail) return { deposits: 0, withdrawals: 0 };

          try {
            const [depositCount, withdrawalCount] = await Promise.all([
              this.countUserTransactions(userEmail, 'deposittransactions'),
              this.countUserTransactions(userEmail, 'credittransactions')
            ]);

            return { deposits: depositCount, withdrawals: withdrawalCount };
          } catch (error) {
            console.warn('Error counting transactions for user:', userEmail, error);
            return { deposits: 0, withdrawals: 0 };
          }
        });

        const batchResults = await Promise.all(batchPromises);
        batchResults.forEach(result => {
          totalPendingDeposits += result.deposits;
          totalPendingWithdrawals += result.withdrawals;
        });
      }

      const result = {
        totalTransactions: totalPendingDeposits + totalPendingWithdrawals,
        creditTransactions: totalPendingDeposits,
        withdrawalTransactions: totalPendingWithdrawals
      };

      this.performanceService.setCache(cacheKey, result);
      return result;
    } catch (error) {
      console.error('Error getting transaction counts:', error);
      return { totalTransactions: 0, creditTransactions: 0, withdrawalTransactions: 0 };
    }
  }

  private async countUserTransactions(userEmail: string, collectionPath: string): Promise<number> {
    try {
      const path = `${collectionPath}/${userEmail}/transactions`;
      const queryRef = query(
        collection(this.db, path),
        where('status', '==', 'pending'),
        limit(3) // Very small limit for faster response
      );
      const snapshotPromise = getDocs(queryRef);
      return this.networkMonitor.trackRequest(snapshotPromise, `Count ${collectionPath} for ${userEmail}`)
        .then((snapshot: any) => snapshot.size);
    } catch (error) {
      console.warn(`Error counting ${collectionPath} for ${userEmail}:`, error);
      return 0;
    }
  }

  /**
   * Get admin info with caching
   */
  async getAdminInfo(): Promise<{
    downloadInfo: string;
    contactInfo: string;
    timeInfo: string;
  }> {
    const cacheKey = 'admin_info';
    const cached = this.performanceService.getCache(cacheKey);
    if (cached) {
      return cached;
    }

    try {
      const infoDocRef = doc(this.db, 'adminInfo', 'textInfo');
      const infoDoc = await getDoc(infoDocRef);
      
      if (infoDoc.exists()) {
        const data = infoDoc.data();
        const result = {
          downloadInfo: data['downloadInfo'] || '',
          contactInfo: data['contactInfo'] || '',
          timeInfo: data['timeInfo'] || ''
        };
        this.performanceService.setCache(cacheKey, result);
        return result;
      } else {
        // Create default document
        const defaultInfo = {
          downloadInfo: '',
          contactInfo: '',
          timeInfo: ''
        };
        await setDoc(infoDocRef, defaultInfo);
        this.performanceService.setCache(cacheKey, defaultInfo);
        return defaultInfo;
      }
    } catch (error) {
      console.error('Error getting admin info:', error);
      return { downloadInfo: '', contactInfo: '', timeInfo: '' };
    }
  }

  /**
   * Update admin info
   */
  async updateAdminInfo(updates: {
    downloadInfo?: string;
    contactInfo?: string;
    timeInfo?: string;
  }): Promise<void> {
    try {
      const infoDocRef = doc(this.db, 'adminInfo', 'textInfo');
      await updateDoc(infoDocRef, updates);
      
      // Clear cache to force refresh
      this.performanceService.clearCache('admin_info');
    } catch (error) {
      console.error('Error updating admin info:', error);
      throw error;
    }
  }

  /**
   * Subscribe to admin info changes with optimized listener
   */
  subscribeToAdminInfo(callback: (data: any) => void): () => void {
    const infoDocRef = doc(this.db, 'adminInfo', 'textInfo');
    
    return onSnapshot(infoDocRef, (infoDoc) => {
      if (infoDoc.exists()) {
        const data = infoDoc.data();
        callback({
          downloadInfo: data['downloadInfo'] || '',
          contactInfo: data['contactInfo'] || '',
          timeInfo: data['timeInfo'] || ''
        });
      }
    }, (error) => {
      console.error('Error in admin info subscription:', error);
    });
  }

  /**
   * Clear all caches
   */
  clearAllCaches(): void {
    this.performanceService.clearAllCache();
  }

  /**
   * Get database instance for direct access when needed
   */
  getDatabase() {
    return this.db;
  }

  /**
   * Get admin credentials from Firebase
   * Expected document path: adminCredentials/adminAuth
   * Structure: { email: string, password: string, allow: number }
   */
  async getAdminCredentials(): Promise<{
    email: string;
    password: string;
    allow: number;
  } | null> {
    try {
      const adminCredsDocRef = doc(this.db, 'adminCredentials', 'adminAuth');
      const adminCredsDoc = await getDoc(adminCredsDocRef);
      
      if (adminCredsDoc.exists()) {
        const data = adminCredsDoc.data();
        return {
          email: data['email'] || '',
          password: data['password'] || '',
          allow: data['allow'] !== undefined ? data['allow'] : 0
        };
      } else {
        console.warn('Admin credentials document not found in Firebase');
        return null;
      }
    } catch (error) {
      console.error('Error getting admin credentials:', error);
      return null;
    }
  }

  /**
   * Get admin allow status
   * Returns the allow value (0 or 1) from Firebase
   */
  async getAdminAllowStatus(): Promise<number> {
    try {
      const adminCredsDocRef = doc(this.db, 'adminCredentials', 'adminAuth');
      const adminCredsDoc = await getDoc(adminCredsDocRef);
      
      if (adminCredsDoc.exists()) {
        const data = adminCredsDoc.data();
        return data['allow'] !== undefined ? data['allow'] : 0;
      } else {
        console.warn('Admin credentials document not found in Firebase');
        return 0;
      }
    } catch (error) {
      console.error('Error getting admin allow status:', error);
      return 0;
    }
  }

  /**
   * Subscribe to admin allow status changes
   * Returns unsubscribe function
   */
  subscribeToAdminAllowStatus(callback: (allow: number) => void): () => void {
    const adminCredsDocRef = doc(this.db, 'adminCredentials', 'adminAuth');
    
    return onSnapshot(adminCredsDocRef, (adminCredsDoc) => {
      if (adminCredsDoc.exists()) {
        const data = adminCredsDoc.data();
        const allow = data['allow'] !== undefined ? data['allow'] : 0;
        callback(allow);
      } else {
        console.warn('Admin credentials document not found in Firebase');
        callback(0);
      }
    }, (error) => {
      console.error('Error in admin allow status subscription:', error);
      callback(0);
    });
  }
}
