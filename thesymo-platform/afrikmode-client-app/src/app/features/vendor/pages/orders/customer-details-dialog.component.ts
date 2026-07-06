import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatDividerModule } from '@angular/material/divider';
import { MatChipsModule } from '@angular/material/chips';

interface DialogData {
  order: any;
}

@Component({
  selector: 'app-customer-details-dialog',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatCardModule,
    MatDividerModule,
    MatChipsModule
  ],
  template: `
    <div class="customer-details-dialog">
      <div class="dialog-header">
        <h2 mat-dialog-title>
          <mat-icon>person</mat-icon>
          Informations Client
        </h2>
        <button mat-icon-button (click)="onClose()">
          <mat-icon>close</mat-icon>
        </button>
      </div>

      <mat-dialog-content>
        <!-- Informations du client -->
        <mat-card class="info-section">
          <mat-card-header>
            <mat-icon mat-card-avatar>account_circle</mat-icon>
            <mat-card-title>Coordonnées</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <div class="info-row">
              <mat-icon>person</mat-icon>
              <div class="info-content">
                <span class="label">Nom complet</span>
                <span class="value">{{ data.order.customer.name || 'Non spécifié' }}</span>
              </div>
            </div>
            <div class="info-row">
              <mat-icon>email</mat-icon>
              <div class="info-content">
                <span class="label">Email</span>
                <span class="value">{{ data.order.customer.email || 'Non spécifié' }}</span>
              </div>
            </div>
            <div class="info-row">
              <mat-icon>phone</mat-icon>
              <div class="info-content">
                <span class="label">Téléphone</span>
                <span class="value">{{ data.order.customer.phone || 'Non spécifié' }}</span>
              </div>
            </div>
          </mat-card-content>
        </mat-card>

        <mat-divider></mat-divider>

        <!-- Adresse de livraison -->
        <mat-card class="info-section">
          <mat-card-header>
            <mat-icon mat-card-avatar>location_on</mat-icon>
            <mat-card-title>Adresse de livraison</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <div class="address-block">
              @if (data.order.shipping_address?.address_line_1) {
                <p>{{ data.order.shipping_address.address_line_1 }}</p>
                <p>
                  {{ data.order.shipping_address.city }}
                  @if (data.order.shipping_address.postal_code) {
                    {{ data.order.shipping_address.postal_code }}
                  }
                </p>
                @if (data.order.shipping_address.state) {
                  <p>{{ data.order.shipping_address.state }}</p>
                }
                <p>{{ data.order.shipping_address.country || 'Togo' }}</p>
              } @else {
                <p class="no-data">Aucune adresse de livraison</p>
              }
            </div>
          </mat-card-content>
        </mat-card>

        <mat-divider></mat-divider>

        <!-- Informations de la commande -->
        <mat-card class="info-section">
          <mat-card-header>
            <mat-icon mat-card-avatar>shopping_bag</mat-icon>
            <mat-card-title>Commande</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <div class="info-row">
              <mat-icon>tag</mat-icon>
              <div class="info-content">
                <span class="label">Référence</span>
                <span class="value">{{ data.order.reference }}</span>
              </div>
            </div>
            <div class="info-row">
              <mat-icon>payment</mat-icon>
              <div class="info-content">
                <span class="label">Méthode de paiement</span>
                <span class="value">{{ data.order.payment_method || 'Non spécifiée' }}</span>
              </div>
            </div>
            <div class="info-row">
              <mat-icon>calendar_today</mat-icon>
              <div class="info-content">
                <span class="label">Date de commande</span>
                <span class="value">{{ data.order.created_at | date:'dd/MM/yyyy HH:mm' }}</span>
              </div>
            </div>
            @if (data.order.tracking_number) {
              <div class="info-row">
                <mat-icon>local_shipping</mat-icon>
                <div class="info-content">
                  <span class="label">Numéro de suivi</span>
                  <span class="value">{{ data.order.tracking_number }}</span>
                </div>
              </div>
            }
            @if (data.order.notes) {
              <div class="info-row">
                <mat-icon>note</mat-icon>
                <div class="info-content">
                  <span class="label">Notes</span>
                  <span class="value">{{ data.order.notes }}</span>
                </div>
              </div>
            }
          </mat-card-content>
        </mat-card>
      </mat-dialog-content>

      <mat-dialog-actions align="end">
        <button mat-button (click)="onClose()">Fermer</button>
        <button mat-raised-button color="primary" (click)="onContact()">
          <mat-icon>email</mat-icon>
          Contacter
        </button>
      </mat-dialog-actions>
    </div>
  `,
  styles: [`
    .customer-details-dialog {
      min-width: 500px;
      max-width: 700px;
    }

    .dialog-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 16px 24px;
      border-bottom: 1px solid #e0e0e0;

      h2 {
        display: flex;
        align-items: center;
        gap: 12px;
        margin: 0;
        font-size: 20px;
        font-weight: 500;
      }
    }

    mat-dialog-content {
      padding: 0;
      margin: 0;
      max-height: 70vh;
      overflow-y: auto;
    }

    .info-section {
      margin: 16px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);

      mat-card-header {
        background: #f5f5f5;
        padding: 12px 16px;
        margin-bottom: 16px;

        mat-icon[mat-card-avatar] {
          width: 40px;
          height: 40px;
          font-size: 24px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #2196f3;
          color: white;
          border-radius: 50%;
        }

        mat-card-title {
          margin: 0;
          font-size: 16px;
          font-weight: 500;
        }
      }

      mat-card-content {
        padding: 0 16px 16px;
      }
    }

    .info-row {
      display: flex;
      align-items: flex-start;
      gap: 12px;
      padding: 12px 0;
      border-bottom: 1px solid #f0f0f0;

      &:last-child {
        border-bottom: none;
      }

      mat-icon {
        color: #757575;
        font-size: 20px;
        width: 20px;
        height: 20px;
        margin-top: 2px;
      }

      .info-content {
        flex: 1;
        display: flex;
        flex-direction: column;
        gap: 4px;

        .label {
          font-size: 12px;
          color: #757575;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .value {
          font-size: 14px;
          color: #212121;
          font-weight: 500;
        }
      }
    }

    .address-block {
      padding: 8px 0;

      p {
        margin: 4px 0;
        line-height: 1.6;
        color: #424242;
      }

      .no-data {
        color: #9e9e9e;
        font-style: italic;
      }
    }

    mat-dialog-actions {
      padding: 16px 24px;
      border-top: 1px solid #e0e0e0;
      gap: 12px;

      button {
        mat-icon {
          margin-right: 8px;
        }
      }
    }

    mat-divider {
      margin: 16px 0;
    }
  `]
})
export class CustomerDetailsDialogComponent {
  constructor(
    public dialogRef: MatDialogRef<CustomerDetailsDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData
  ) {}

  onClose(): void {
    this.dialogRef.close();
  }

  onContact(): void {
    this.dialogRef.close({ action: 'contact', order: this.data.order });
  }
}
