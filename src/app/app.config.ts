import { ApplicationConfig, importProvidersFrom } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app-routing.module';
import { IonicModule, IonicRouteStrategy } from '@ionic/angular';
import { RouteReuseStrategy } from '@angular/router';
// import { initializeApp } from 'firebase/app';
import { IonicStorageModule } from '@ionic/storage-angular';

// Temporarily disable Firebase to test
// const firebaseConfig = {
//   apiKey: "AIzaSyAjCPVBgKKnPmeHwRmfhv4Eyyc8KRenHBk",
//   authDomain: "betpro2-c5be0.firebaseapp.com",
//   projectId: "betpro2-c5be0",
//   storageBucket: "betpro2-c5be0.firebasestorage.app",
//   messagingSenderId: "540912114924",
//   appId: "1:540912114924:web:b37e1a52bc288d7fad99c9",
//   measurementId: "G-W2Z5RM7GCK"
// };

// Initialize Firebase
// initializeApp(firebaseConfig);

export const appConfig: ApplicationConfig = {
  providers: [
    { provide: RouteReuseStrategy, useClass: IonicRouteStrategy },
    importProvidersFrom(
      IonicModule.forRoot({ innerHTMLTemplatesEnabled: true }),
      IonicStorageModule.forRoot()
    ),
    provideRouter(routes)
  ]
}; 