import { Component } from "@angular/core"
import { CommonModule } from "@angular/common"
import { FormsModule } from "@angular/forms"
import { IonicModule } from "@ionic/angular"
import { Router } from '@angular/router';
import { initializeApp } from 'firebase/app';
import { getAuth, createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { getFirestore, doc, setDoc } from 'firebase/firestore';
import { FirebaseModule } from '../firebase.module';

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
  selector: 'app-signup',
  templateUrl: './signup.page.html',
  styleUrls: ['./signup.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule, FirebaseModule]
})

export class SignupPage {
  signupData = {
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    agreeToTerms: false
  }

  showPassword = false
  showConfirmPassword = false
  isLoading = false
  passwordsMatch = true
  errorMessage = ""

  constructor(
    private router: Router
  ) {}

  async onSignup() {
    if (!this.signupData.firstName || !this.signupData.lastName || !this.signupData.email || 
        !this.signupData.phone || !this.signupData.password || !this.signupData.confirmPassword) {
      this.errorMessage = "Please fill in all required fields";
      return;
    }

    if (this.signupData.password !== this.signupData.confirmPassword) {
      this.passwordsMatch = false;
      this.errorMessage = "Passwords do not match";
      return;
    }

    if (this.signupData.password.length < 6) {
      this.errorMessage = "Password must be at least 6 characters long";
      return;
    }

    this.isLoading = true;
    this.errorMessage = "";

    try {
      // Create user with email and password
      const result = await createUserWithEmailAndPassword(
        auth,
        this.signupData.email,
        this.signupData.password
      );

      if (result.user) {
        // Update user profile with first and last name
        await updateProfile(result.user, {
          displayName: `${this.signupData.firstName} ${this.signupData.lastName}`
        });

        // Store additional user data in Firestore
        const userData = {
          uid: result.user.uid,
          firstName: this.signupData.firstName,
          lastName: this.signupData.lastName,
          email: this.signupData.email,
          phone: this.signupData.phone,
          status: 'pending',
          transaction:[],
          amount:0,
          BetProName: '',  // Default empty BetPro name
          BetProPassword: '',  // Default empty BetPro password
          Password: this.signupData.password,  // Store the user's password
          BetProStatus: 'true',  // Default BetPro status
          createdAt: new Date(),
          updatedAt: new Date()
        };

        // Add user data to 'users' collection in Firestore using email as document ID
        await setDoc(doc(db, 'users', this.signupData.email), userData);

        // Store user data in localStorage
        localStorage.setItem('userData', JSON.stringify(userData));

        this.isLoading = false;
        // Navigate to tabs page after successful signup
        this.router.navigate(["/tabs"]);
      }
    } catch (error: any) {
      this.isLoading = false;
      console.error('Signup error:', error);
      
      // Handle specific Firebase error codes
      switch (error.code) {
        case 'auth/email-already-in-use':
          this.errorMessage = "An account with this email already exists";
          break;
        case 'auth/invalid-email':
          this.errorMessage = "Invalid email format";
          break;
        case 'auth/operation-not-allowed':
          this.errorMessage = "Email/password accounts are not enabled";
          break;
        case 'auth/weak-password':
          this.errorMessage = "Password is too weak";
          break;
        default:
          this.errorMessage = "Signup failed. Please try again";
      }
    }
  }

  checkPasswordsMatch() {
    this.passwordsMatch = this.signupData.password === this.signupData.confirmPassword;
    if (!this.passwordsMatch) {
      this.errorMessage = "Passwords do not match";
    } else {
      this.errorMessage = "";
    }
  }

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }

  toggleConfirmPasswordVisibility() {
    this.showConfirmPassword = !this.showConfirmPassword;
  }

  goToLogin() {
    this.router.navigate(["/login"]);
  }

  viewTerms() {
    // Implement terms and conditions view logic
    console.log("View terms and conditions");
  }
}

export default SignupPage 