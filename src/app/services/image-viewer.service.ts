import { Injectable } from '@angular/core';
import { ModalController } from '@ionic/angular';
import { ImageViewerModalComponent } from '../admin/transactions/image-viewer-modal.component';

@Injectable({
  providedIn: 'root'
})
export class ImageViewerService {
  constructor(private modalController: ModalController) {}

  async openImageViewer(imageUrl: string) {
    const modal = await this.modalController.create({
      component: ImageViewerModalComponent,
      componentProps: {
        imageUrl: imageUrl
      }
    });
    return await modal.present();
  }
} 