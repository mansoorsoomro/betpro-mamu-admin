import { Component, CUSTOM_ELEMENTS_SCHEMA, OnInit } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { RouterModule, Router } from '@angular/router';
// import { NetworkService } from './services/network.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
  standalone: true,
  imports: [IonicModule, RouterModule, CommonModule],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class AppComponent implements OnInit {

  constructor(
    // private networkService: NetworkService,
    private router: Router
  ) {}

  ngOnInit() {
    console.log('App starting...');
    
    // Temporarily disable complex initialization
    // this.checkLoginState();
    
    // Simple redirect to tabs for testing
    this.router.navigate(['/splash']);
  }

  // private checkLoginState() {
  //   const isLogin = localStorage.getItem('isLogin');
  //   const role = localStorage.getItem('role');
    
  //   if (isLogin === 'true') {
  //     if (role === 'admin') {
  //       // Admin is logged in, redirect to admin page
  //       this.router.navigate(['/admin']);
  //     } else if (role === 'user') {
  //       // Normal user is logged in, redirect to tabs
  //       this.router.navigate(['/tabs']);
  //     }
  //   }
  // }
}
