import { NgModule } from '@angular/core';
import { PreloadAllModules, RouterModule, Routes } from '@angular/router';
import { adminGuard } from './admin.guard';
import { TransactionsComponent } from './admin/transactions/transactions.component';
import { PendingUsersComponent } from './admin/pending-users/pending-users.component';
import { TotalUsersComponent } from './admin/total-users/total-users.component';
import { TransactionStatusComponent } from './admin/transaction-status/transaction-status.component';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'splash',
    pathMatch: 'full'
  },
  {
    path: 'network-error',
    loadComponent: () => import('./network-error/network-error.page').then(m => m.NetworkErrorPage)
  },
  {
    path: 'splash',
    loadComponent: () => import('./splash/splash.page').then(m => m.SplashPage)
  },
  {
    path: 'login',
    loadComponent: () => import('./login/login.page').then(m => m.LoginPage)
  },
  {
    path: 'signup',
    loadComponent: () => import('./signup/signup.page').then(m => m.SignupPage)
  },
  {
    path: 'forgot-password',
    loadComponent: () => import('./forgot-password/forgot-password.page').then(m => m.ForgotPasswordPage)
  },
  {
    path: 'tabs',
    loadChildren: () => import('./tabs/tabs.module').then(m => m.TabsPageModule)
  },
  {
    path: 'profile',
    loadComponent: () => import('./profile/profile.page').then(m => m.ProfilePage)
  },
  {
    path: 'about-us',
    loadComponent: () => import('./about-us/about-us.page').then(m => m.AboutUsPage)
  },
  {
    path: 'betting-history',
    loadComponent: () => import('./betting-history/betting-history.page').then(m => m.BettingHistoryPage)
  },
  {
    path: 'active-bets',
    loadComponent: () => import('./active-bets/active-bets.page').then(m => m.ActiveBetsPage)
  },
  {
    path: 'betting-limits',
    loadComponent: () => import('./betting-limits/betting-limits.page').then(m => m.BettingLimitsPage)
  },
  {
    path: 'responsible-gaming',
    loadComponent: () => import('./responsible-gaming/responsible-gaming.page').then(m => m.ResponsibleGamingPage)
  },
  {
    path: 'payment-options',
    loadComponent: () => import('./payment-options/payment-options.page').then(m => m.PaymentOptionsPage)
  },
  {
    path: 'admin',
    loadComponent: () => import('./admin/admin.page').then(m => m.AdminPage),
    canActivate: [adminGuard]
  },
  {
    path: 'admin/transactions',
    component: TransactionsComponent,
    canActivate: [adminGuard]
  },
  {
    path: 'admin/transaction-status',
    component: TransactionStatusComponent,
    canActivate: [adminGuard]
  },
  {
    path: 'admin/pending-users',
    component: PendingUsersComponent,
    canActivate: [adminGuard]
  },
  {
    path: 'admin/total-users',
    component: TotalUsersComponent,
    canActivate: [adminGuard]
  },
  {
    path: 'admin/user-history',
    loadComponent: () => import('./admin/user-history/user-history.page').then(m => m.UserHistoryPage),
    canActivate: [adminGuard]
  },
  {
    path: 'admin/user-details/:id',
    loadComponent: () => import('./admin/user-details/user-details.page').then(m => m.UserDetailsPage),
    canActivate: [adminGuard]
  },
  {
    path: 'admin/website-settings',
    loadComponent: () => import('./admin/website-settings/website-settings.page').then(m => m.WebsiteSettingsPage),
    canActivate: [adminGuard]
  },
  {
    path: 'admin/whatsapp-settings',
    loadComponent: () => import('./admin/whatsapp-settings/whatsapp-settings.page').then(m => m.WhatsAppSettingsPage),
    canActivate: [adminGuard]
  },
  {
    path: 'admin/cards',
    loadComponent: () => import('./admin/cards/cards.page').then(m => m.CardsPage),
    canActivate: [adminGuard]
  },
  {
    path: 'admin/card-info/:id',
    loadComponent: () => import('./admin/card-info/card-info.page').then(m => m.CardInfoPage),
    canActivate: [adminGuard]
  },
  {
    path: 'admin/add-payment',
    loadComponent: () => import('./admin/add-payment/add-payment.page').then( m => m.AddPaymentPage),
    canActivate: [adminGuard]
  },
  {
    path: 'admin/admin-profile',
    loadComponent: () => import('./admin/admin-profile/admin-profile.page').then(m => m.AdminProfilePage),
    canActivate: [adminGuard]
  },
  {
    path: 'admin/summary-report',
    loadComponent: () => import('./admin/summary-report/summary-report.page').then( m => m.SummaryReportPage),
    canActivate: [adminGuard]
  },
  {
    path: '**',
    redirectTo: 'login'
  },
];

@NgModule({
  imports: [
    RouterModule.forRoot(routes, { preloadingStrategy: PreloadAllModules })
  ],
  exports: [RouterModule]
})
export class AppRoutingModule { }
