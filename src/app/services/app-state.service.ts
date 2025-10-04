import { Injectable } from '@angular/core';
import { Storage } from '@ionic/storage-angular';

@Injectable({
  providedIn: 'root'
})
export class AppStateService {
  private _storage: Storage | null = null;

  constructor(private storage: Storage) {
    this.init();
  }

  async init() {
    const storage = await this.storage.create();
    this._storage = storage;
  }

  async isFirstLaunch(): Promise<boolean> {
    const hasLaunched = await this._storage?.get('hasLaunched');
    return !hasLaunched;
  }

  async setFirstLaunchComplete() {
    await this._storage?.set('hasLaunched', true);
  }

  async isLoggedIn(): Promise<boolean> {
    const token = await this._storage?.get('auth_token');
    return !!token;
  }

  async getUserType(): Promise<'admin' | 'user' | null> {
    return await this._storage?.get('user_type');
  }

  async setUserAuth(token: string, userType: 'admin' | 'user') {
    await this._storage?.set('auth_token', token);
    await this._storage?.set('user_type', userType);
  }

  async clearUserAuth() {
    await this._storage?.remove('auth_token');
    await this._storage?.remove('user_type');
  }
} 