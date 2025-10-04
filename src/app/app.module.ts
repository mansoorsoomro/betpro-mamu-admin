import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { RouteReuseStrategy } from '@angular/router';
import { IonicModule, IonicRouteStrategy } from '@ionic/angular';
import { AppComponent } from './app.component';
import { AppRoutingModule } from './app-routing.module';
import { NgxImageZoomModule } from 'ngx-image-zoom';
import { FirebaseModule } from './firebase.module';
import { ReactiveFormsModule } from '@angular/forms';
import { TransactionService } from './services/transaction.service';
import { ToastService } from './services/toast.service';
import { ImageViewerService } from './services/image-viewer.service';
import { InAppBrowser } from '@ionic-native/in-app-browser/ngx';

@NgModule({
  declarations: [AppComponent],
  imports: [
    BrowserModule, 
    IonicModule.forRoot({ 
      innerHTMLTemplatesEnabled: true,
      scrollAssist: true
    }), 
    AppRoutingModule, 
    NgxImageZoomModule,
    FirebaseModule,
    ReactiveFormsModule
  ],
  providers: [
    { provide: RouteReuseStrategy, useClass: IonicRouteStrategy },
    TransactionService,
    ToastService,
    ImageViewerService,
    InAppBrowser
  ],
  bootstrap: [AppComponent],
})
export class AppModule {}
