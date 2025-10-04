import { Component, Input } from '@angular/core';
import { IonicModule, ModalController } from '@ionic/angular';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-edit-info-modal',
  template: `
    <ion-content [fullscreen]="true" class="edit-modal-content">
      <!-- Background Pattern -->
      <div class="background-pattern"></div>
      
      <!-- Header -->
      <div class="header-section">
        <div class="header-content">
          <ion-button fill="clear" class="back-btn" (click)="dismiss()">
            <ion-icon name="close-outline"></ion-icon>
          </ion-button>
          <h1 class="page-title">Edit</h1>
          <ion-button fill="clear" class="save-btn" (click)="save()">
            <ion-icon name="checkmark-outline"></ion-icon>
          </ion-button>
        </div>
      </div>

      <!-- Main Content -->
      <div class="main-content">
        <div class="edit-card">
          <div class="card-header">
            <div class="card-icon">
              <ion-icon name="information-circle-outline"></ion-icon>
            </div>
            <h2 class="card-title">Update {{ getTypeLabel() }}</h2>
            <p class="card-subtitle">Modify the information that will be displayed to users</p>
          </div>
          
          <div class="form-section">
            <ion-item class="form-item">
              <ion-label position="stacked">Information Text</ion-label>
              <ion-textarea
                [(ngModel)]="infoText"
                rows="6"
                placeholder="Enter the information text here..."
                class="custom-textarea">
              </ion-textarea>
            </ion-item>
            
            
          </div>
        </div>
      </div>
    </ion-content>
  `,
  styles: [`
    .edit-modal-content {
      --background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      height: 100vh;
      position: relative;
      overflow: hidden;
    }

    .background-pattern {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: 
        radial-gradient(circle at 20% 80%, rgba(255, 255, 255, 0.1) 0%, transparent 50%),
        radial-gradient(circle at 80% 20%, rgba(255, 255, 255, 0.1) 0%, transparent 50%),
        radial-gradient(circle at 40% 40%, rgba(255, 255, 255, 0.05) 0%, transparent 50%);
      z-index: 1;
    }

    .header-section {
      background: linear-gradient(135deg, rgba(255, 255, 255, 0.1), rgba(255, 255, 255, 0.05));
      backdrop-filter: blur(15px);
      border: 1px solid rgba(255, 255, 255, 0.2);
      padding: 60px 24px 32px;
      border-radius: 0 0 40px 40px;
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
      position: relative;
      overflow: hidden;
      z-index: 2;

      &::before {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: url("data:image/svg+xml,%3Csvg width='100' height='100' viewBox='0 0 100 100' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M11 18c3.866 0 7-3.134 7-7s-3.134-7-7-7-7 3.134-7 7 3.134 7 7 7zm48 25c3.866 0 7-3.134 7-7s-3.134-7-7-7-7 3.134-7 7 3.134 7 7 7zm-43-7c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zm63 31c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zM34 90c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zm56-76c1.657 0 3-1.343 3-3s-1.343-3-3-3-3 1.343-3 3 1.343 3 3 3zM12 86c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm28-65c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm23-11c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm-6 60c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm29 22c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zM32 63c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm57-13c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm-9-21c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2zM60 91c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2zM35 41c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2zM12 60c1.105 0 2-.895 2-2s-.895-2-2-2-2 .895-2 2 .895 2 2 2z' fill='%23ffffff' fill-opacity='0.1' fill-rule='evenodd'/%3E%3C/svg%3E");
        opacity: 0.5;
      }

      .header-content {
        position: relative;
        z-index: 2;
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 0.5rem;

        .back-btn, .save-btn {
          --color: white;
          --background: rgba(255, 255, 255, 0.2);
          --border-radius: 18px;
          width: 52px;
          height: 52px;
          backdrop-filter: blur(10px);
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          margin: 0;
          padding: 0;

          ion-icon {
            font-size: 24px;
            color: white;
          }

          &:hover {
            transform: scale(1.05);
            --background: rgba(255, 255, 255, 0.25);
          }
        }

        .page-title {
          color: white;
          margin: 0;
          font-size: 1.6rem;
          font-weight: 700;
          text-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
          letter-spacing: -0.5px;
        }
      }
    }

    .main-content {
      padding: 1rem;
      position: relative;
      z-index: 2;

      .edit-card {
        background: white;
        border-radius: 24px;
        padding: 24px;
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05);
        border: 1px solid rgba(0, 0, 0, 0.05);
        position: relative;
        overflow: hidden;

        &::before {
          content: '';
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 4px;
          background: linear-gradient(90deg, #22c55e, #16a34a);
        }

        .card-header {
          text-align: center;
          margin-bottom: 32px;
          padding-bottom: 24px;
          border-bottom: 1px solid #f0f0f0;

          .card-icon {
            width: 64px;
            height: 64px;
            background: linear-gradient(135deg, #22c55e, #16a34a);
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            margin: 0 auto 16px;
            box-shadow: 0 4px 16px rgba(34, 197, 94, 0.3);

            ion-icon {
              font-size: 32px;
              color: white;
            }
          }

          .card-title {
            font-size: 1.5rem;
            font-weight: 700;
            color: #1e293b;
            margin: 0 0 8px 0;
          }

          .card-subtitle {
            font-size: 0.95rem;
            color: #64748b;
            margin: 0;
            line-height: 1.5;
          }
        }

        .form-section {
          .form-item {
            --background: transparent;
            --border-color: #e2e8f0;
            --padding-start: 0;
            --inner-padding-end: 0;
            margin-bottom: 24px;

            ion-label {
              color: #374151;
              font-size: 0.95rem;
              font-weight: 600;
              margin-bottom: 8px;
            }

            .custom-textarea {
              --padding-start: 16px;
              --padding-end: 16px;
              --padding-top: 16px;
              --padding-bottom: 16px;
              --color: #1e293b;
              font-size: 1rem;
              border: 2px solid #e2e8f0;
              border-radius: 16px;
              background: #f8fafc;
              transition: all 0.3s ease;

              &:focus-within {
                border-color: #22c55e;
                background: white;
                box-shadow: 0 0 0 3px rgba(34, 197, 94, 0.1);
              }
            }
          }

          .form-actions {
            display: flex;
            gap: 16px;
            margin-top: 32px;
            padding-top: 24px;
            border-top: 1px solid #f0f0f0;

            .cancel-btn {
              --color: #64748b;
              --border-color: #cbd5e1;
              --border-radius: 12px;
              --padding-start: 24px;
              --padding-end: 24px;
              --padding-top: 16px;
              --padding-bottom: 16px;
              font-weight: 600;
              flex: 1;
              transition: all 0.3s ease;

              &:hover {
                --color: #475569;
                --border-color: #94a3b8;
              }
            }

            .save-action-btn {
              --background: linear-gradient(135deg, #22c55e, #16a34a);
              --color: white;
              --border-radius: 12px;
              --padding-start: 24px;
              --padding-end: 24px;
              --padding-top: 16px;
              --padding-bottom: 16px;
              font-weight: 600;
              flex: 2;
              transition: all 0.3s ease;
              box-shadow: 0 4px 16px rgba(34, 197, 94, 0.3);

              &:hover {
                transform: translateY(-2px);
                box-shadow: 0 6px 20px rgba(34, 197, 94, 0.4);
              }

              &:disabled {
                --background: #cbd5e1;
                transform: none;
                box-shadow: none;
                cursor: not-allowed;
              }

              ion-icon {
                font-size: 20px;
                margin-right: 8px;
              }
            }
          }
        }
      }
    }

    /* Responsive adjustments */
    @media (max-width: 480px) {
      .main-content {
        padding: 0.5rem;
      }

      .edit-card {
        padding: 20px;
        border-radius: 20px;
      }

      .form-actions {
        flex-direction: column;
        gap: 12px;

        .cancel-btn, .save-action-btn {
          flex: 1;
        }
      }
    }
  `],
  standalone: true,
  imports: [IonicModule, CommonModule, FormsModule]
})
export class EditInfoModalComponent {
  @Input() infoText: string = '';
  @Input() type: string = '';

  constructor(private modalCtrl: ModalController) {}

  dismiss() {
    this.modalCtrl.dismiss();
  }

  save() {
    this.modalCtrl.dismiss({
      text: this.infoText,
      type: this.type
    });
  }

  getTypeLabel(): string {
    switch (this.type) {
      case 'time':
        return 'Support Information';
      case 'download':
        return 'Support Information';
      case 'contact':
        return 'Support Information';
      default:
        return 'Information';
    }
  }
} 