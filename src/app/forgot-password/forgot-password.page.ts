import { Component } from "@angular/core"
import { CommonModule } from "@angular/common"
import { FormsModule } from "@angular/forms"
import { IonicModule } from "@ionic/angular"
import { Router } from '@angular/router';

@Component({
  selector: 'app-forgot-password',
  templateUrl: './forgot-password.page.html',
  styleUrls: ['./forgot-password.page.scss'],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule]
})

export class ForgotPasswordPage {
  email = ""
  isLoading = false
  isEmailSent = false

  constructor(private router: Router) {}

  async onSubmit() {
    if (!this.email) {
      // Show validation error
      return
    }

    this.isLoading = true

    // Simulate password reset process
    setTimeout(() => {
      this.isLoading = false
      this.isEmailSent = true
    }, 2000)
  }

  goToLogin() {
    this.router.navigate(['/login']);
  }
} 