import { Component, Input } from '@angular/core';
import { IonicModule, ModalController } from '@ionic/angular';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-image-viewer',
  template: `
    <ion-content [fullscreen]="true" class="image-viewer-content">
      <!-- Header -->
      <div class="header-section">
        <div class="header-content">
          <ion-button fill="clear" class="back-btn" (click)="dismiss()">
            <ion-icon name="close-outline"></ion-icon>
          </ion-button>
          <h1 class="page-title">Image Viewer</h1>
          <ion-button fill="clear" class="action-btn" (click)="downloadImage()">
            <ion-icon name="download-outline"></ion-icon>
          </ion-button>
        </div>
      </div>

      <!-- Main Content -->
      <div class="main-content">
        <div class="image-card">
          <div class="image-container">
            <img [src]="imageUrl" alt="View image" class="view-image">
          </div>
          <div class="image-info">
            <ion-item>
              <ion-label position="stacked">Image Name</ion-label>
              <ion-input [value]="imageName" readonly></ion-input>
            </ion-item>
            <ion-item>
              <ion-label position="stacked">Upload Date</ion-label>
              <ion-input [value]="uploadDate" readonly></ion-input>
            </ion-item>
          </div>
        </div>
      </div>
    </ion-content>
  `,
  styles: [`
    .image-viewer-content {
      --background: #f5f5f5;
    }

    .header-section {
      background: linear-gradient(135deg, #22c55e 0%, #16a34a 100%);
      padding: 1rem;
      border-radius: 0 0 20px 20px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
      position: relative;
      overflow: hidden;

      &::before {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: linear-gradient(45deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0) 100%);
        z-index: 1;
      }

      .header-content {
        position: relative;
        z-index: 2;
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 0.5rem;

        .back-btn, .action-btn {
          --color: white;
          font-size: 1.5rem;
        }

        .page-title {
          color: white;
          margin: 0;
          font-size: 1.5rem;
          font-weight: 600;
        }
      }
    }

    .main-content {
      padding: 1rem;

      .image-card {
        background: white;
        border-radius: 24px;
        padding: 24px;
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05);
        border: 1px solid rgba(0, 0, 0, 0.05);

        .image-container {
          width: 100%;
          height: 300px;
          border-radius: 12px;
          overflow: hidden;
          margin-bottom: 24px;
          background: #f8f8f8;
          display: flex;
          align-items: center;
          justify-content: center;

          .view-image {
            max-width: 100%;
            max-height: 100%;
            object-fit: contain;
          }
        }

        .image-info {
          ion-item {
            --background: transparent;
            --border-color: #f0f0f0;
            --padding-start: 0;
            --inner-padding-end: 0;
            margin-bottom: 16px;

            &:last-child {
              margin-bottom: 0;
            }

            ion-label {
              color: #666;
              font-size: 0.9rem;
              margin-bottom: 0.25rem;
            }

            ion-input {
              --padding-start: 0;
              --padding-end: 0;
              --padding-top: 0.5rem;
              --padding-bottom: 0.5rem;
              --color: #333;
              font-size: 1rem;
              border: 1px solid #f0f0f0;
              border-radius: 12px;
              padding: 12px;
              margin-top: 8px;
            }
          }
        }
      }
    }
  `],
  standalone: true,
  imports: [IonicModule, CommonModule]
})
export class ImageViewerComponent {
  @Input() imageUrl: string = '';
  @Input() imageName: string = '';
  @Input() uploadDate: string = '';

  constructor(private modalCtrl: ModalController) {}

  dismiss() {
    this.modalCtrl.dismiss();
  }

  async downloadImage() {
    try {
      // Implement download functionality here
      // You can use Capacitor's File API or other methods
      console.log('Downloading image:', this.imageUrl);
    } catch (error) {
      console.error('Error downloading image:', error);
    }
  }
} 