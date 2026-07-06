import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDividerModule } from '@angular/material/divider';
import { MatChipsModule } from '@angular/material/chips';
import { MatTabsModule } from '@angular/material/tabs';
import { MatSnackBar } from '@angular/material/snack-bar';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../../../environments/environment';

interface OrderItem {
  product_name: string;
  quantity: number;
  price: number;
  image: string;
  size?: string;
  color?: string;
  variant_name?: string;
}

interface OrderDetailsData {
  order: {
    id: string;
    reference?: string;
    customer_name: string;
    customer_email?: string;
    customer_phone?: string;
    items: OrderItem[];
    status: string;
    payment_status: string;
    payment_method: string;
    subtotal: number;
    shipping_cost: number;
    tax?: number;
    discount?: number;
    total: number;
    delivery_address: any;
    created_at: string;
    confirmed_at?: string | null;
    delivered_at?: string | null;
    notes?: string;
  };
}

@Component({
  selector: 'app-order-details-dialog',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatDividerModule,
    MatChipsModule,
    MatTabsModule
  ],
  template: `
    <div class="order-details-dialog">
      <h2 mat-dialog-title>
        <mat-icon>receipt_long</mat-icon>
        Détails de la commande #{{ data.order.id }}
      </h2>

      <mat-dialog-content>
        <mat-tab-group>
          <!-- Onglet Informations générales -->
          <mat-tab label="Informations">
            <div class="tab-content">
              <!-- Statuts -->
              <div class="status-section">
                <div class="status-item">
                  <label>Statut commande :</label>
                  <mat-chip [class]="'status-' + data.order.status">
                    {{ getStatusLabel(data.order.status) }}
                  </mat-chip>
                </div>
                <div class="status-item">
                  <label>Paiement :</label>
                  <mat-chip [class]="'payment-' + data.order.payment_status">
                    {{ getPaymentLabel(data.order.payment_status) }}
                  </mat-chip>
                  @if (data.order.payment_status === 'pending' && data.order.payment_method === 'cash_on_delivery' && data.order.confirmed_at) {
                    <button mat-raised-button color="primary" (click)="markAsPaid()" class="mark-paid-btn">
                      <mat-icon>check_circle</mat-icon>
                      Marquer comme payé
                    </button>
                  }
                </div>
              </div>

              <mat-divider></mat-divider>

              <!-- Client -->
              <div class="info-section">
                <h4><mat-icon>person</mat-icon> Informations Client</h4>
                <div class="info-grid">
                  <div class="info-item">
                    <label>Nom :</label>
                    <span>{{ data.order.customer_name }}</span>
                  </div>
                  @if (data.order.customer_email) {
                    <div class="info-item">
                      <label>Email :</label>
                      <span>{{ data.order.customer_email }}</span>
                    </div>
                  }
                  @if (data.order.customer_phone) {
                    <div class="info-item">
                      <label>Téléphone :</label>
                      <span>{{ data.order.customer_phone }}</span>
                    </div>
                  }
                </div>
              </div>

              <mat-divider></mat-divider>

              <!-- Paiement -->
              <div class="info-section">
                <h4><mat-icon>payment</mat-icon> Informations Paiement</h4>
                <div class="info-grid">
                  <div class="info-item">
                    <label>Méthode :</label>
                    <span>{{ data.order.payment_method || 'Non spécifié' }}</span>
                  </div>
                  <div class="info-item">
                    <label>Date :</label>
                    <span>{{ data.order.created_at | date:'dd/MM/yyyy HH:mm' }}</span>
                  </div>
                </div>
              </div>

              @if (data.order.confirmed_at) {
                <mat-divider></mat-divider>
                <div class="info-section">
                  <h4><mat-icon>verified</mat-icon> Confirmation de livraison</h4>
                  <div class="confirmation-box">
                    <mat-icon class="check-icon">check_circle</mat-icon>
                    <div class="confirmation-text">
                      <p class="confirmation-title">✅ Livraison confirmée par le client</p>
                      <p class="confirmation-date">Le {{ data.order.confirmed_at | date:'dd/MM/yyyy à HH:mm' }}</p>
                    </div>
                  </div>
                </div>
              }

              @if (data.order.notes) {
                <mat-divider></mat-divider>
                <div class="info-section">
                  <h4><mat-icon>note</mat-icon> Notes</h4>
                  <p class="notes">{{ data.order.notes }}</p>
                </div>
              }
            </div>
          </mat-tab>

          <!-- Onglet Produits -->
          <mat-tab label="Produits ({{ data.order.items?.length || 0 }})">
            <div class="tab-content">
              <div class="products-list">
                @for (item of data.order.items; track item.product_name) {
                  <div class="product-item">
                    <div class="product-image">
                      @if (item.image) {
                        <img [src]="item.image" [alt]="item.product_name">
                      } @else {
                        <mat-icon>image</mat-icon>
                      }
                    </div>
                    <div class="product-info">
                      <h5>{{ item.product_name }}</h5>
                      @if (item.variant_name) {
                        <p class="variant">{{ item.variant_name }}</p>
                      }
                      @if (item.size || item.color) {
                        <p class="attributes">
                          @if (item.size) {
                            <span>Taille: {{ item.size }}</span>
                          }
                          @if (item.color) {
                            <span>Couleur: {{ item.color }}</span>
                          }
                        </p>
                      }
                    </div>
                    <div class="product-quantity">
                      <span class="qty">x{{ item.quantity }}</span>
                    </div>
                    <div class="product-price">
                      <span class="price">{{ item.price.toLocaleString('fr-FR') }} FCFA</span>
                      <span class="total">{{ (item.price * item.quantity).toLocaleString('fr-FR') }} FCFA</span>
                    </div>
                  </div>
                  <mat-divider></mat-divider>
                }
              </div>

              <!-- Totaux -->
              <div class="order-totals">
                <div class="total-row">
                  <span>Sous-total :</span>
                  <span>{{ data.order.subtotal.toLocaleString('fr-FR') }} FCFA</span>
                </div>
                <div class="total-row">
                  <span>Frais de livraison :</span>
                  <span>{{ data.order.shipping_cost.toLocaleString('fr-FR') }} FCFA</span>
                </div>
                @if (data.order.tax) {
                  <div class="total-row">
                    <span>Taxes :</span>
                    <span>{{ data.order.tax.toLocaleString('fr-FR') }} FCFA</span>
                  </div>
                }
                @if (data.order.discount) {
                  <div class="total-row discount">
                    <span>Réduction :</span>
                    <span>-{{ data.order.discount.toLocaleString('fr-FR') }} FCFA</span>
                  </div>
                }
                <mat-divider></mat-divider>
                <div class="total-row final">
                  <span>TOTAL :</span>
                  <span>{{ data.order.total.toLocaleString('fr-FR') }} FCFA</span>
                </div>
              </div>
            </div>
          </mat-tab>

          <!-- Onglet Livraison -->
          <mat-tab label="Livraison">
            <div class="tab-content">
              <div class="info-section">
                <h4><mat-icon>local_shipping</mat-icon> Adresse de Livraison</h4>
                
                @if (data.order.delivery_address) {
                  <div class="address-block">
                    <p><strong>{{ data.order.delivery_address.first_name }} {{ data.order.delivery_address.last_name }}</strong></p>
                    <p>{{ data.order.delivery_address.address_line_1 }}</p>
                    @if (data.order.delivery_address.address_line_2) {
                      <p>{{ data.order.delivery_address.address_line_2 }}</p>
                    }
                    <p>{{ data.order.delivery_address.city }}, {{ data.order.delivery_address.postal_code }}</p>
                    <p>{{ data.order.delivery_address.country }}</p>
                    <p class="phone"><mat-icon>phone</mat-icon> {{ data.order.delivery_address.phone }}</p>
                    
                    @if (data.order.delivery_address.latitude && data.order.delivery_address.longitude) {
                      <mat-divider style="margin: 16px 0;"></mat-divider>
                      <div class="location-info">
                        <h5><mat-icon>my_location</mat-icon> Localisation GPS</h5>
                        <p class="coordinates">
                          {{ data.order.delivery_address.latitude }}, {{ data.order.delivery_address.longitude }}
                        </p>
                        <a 
                          [href]="'https://www.google.com/maps?q=' + data.order.delivery_address.latitude + ',' + data.order.delivery_address.longitude" 
                          target="_blank" 
                          mat-raised-button 
                          color="accent"
                          class="map-btn">
                          <mat-icon>map</mat-icon>
                          Ouvrir dans Google Maps
                        </a>
                      </div>
                    }
                  </div>
                } @else {
                  <p class="no-data">Aucune adresse de livraison</p>
                }
              </div>
            </div>
          </mat-tab>
        </mat-tab-group>
      </mat-dialog-content>

      <mat-dialog-actions align="end">
        <button mat-button (click)="close()">Fermer</button>
        <button mat-raised-button color="accent" (click)="print()">
          <mat-icon>print</mat-icon>
          Imprimer
        </button>
        <button mat-raised-button color="primary" (click)="contactCustomer()">
          <mat-icon>email</mat-icon>
          Contacter le client
        </button>
      </mat-dialog-actions>
    </div>
  `,
  styles: [`
    .order-details-dialog {
      min-width: 600px;
      max-width: 900px;
    }

    h2[mat-dialog-title] {
      display: flex;
      align-items: center;
      gap: 12px;
      color: #333;
      margin: 0 0 16px 0;
      font-size: 1.5rem;
    }

    mat-dialog-content {
      padding: 0;
      max-height: 70vh;
      overflow: visible;
    }

    .tab-content {
      padding: 24px;
      min-height: 400px;
    }

    /* Statuts */
    .status-section {
      display: flex;
      gap: 24px;
      margin-bottom: 20px;
    }

    .status-item {
      display: flex;
      flex-direction: column;
      gap: 8px;
      position: relative;

      label {
        font-size: 0.9rem;
        color: #666;
        font-weight: 500;
      }

      mat-chip {
        font-weight: 500;
      }

      .mark-paid-btn {
        margin-top: 12px;
        font-weight: 600;
        box-shadow: 0 2px 8px rgba(102, 126, 234, 0.3);
        
        mat-icon {
          margin-right: 8px;
        }

        &:hover {
          box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
        }
      }

      .status-pending { background: #fff3cd; color: #856404; }
      .status-confirmed { background: #d1ecf1; color: #0c5460; }
      .status-preparing { background: #cce5ff; color: #004085; }
      .status-shipped { background: #d4edda; color: #155724; }
      .status-delivered { background: #d4edda; color: #155724; }
      .status-cancelled { background: #f8d7da; color: #721c24; }
      
      .payment-pending { background: #fff3cd; color: #856404; }
      .payment-paid { background: #d4edda; color: #155724; }
      .payment-refunded { background: #f8d7da; color: #721c24; }
    }

    /* Sections */
    .info-section {
      margin: 20px 0;

      h4, h5 {
        display: flex;
        align-items: center;
        gap: 8px;
        font-size: 1.1rem;
        font-weight: 600;
        color: #333;
        margin: 0 0 16px 0;

        mat-icon {
          color: #667eea;
        }
      }

      h5 {
        font-size: 1rem;
        margin-bottom: 12px;
      }
    }

    .confirmation-box {
      background: linear-gradient(135deg, #d4edda 0%, #c3e6cb 100%);
      border: 2px solid #28a745;
      border-radius: 12px;
      padding: 20px;
      display: flex;
      align-items: center;
      gap: 16px;
      box-shadow: 0 4px 12px rgba(40, 167, 69, 0.2);

      .check-icon {
        font-size: 48px;
        width: 48px;
        height: 48px;
        color: #28a745;
      }

      .confirmation-text {
        flex: 1;

        .confirmation-title {
          margin: 0 0 4px 0;
          font-size: 1.1rem;
          font-weight: 600;
          color: #155724;
        }

        .confirmation-date {
          margin: 0;
          font-size: 0.95rem;
          color: #155724;
          opacity: 0.9;
        }
      }
    }

    .info-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 16px;
    }

    .info-item {
      display: flex;
      flex-direction: column;
      gap: 4px;

      label {
        font-size: 0.85rem;
        color: #666;
        font-weight: 500;
      }

      span {
        font-size: 0.95rem;
        color: #333;
      }
    }

    .notes {
      background: #f8f9fa;
      padding: 12px;
      border-radius: 8px;
      border-left: 4px solid #667eea;
      margin: 0;
      line-height: 1.6;
    }

    /* Produits */
    .products-list {
      display: flex;
      flex-direction: column;
      gap: 0;
    }

    .product-item {
      display: grid;
      grid-template-columns: 80px 1fr auto auto;
      gap: 16px;
      align-items: center;
      padding: 16px 0;
    }

    .product-image {
      width: 80px;
      height: 80px;
      border-radius: 8px;
      overflow: hidden;
      background: #f5f5f5;
      display: flex;
      align-items: center;
      justify-content: center;

      img {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }

      mat-icon {
        font-size: 40px;
        width: 40px;
        height: 40px;
        color: #ccc;
      }
    }

    .product-info {
      h5 {
        margin: 0 0 4px 0;
        font-size: 1rem;
        color: #333;
      }

      .variant {
        margin: 0;
        font-size: 0.85rem;
        color: #666;
      }

      .attributes {
        margin: 4px 0 0 0;
        font-size: 0.85rem;
        color: #888;
        display: flex;
        gap: 12px;
      }
    }

    .product-quantity {
      .qty {
        background: #f0f0f0;
        padding: 4px 12px;
        border-radius: 4px;
        font-weight: 500;
        color: #555;
      }
    }

    .product-price {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 4px;

      .price {
        font-size: 0.9rem;
        color: #666;
      }

      .total {
        font-size: 1.1rem;
        font-weight: 600;
        color: #333;
      }
    }

    /* Totaux */
    .order-totals {
      background: #f8f9fa;
      padding: 20px;
      border-radius: 8px;
      margin-top: 16px;
    }

    .total-row {
      display: flex;
      justify-content: space-between;
      padding: 8px 0;
      font-size: 0.95rem;

      &.discount {
        color: #28a745;
      }

      &.final {
        font-size: 1.2rem;
        font-weight: 700;
        color: #333;
        padding-top: 16px;
      }
    }

    /* Adresse */
    .address-block {
      background: #f9f9f9;
      padding: 16px;
      border-radius: 8px;
      line-height: 1.8;

      p {
        margin: 4px 0;
        color: #333;

        &.phone {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-top: 12px;
          font-weight: 500;

          mat-icon {
            font-size: 18px;
            width: 18px;
            height: 18px;
            color: #667eea;
          }
        }
      }

      strong {
        font-size: 1.05rem;
      }
    }

    .location-info {
      h5 {
        font-size: 0.95rem;
        margin-bottom: 8px;
      }

      .coordinates {
        font-size: 0.9rem;
        color: #666;
        margin: 8px 0 12px 0;
      }

      .map-btn {
        width: 100%;
        background: linear-gradient(135deg, #4285f4 0%, #34a853 100%);
        color: white;

        mat-icon {
          margin-right: 8px;
        }
      }
    }

    .no-data {
      color: #999;
      font-style: italic;
      text-align: center;
      padding: 32px;
    }

    mat-divider {
      margin: 16px 0;
    }

    mat-dialog-actions {
      padding: 16px 24px;
      gap: 12px;
      border-top: 1px solid #e0e0e0;

      button mat-icon {
        margin-right: 8px;
      }
    }

    @media (max-width: 768px) {
      .order-details-dialog {
        min-width: 100%;
      }

      .product-item {
        grid-template-columns: 60px 1fr;
        gap: 12px;

        .product-quantity,
        .product-price {
          grid-column: 2;
        }
      }
    }
  `]
})
export class OrderDetailsDialogComponent {
  constructor(
    public dialogRef: MatDialogRef<OrderDetailsDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: OrderDetailsData,
    private http: HttpClient,
    private snackBar: MatSnackBar
  ) {}

  close(): void {
    this.dialogRef.close();
  }

  markAsPaid(): void {
    const url = `${environment.apiUrl}/vendor/cash-payments/${this.data.order.id}/mark-paid`;
    this.http.put(url, {}).subscribe({
      next: () => {
        this.data.order.payment_status = 'paid';
        this.snackBar.open('✅ Paiement marqué comme payé', 'OK', { duration: 3000 });
      },
      error: (err) => {
        console.error('Erreur lors du marquage comme payé:', err);
        this.snackBar.open('❌ Erreur lors du marquage', 'OK', { duration: 3000 });
      }
    });
  }

  print(): void {
    this.dialogRef.close({ action: 'print' });
  }

  contactCustomer(): void {
    this.dialogRef.close({ action: 'contact' });
  }

  getStatusLabel(status: string): string {
    const labels: { [key: string]: string } = {
      'pending': 'En attente',
      'confirmed': 'Confirmée',
      'preparing': 'En préparation',
      'shipped': 'Expédiée',
      'delivered': 'Livrée',
      'cancelled': 'Annulée',
      'refunded': 'Remboursée'
    };
    return labels[status] || status;
  }

  getPaymentLabel(status: string): string {
    const labels: { [key: string]: string } = {
      'pending': 'En attente',
      'paid': 'Payé',
      'refunded': 'Remboursé'
    };
    return labels[status] || status;
  }
}
