import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDividerModule } from '@angular/material/divider';

export interface CustomerDetailsData {
  customer: {
    name: string;
    email: string;
    phone: string;
    avatar?: string;
  };
  shippingAddress: {
    address_line_1: string;
    city: string;
    state: string;
    postal_code: string;
    country: string;
    location_url?: string;
    latitude?: number;
    longitude?: number;
  };
  orderCount?: number;
  totalSpent?: number;
}

@Component({
  selector: 'app-customer-details-dialog',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatDividerModule
  ],
  template: `
    <div class="customer-details-dialog">
      <h2 mat-dialog-title>
        <mat-icon>person</mat-icon>
        Détails du Client
      </h2>

      <mat-dialog-content>
        <div class="customer-info">
          <!-- Avatar et nom -->
          <div class="customer-header">
            <div class="customer-avatar">
              @if (data.customer.avatar) {
                <img [src]="data.customer.avatar" [alt]="data.customer.name">
              } @else {
                <mat-icon>account_circle</mat-icon>
              }
            </div>
            <div class="customer-name">
              <h3>{{ data.customer.name }}</h3>
              @if (data.orderCount) {
                <p class="customer-stats">
                  {{ data.orderCount }} commande(s) • 
                  {{ data.totalSpent || 0 | number:'1.0-0' }} FCFA
                </p>
              }
            </div>
          </div>

          <mat-divider></mat-divider>

          <!-- Informations de contact -->
          <div class="info-section">
            <h4><mat-icon>email</mat-icon> Contact</h4>
            <div class="info-item">
              <label>Email :</label>
              <span>{{ data.customer.email || 'Non renseigné' }}</span>
            </div>
            <div class="info-item">
              <label>Téléphone :</label>
              <span>{{ data.customer.phone || 'Non renseigné' }}</span>
            </div>
          </div>

          <mat-divider></mat-divider>

          <!-- Adresse de livraison -->
          <div class="info-section">
            <h4><mat-icon>location_on</mat-icon> Adresse de Livraison</h4>
            <div class="address-block">
              <p>{{ data.shippingAddress.address_line_1 || 'Non renseignée' }}</p>
              @if (data.shippingAddress.city || data.shippingAddress.postal_code) {
                <p>
                  {{ data.shippingAddress.postal_code }} {{ data.shippingAddress.city }}
                </p>
              }
              @if (data.shippingAddress.state) {
                <p>{{ data.shippingAddress.state }}</p>
              }
              <p>{{ data.shippingAddress.country || 'Togo' }}</p>
              
              @if (data.shippingAddress.latitude && data.shippingAddress.longitude) {
                <div class="location-info">
                  <mat-divider style="margin: 12px 0;"></mat-divider>
                  <p class="location-coords">
                    <mat-icon>my_location</mat-icon>
                    Coordonnées GPS : {{ data.shippingAddress.latitude }}, {{ data.shippingAddress.longitude }}
                  </p>
                  <a 
                    [href]="'https://www.google.com/maps?q=' + data.shippingAddress.latitude + ',' + data.shippingAddress.longitude" 
                    target="_blank" 
                    mat-raised-button 
                    color="accent"
                    class="map-btn">
                    <mat-icon>map</mat-icon>
                    Voir sur Google Maps
                  </a>
                </div>
              }
            </div>
          </div>
        </div>
      </mat-dialog-content>

      <mat-dialog-actions align="end">
        <button mat-button (click)="close()">Fermer</button>
        <button mat-raised-button color="primary" (click)="contactCustomer()">
          <mat-icon>email</mat-icon>
          Contacter
        </button>
      </mat-dialog-actions>
    </div>
  `,
  styles: [`
    .customer-details-dialog {
      min-width: 400px;
    }

    h2[mat-dialog-title] {
      display: flex;
      align-items: center;
      gap: 8px;
      color: #333;
      margin: 0 0 16px 0;
    }

    mat-dialog-content {
      padding: 0 24px;
      max-height: 70vh;
      overflow-y: auto;
    }

    .customer-header {
      display: flex;
      align-items: center;
      gap: 16px;
      margin-bottom: 20px;
    }

    .customer-avatar {
      width: 64px;
      height: 64px;
      border-radius: 50%;
      overflow: hidden;
      background: #f5f5f5;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .customer-avatar img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .customer-avatar mat-icon {
      font-size: 64px;
      width: 64px;
      height: 64px;
      color: #9e9e9e;
    }

    .customer-name h3 {
      margin: 0;
      font-size: 18px;
      font-weight: 500;
      color: #333;
    }

    .customer-stats {
      margin: 4px 0 0 0;
      font-size: 13px;
      color: #666;
    }

    .info-section {
      margin: 20px 0;
    }

    .info-section h4 {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 14px;
      font-weight: 500;
      color: #555;
      margin: 0 0 12px 0;
    }

    .info-section h4 mat-icon {
      font-size: 20px;
      width: 20px;
      height: 20px;
    }

    .info-item {
      display: flex;
      justify-content: space-between;
      padding: 8px 0;
      font-size: 14px;
    }

    .info-item label {
      font-weight: 500;
      color: #666;
    }

    .info-item span {
      color: #333;
    }

    .address-block {
      background: #f9f9f9;
      padding: 12px;
      border-radius: 4px;
      font-size: 14px;
      line-height: 1.6;
    }

    .address-block p {
      margin: 4px 0;
      color: #333;
    }

    .location-info {
      margin-top: 8px;
    }

    .location-coords {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 13px;
      color: #555;
      margin: 8px 0;
    }

    .location-coords mat-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
      color: #4caf50;
    }

    .map-btn {
      width: 100%;
      margin-top: 8px;
      background: linear-gradient(135deg, #4285f4 0%, #34a853 100%);
      color: white;
    }

    .map-btn mat-icon {
      margin-right: 8px;
    }

    mat-divider {
      margin: 16px 0;
    }

    mat-dialog-actions {
      padding: 16px 24px;
      gap: 8px;
    }

    mat-dialog-actions button mat-icon {
      margin-right: 8px;
    }
  `]
})
export class CustomerDetailsDialogComponent {
  constructor(
    public dialogRef: MatDialogRef<CustomerDetailsDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: CustomerDetailsData
  ) {}

  close(): void {
    this.dialogRef.close();
  }

  contactCustomer(): void {
    this.dialogRef.close({ action: 'contact', customer: this.data.customer });
  }
}
