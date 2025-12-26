import { Component, OnInit, OnDestroy } from "@angular/core"
import { CommonModule } from "@angular/common"
import { FormsModule } from "@angular/forms"
import { IonicModule, Platform, AlertController } from "@ionic/angular"
import { Router } from '@angular/router';
import { initializeApp } from 'firebase/app';
import { getAuth, signInWithEmailAndPassword } from 'firebase/auth';
import { getFirestore, doc, getDoc } from 'firebase/firestore';
import { FirebaseModule } from '../firebase.module';
import { Subscription } from 'rxjs';
import { OptimizedFirebaseService } from '../services/optimized-firebase.service';
import { Toast } from '@capacitor/toast';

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
const auth = getAuth(app);
const db = getFirestore(app);

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: true,
  imports: [
    IonicModule, 
    CommonModule, 
    FormsModule,
    FirebaseModule
  ]
})

export class LoginPage implements OnInit, OnDestroy {
  loginData = {
    email: "",
    password: "",
  }

  showPassword = false
  isLoading = false
  errorMessage = ""
  rememberMe = false
  private resizeListener: any;
  private backButtonSubscription: Subscription | undefined;

  constructor(
    private router: Router,
    private platform: Platform,
    private alertController: AlertController,
    private optimizedFirebaseService: OptimizedFirebaseService
  ) {}

  ngOnInit() {
    // Handle keyboard events for better scrolling
    this.setupKeyboardHandling();
  }

  ngOnDestroy() {
    // Clean up resize listener
    if (this.resizeListener) {
      window.removeEventListener('resize', this.resizeListener);
    }
    // Clean up back button subscription
    if (this.backButtonSubscription) {
      this.backButtonSubscription.unsubscribe();
    }
  }

  private setupKeyboardHandling() {
    // Listen for window resize events (which occur when keyboard appears/disappears)
    this.resizeListener = () => {
      const viewportHeight = window.innerHeight;
      const isKeyboardVisible = viewportHeight < window.outerHeight * 0.8;
      this.adjustForKeyboard(isKeyboardVisible);
    };
    
    window.addEventListener('resize', this.resizeListener);
    
    // Initial check
    this.resizeListener();
  }

  private adjustForKeyboard(isKeyboardVisible: boolean) {
    // Add/remove CSS class for keyboard adjustments
    const content = document.querySelector('.login-content') as HTMLElement;
    if (content) {
      if (isKeyboardVisible) {
        content.classList.add('keyboard-visible');
      } else {
        content.classList.remove('keyboard-visible');
      }
    }
  }

  /**
   * Sets up the hardware back button handler for mobile devices
   * This prevents users from going back to the login page after successful authentication
   * Instead, it shows an exit confirmation dialog
   */
  private setupBackButtonHandler() {
    // Subscribe to hardware back button events with high priority (10)
    this.backButtonSubscription = this.platform.backButton.subscribeWithPriority(10, () => {
      // Do nothing on back press (prevent exit or navigation)
      return;
    });
  }

  /**
   * Shows a confirmation dialog asking the user if they want to exit the app
   * Uses Ionic's AlertController for better UX and native feel
   */
  // Removed exit confirmation alert per requirement

  /**
   * Exits the app using cross-platform methods
   * Handles both Cordova/Capacitor mobile apps and web browsers
   */
  private exitApp() {
    // Cross-platform app exit
    if (this.platform.is('cordova') || this.platform.is('capacitor')) {
      // For mobile apps
      (window as any).navigator?.app?.exitApp?.();
    } else {
      // For web apps, close the window
      window.close();
    }
  }

  /**
   * Lifecycle hook that runs when the view is about to enter
   * Checks authentication status and redirects if user is already logged in
   */
  ionViewWillEnter() {
    // Check if user is already logged in and redirect if necessary
    const isLoggedIn = localStorage.getItem('isLogin') === 'true';
    if (isLoggedIn) {
      const role = localStorage.getItem('role');
      if (role === 'admin') {
        this.router.navigate(['/admin'], { replaceUrl: true });
      } else {
        this.router.navigate(['/tabs'], { replaceUrl: true });
      }
    }
  }

  /**
   * Lifecycle hook that runs when the view has entered
   * Double-checks authentication status to prevent unauthorized access
   */
  ionViewDidEnter() {
    // Double-check authentication status when view enters
    const isLoggedIn = localStorage.getItem('isLogin') === 'true';
    if (isLoggedIn) {
      // If somehow we're on login page while authenticated, redirect
      const role = localStorage.getItem('role');
      if (role === 'admin') {
        this.router.navigate(['/admin'], { replaceUrl: true });
      } else {
        this.router.navigate(['/tabs'], { replaceUrl: true });
      }
    }
  }

  /**
   * Clears all authentication-related data from localStorage
   * Useful for logout functionality
   */
  private clearAuthState() {
    localStorage.removeItem('isLogin');
    localStorage.removeItem('role');
    localStorage.removeItem('userData');
  }

  /**
   * Checks if the user should be redirected away from the login page
   * @returns true if user is authenticated and should be redirected
   */
  private shouldRedirect(): boolean {
    const isLoggedIn = localStorage.getItem('isLogin') === 'true';
    return isLoggedIn;
  }

  async onLogin() {
    if (!this.loginData.email || !this.loginData.password) {
      this.errorMessage = "Please fill in all fields";
      return;
    }

    this.isLoading = true;
    this.errorMessage = "";

    try {
      // Get admin credentials from Firebase
      const adminCredentials = await this.optimizedFirebaseService.getAdminCredentials();
      
      if (adminCredentials) {
        // Check if credentials match and allow status is 1
        if (this.loginData.email === adminCredentials.email && 
            this.loginData.password === adminCredentials.password) {
          
          // Check if admin is allowed (allow === 1)
          if (adminCredentials.allow === 1) {
            localStorage.setItem('isLogin', 'true');
            localStorage.setItem('role', 'admin');
            localStorage.setItem('userData', JSON.stringify({
              email: this.loginData.email,
              role: 'admin',
              firstName: 'Admin',
              lastName: 'User'
            }));

            this.isLoading = false;
            this.router.navigate(['/admin'], { replaceUrl: true });
            return;
          } else {
            // Admin credentials are correct but not allowed
            this.isLoading = false;
            this.errorMessage = "Admin access is currently disabled. Please contact support.";
            await Toast.show({
              text: 'Admin access is disabled',
              duration: 'short',
              position: 'bottom'
            });
            return;
          }
        }
      } else {
        // Fallback to hardcoded credentials if Firebase document doesn't exist
        console.warn('Admin credentials not found in Firebase, using fallback');
        if (this.loginData.email === 'admin@gmail.com' && this.loginData.password === 'Myadminbatpro@2025!') {
          localStorage.setItem('isLogin', 'true');
          localStorage.setItem('role', 'admin');
          localStorage.setItem('userData', JSON.stringify({
            email: this.loginData.email,
            role: 'admin',
            firstName: 'Admin',
            lastName: 'User'
          }));

          this.isLoading = false;
          this.router.navigate(['/admin'], { replaceUrl: true });
          return;
        }
      }
    } catch (error) {
      console.error('Error checking admin credentials:', error);
      // Fallback to hardcoded credentials on error
      if (this.loginData.email === 'admin@gmail.com' && this.loginData.password === 'Myadminbatpro@2025!') {
        localStorage.setItem('isLogin', 'true');
        localStorage.setItem('role', 'admin');
        localStorage.setItem('userData', JSON.stringify({
          email: this.loginData.email,
          role: 'admin',
          firstName: 'Admin',
          lastName: 'User'
        }));

        this.isLoading = false;
        this.router.navigate(['/admin'], { replaceUrl: true });
        return;
      }
    }

    try {
     
      // const result = await signInWithEmailAndPassword(
      //   auth,
      //   this.loginData.email,
      //   this.loginData.password
      // );
      
      // if (result.user) {
      //   const userDoc = await getDoc(doc(db, 'users', this.loginData.email));
      //   if (userDoc.exists()) {
      //     const userData = userDoc.data();
      //     console.log('User data from Firestore:', userData);
      //     localStorage.setItem('userData', JSON.stringify(userData));
      //     localStorage.setItem('isLogin', 'true');
      //     localStorage.setItem('role', 'user');
      //   }
        
      //   this.isLoading = false;
      //   this.router.navigate(["/tabs"], { replaceUrl: true });
      // }
    } catch (error: any) {
      this.isLoading = false;
      console.error('Login error:', error);
      
      // Handle specific Firebase error codes
      switch (error.code) {
        case 'auth/user-not-found':
          this.errorMessage = "No account found with this email. Please sign up first.";
          break;
        case 'auth/wrong-password':
          this.errorMessage = "Incorrect password. Please try again.";
          break;
        case 'auth/invalid-email':
          this.errorMessage = "Invalid email format. Please enter a valid email.";
          break;
        case 'auth/configuration-not-found':
          this.errorMessage = "Authentication service not properly configured. Please contact support.";
          break;
        case 'auth/too-many-requests':
          this.errorMessage = "Too many failed login attempts. Please try again later.";
          break;
        default:
          this.errorMessage = "Login failed. Please check your credentials and try again.";
      }
    }
  }

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword
  }

  goToSignup() {
    this.router.navigate(['/signup']);
  }

  forgotPassword() {
    this.router.navigate(['/forgot-password']);
  }

  // Method to get the icon name based on the email input
  getEmailIcon(): string {
    if (this.loginData.email.length === 0) {
      return 'person';
    } else if (this.loginData.email.includes('@')) {
      return 'mail';
    } else if (/^\d+$/.test(this.loginData.email)) {
      return 'call';
    } else {
      return 'person';
    }
  }
}

export default LoginPage
