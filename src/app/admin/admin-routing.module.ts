import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { TransactionStatusComponent } from './transaction-status/transaction-status.component';

const routes: Routes = [
  {
    path: 'transaction-status',
    component: TransactionStatusComponent
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AdminRoutingModule { } 