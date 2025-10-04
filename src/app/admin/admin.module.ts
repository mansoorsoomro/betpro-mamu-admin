import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { IonicModule } from '@ionic/angular';

import { TransactionStatusComponent } from './transaction-status/transaction-status.component';
import { AdminRoutingModule } from './admin-routing.module';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    AdminRoutingModule
  ],
  declarations: [
    TransactionStatusComponent
  ],
  exports: [
    TransactionStatusComponent
  ]
})
export class AdminPageModule {}
