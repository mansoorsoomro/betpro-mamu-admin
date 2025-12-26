import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { TransactionStatusComponent } from './transaction-status/transaction-status.component';
import { PerformanceDashboardComponent } from './performance-dashboard/performance-dashboard.component';

const routes: Routes = [
  {
    path: 'transaction-status',
    component: TransactionStatusComponent
  },
  {
    path: 'performance-dashboard',
    component: PerformanceDashboardComponent
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AdminRoutingModule { } 