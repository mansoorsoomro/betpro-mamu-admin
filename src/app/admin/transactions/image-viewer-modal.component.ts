import { Component, Input } from '@angular/core';
import { IonicModule, ModalController } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { NgxImageZoomModule } from 'ngx-image-zoom';

@Component({
  selector: 'app-image-viewer-modal',
  template: `
    <ion-header> 
      <ion-toolbar>
        <ion-title>Image Viewer</ion-title>
        <ion-buttons slot="end">
          <ion-button (click)="dismiss()">
            <ion-icon name="close"></ion-icon>
          </ion-button>
        </ion-buttons>
      </ion-toolbar>
    </ion-header>
    <ion-content>
      <div class="image-viewer-container">
        <lib-ngx-image-zoom
          [thumbImage]="imageUrl"
          [fullImage]="imageUrl"
          [magnification]="1"
          [enableScrollZoom]="true"
          [enableLens]="false"
          class="full-size-zoom"
        ></lib-ngx-image-zoom>
      </div>
    </ion-content>
  `,
  styles: [`
    ion-content {
      --background: #000;
      height: 100vh;
      width: 100vw;
    }
    .image-viewer-container {
      display: flex;
      justify-content: center;
      align-items: center;
      width: 100%;
      height: 100%;
      background-color: #000;
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
    }
    .full-size-zoom {
      width: 100%;
      height: 100%;
      ::ng-deep {
        .ngxImageZoomContainer {
          width: 100% !important;
          height: 100% !important;
        }
        img {
          object-fit: contain;
          width: 100% !important;
          height: 100% !important;
          max-width: none !important;
          max-height: none !important;
        }
      }
    }
  `],
  standalone: true,
  imports: [IonicModule, CommonModule, NgxImageZoomModule]
})
export class ImageViewerModalComponent {
  @Input() imageUrl!: string;

  constructor(private modalController: ModalController) {}

  dismiss() {
    this.modalController.dismiss();
  }
} 