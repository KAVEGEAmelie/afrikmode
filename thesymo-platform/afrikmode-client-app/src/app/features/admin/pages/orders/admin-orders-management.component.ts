import { Component, OnInit } from '@angular/core';
import { CommonModule, NgIf, NgFor } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatSortModule } from '@angular/material/sort';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { MatMenuModule } from '@angular/material/menu';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatDialogModule } from '@angular/material/dialog';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatDividerModule } from '@angular/material/divider';
import { MatTabsModule } from '@angular/material/tabs';
import { MatBadgeModule } from '@angular/material/badge';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { AdminOrdersService } from '../../core/services/admin-orders.service';
import { ToastService } from '../../../../core/services/toast.service';
import { PrintService } from '../../../../core/services/print.service';

export interface Order {
  id: string;
  orderNumber: string;
  customer: {
    id: string;
    name: string;
    email: string;
    phone: string;
  };
  items: OrderItem[];
  status: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'returned';
  paymentStatus: 'pending' | 'paid' | 'failed' | 'refunded' | 'partially_refunded';
  paymentMethod: 'mobile_money' | 'cash_on_delivery' | 'bank_transfer' | 'card';
  subtotal: number;
  shipping: number;
  tax: number;
  discount: number;
  total: number;
  currency: string;
  shippingAddress: Address;
  billingAddress: Address;
  notes?: string;
  trackingNumber?: string;
  estimatedDelivery?: Date;
  deliveredAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface OrderItem {
  id: string;
  product: {
    id: string;
    name: string;
    image?: string;
    sku: string;
  };
  store: {
    id: string;
    name: string;
  };
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  variant?: {
    size?: string;
    color?: string;
    fabric?: string;
  };
}

export interface Address {
  street: string;
  city: string;
  region: string;
  country: string;
  postalCode: string;
  phone: string;
}

export interface OrderStats {
  total: number;
  pending: number;
  confirmed: number;
  processing: number;
  shipped: number;
  delivered: number;
  cancelled: number;
  totalRevenue: number;
  averageOrderValue: number;
  totalItems: number;
}

@Component({
  selector: 'app-admin-orders-management',
  standalone: true,
  imports: [
    CommonModule,
    NgIf,
    NgFor,
    MatIconModule,
    MatCardModule,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    MatButtonModule,
    MatChipsModule,
    MatMenuModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatCheckboxModule,
    MatDialogModule,
    MatTooltipModule,
    MatProgressSpinnerModule,
    MatDividerModule,
    MatTabsModule,
    MatBadgeModule,
    FormsModule,
    ReactiveFormsModule
  ],
  template: `
    <div class="orders-management">
      <!-- Header -->
      <div class="page-header">
        <div class="header-left">
          <h1>Gestion des Commandes</h1>
          <p>Suivez et gérez toutes les commandes de la marketplace</p>
        </div>
        <div class="header-right">
          <button mat-raised-button color="accent" (click)="exportOrders()">
            <mat-icon>download</mat-icon>
            Exporter
          </button>
        </div>
      </div>

      <!-- Stats Cards -->
      <div class="stats-cards">
        <mat-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon total">
              <mat-icon>shopping_cart</mat-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ orderStats.total }}</div>
              <div class="stat-label">Total commandes</div>
            </div>
          </div>
        </mat-card>

        <mat-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon pending">
              <mat-icon>pending</mat-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ orderStats.pending }}</div>
              <div class="stat-label">En attente</div>
            </div>
          </div>
        </mat-card>

        <mat-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon processing">
              <mat-icon>local_shipping</mat-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ orderStats.processing }}</div>
              <div class="stat-label">En cours</div>
            </div>
          </div>
        </mat-card>

        <mat-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon delivered">
              <mat-icon>check_circle</mat-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ orderStats.delivered }}</div>
              <div class="stat-label">Livrées</div>
            </div>
          </div>
        </mat-card>

        <mat-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon revenue">
              <mat-icon>account_balance_wallet</mat-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ formatCurrency(orderStats.totalRevenue) }}</div>
              <div class="stat-label">Chiffre d'affaires</div>
            </div>
          </div>
        </mat-card>

        <mat-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon average">
              <mat-icon>trending_up</mat-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ formatCurrency(orderStats.averageOrderValue) }}</div>
              <div class="stat-label">Panier moyen</div>
            </div>
          </div>
        </mat-card>
      </div>

      <!-- Filters -->
      <mat-card class="filters-card">
        <mat-card-content>
          <div class="filters-row">
            <mat-form-field appearance="outline" class="search-field">
              <mat-label>Rechercher</mat-label>
              <input matInput [(ngModel)]="searchTerm" (input)="applyFilters()" placeholder="N° commande, client, email...">
              <mat-icon matSuffix>search</mat-icon>
            </mat-form-field>

            <mat-form-field appearance="outline" class="status-field">
              <mat-label>Statut</mat-label>
              <mat-select [(ngModel)]="selectedStatus" (selectionChange)="applyFilters()">
                <mat-option value="">Tous les statuts</mat-option>
                <mat-option value="pending">En attente</mat-option>
                <mat-option value="confirmed">Confirmée</mat-option>
                <mat-option value="processing">En cours</mat-option>
                <mat-option value="shipped">Expédiée</mat-option>
                <mat-option value="delivered">Livrée</mat-option>
                <mat-option value="cancelled">Annulée</mat-option>
              </mat-select>
            </mat-form-field>

            <mat-form-field appearance="outline" class="payment-field">
              <mat-label>Paiement</mat-label>
              <mat-select [(ngModel)]="selectedPaymentStatus" (selectionChange)="applyFilters()">
                <mat-option value="">Tous les paiements</mat-option>
                <mat-option value="pending">En attente</mat-option>
                <mat-option value="paid">Payé</mat-option>
                <mat-option value="failed">Échoué</mat-option>
                <mat-option value="refunded">Remboursé</mat-option>
              </mat-select>
            </mat-form-field>

            <mat-form-field appearance="outline" class="date-field">
              <mat-label>Date de début</mat-label>
              <input matInput type="date" [(ngModel)]="startDate" (change)="applyFilters()">
            </mat-form-field>

            <mat-form-field appearance="outline" class="date-field">
              <mat-label>Date de fin</mat-label>
              <input matInput type="date" [(ngModel)]="endDate" (change)="applyFilters()">
            </mat-form-field>

            <button mat-button (click)="clearFilters()">
              <mat-icon>clear</mat-icon>
              Effacer
            </button>
          </div>
        </mat-card-content>
      </mat-card>

      <!-- Orders Table -->
      <mat-card class="table-card">
        <mat-card-content>
          <div class="table-container">
            <table mat-table [dataSource]="filteredOrders" matSort class="orders-table">
              <!-- Checkbox Column -->
              <ng-container matColumnDef="select">
                <th mat-header-cell *matHeaderCellDef>
                  <mat-checkbox (change)="$event ? masterToggle() : null"
                                [checked]="hasValue() && isAllSelected()"
                                [indeterminate]="hasValue() && !isAllSelected()">
                  </mat-checkbox>
                </th>
                <td mat-cell *matCellDef="let row">
                  <mat-checkbox (click)="$event.stopPropagation()"
                                (change)="$event ? toggle(row) : null"
                                [checked]="isSelected(row)">
                  </mat-checkbox>
                </td>
              </ng-container>

              <!-- Order Column -->
              <ng-container matColumnDef="order">
                <th mat-header-cell *matHeaderCellDef mat-sort-header>Commande</th>
                <td mat-cell *matCellDef="let order">
                  <div class="order-info">
                    <div class="order-number">#{{ order.orderNumber }}</div>
                    <div class="order-date">{{ order.createdAt | date:'short' }}</div>
                    <div class="order-items">{{ order.items.length }} article(s)</div>
                  </div>
                </td>
              </ng-container>

              <!-- Customer Column -->
              <ng-container matColumnDef="customer">
                <th mat-header-cell *matHeaderCellDef mat-sort-header>Client</th>
                <td mat-cell *matCellDef="let order">
                  <div class="customer-info">
                    <div class="customer-name">{{ order.customer.name }}</div>
                    <div class="customer-email">{{ order.customer.email }}</div>
                    <div class="customer-phone">{{ order.customer.phone }}</div>
                  </div>
                </td>
              </ng-container>

              <!-- Items Column -->
              <ng-container matColumnDef="items">
                <th mat-header-cell *matHeaderCellDef>Articles</th>
                <td mat-cell *matCellDef="let order">
                  <div class="order-items-preview">
                    <div *ngFor="let item of order.items.slice(0, 2)" class="item-preview">
                      <img *ngIf="item.product.image" [src]="item.product.image" [alt]="item.product.name" class="item-image"
                           (error)="item.product.image = undefined">
                      <mat-icon *ngIf="!item.product.image" class="item-icon">image</mat-icon>
                      <div class="item-details">
                        <div class="item-name">{{ item.product.name }}</div>
                        <div class="item-quantity">x{{ item.quantity }}</div>
                      </div>
                    </div>
                    <div *ngIf="order.items.length > 2" class="more-items">
                      +{{ order.items.length - 2 }} autres
                    </div>
                  </div>
                </td>
              </ng-container>

              <!-- Status Column -->
              <ng-container matColumnDef="status">
                <th mat-header-cell *matHeaderCellDef mat-sort-header>Statut</th>
                <td mat-cell *matCellDef="let order">
                  <mat-chip [ngClass]="'status-' + order.status">
                    {{ getStatusLabel(order.status) }}
                  </mat-chip>
                </td>
              </ng-container>

              <!-- Payment Column -->
              <ng-container matColumnDef="payment">
                <th mat-header-cell *matHeaderCellDef>Paiement</th>
                <td mat-cell *matCellDef="let order">
                  <div class="payment-info">
                    <mat-chip [ngClass]="'payment-' + order.paymentStatus">
                      {{ getPaymentStatusLabel(order.paymentStatus) }}
                    </mat-chip>
                    <div class="payment-method">{{ getPaymentMethodLabel(order.paymentMethod) }}</div>
                  </div>
                </td>
              </ng-container>

              <!-- Total Column -->
              <ng-container matColumnDef="total">
                <th mat-header-cell *matHeaderCellDef mat-sort-header>Total</th>
                <td mat-cell *matCellDef="let order">
                  <div class="total-info">
                    <div class="total-amount">{{ formatCurrency(order.total) }}</div>
                    <div *ngIf="order.discount > 0" class="discount">
                      -{{ formatCurrency(order.discount) }} de réduction
                    </div>
                  </div>
                </td>
              </ng-container>

              <!-- Tracking Column -->
              <ng-container matColumnDef="tracking">
                <th mat-header-cell *matHeaderCellDef>Suivi</th>
                <td mat-cell *matCellDef="let order">
                  <div class="tracking-info">
                    <div *ngIf="order.trackingNumber" class="tracking-number">
                      {{ order.trackingNumber }}
                    </div>
                    <div *ngIf="order.estimatedDelivery" class="estimated-delivery">
                      Livraison: {{ order.estimatedDelivery | date:'short' }}
                    </div>
                    <div *ngIf="!order.trackingNumber && !order.estimatedDelivery" class="no-tracking">
                      Aucun suivi
                    </div>
                  </div>
                </td>
              </ng-container>

              <!-- Actions Column -->
              <ng-container matColumnDef="actions">
                <th mat-header-cell *matHeaderCellDef>Actions</th>
                <td mat-cell *matCellDef="let order">
                  <button mat-icon-button [matMenuTriggerFor]="orderMenu">
                    <mat-icon>more_vert</mat-icon>
                  </button>
                  <mat-menu #orderMenu="matMenu">
                    <button mat-menu-item (click)="viewOrder(order)">
                      <mat-icon>visibility</mat-icon>
                      <span>Voir détails</span>
                    </button>
                    <button mat-menu-item (click)="updateStatus(order)" [disabled]="order.status === 'delivered' || order.status === 'cancelled'">
                      <mat-icon>update</mat-icon>
                      <span>Changer statut</span>
                    </button>
                    <button mat-menu-item (click)="addTracking(order)" [disabled]="order.status === 'delivered' || order.status === 'cancelled'">
                      <mat-icon>local_shipping</mat-icon>
                      <span>Expédier / n° de suivi</span>
                    </button>
                    <mat-divider></mat-divider>
                    <button mat-menu-item (click)="printInvoice(order)">
                      <mat-icon>print</mat-icon>
                      <span>Imprimer facture</span>
                    </button>
                    <button mat-menu-item (click)="sendEmail(order)">
                      <mat-icon>email</mat-icon>
                      <span>Envoyer email</span>
                    </button>
                    <mat-divider></mat-divider>
                    <button mat-menu-item (click)="cancelOrder(order)" class="danger" [disabled]="order.status === 'delivered' || order.status === 'cancelled'">
                      <mat-icon>cancel</mat-icon>
                      <span>Annuler</span>
                    </button>
                  </mat-menu>
                </td>
              </ng-container>

              <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
              <tr mat-row *matRowDef="let row; columns: displayedColumns;" 
                  (click)="viewOrder(row)" class="clickable-row"></tr>
            </table>

            <mat-paginator [pageSizeOptions]="[10, 25, 50, 100]" 
                           showFirstLastButtons
                           [length]="totalOrders"
                           [pageSize]="pageSize"
                           (page)="onPageChange($event)">
            </mat-paginator>
          </div>
        </mat-card-content>
      </mat-card>

      <!-- Modale Détails commande -->
      <div class="am-modal-overlay" *ngIf="showDetailsModal && selectedOrder" (click)="closeModals()">
        <div class="am-modal" (click)="$event.stopPropagation()">
          <div class="am-modal-header">
            <h3>Commande #{{ selectedOrder.orderNumber }}</h3>
            <button mat-icon-button (click)="closeModals()"><mat-icon>close</mat-icon></button>
          </div>
          <div class="am-modal-body">
            <div class="am-detail-grid">
              <div class="am-detail-block">
                <h4><mat-icon>person</mat-icon> Client</h4>
                <p><strong>{{ selectedOrder.customer.name }}</strong></p>
                <p>{{ selectedOrder.customer.email }}</p>
                <p>{{ selectedOrder.customer.phone }}</p>
              </div>
              <div class="am-detail-block">
                <h4><mat-icon>location_on</mat-icon> Livraison</h4>
                <p>{{ selectedOrder.shippingAddress.street }}</p>
                <p>{{ selectedOrder.shippingAddress.city }} {{ selectedOrder.shippingAddress.country }}</p>
                <p *ngIf="selectedOrder.trackingNumber">Suivi : <strong>{{ selectedOrder.trackingNumber }}</strong></p>
              </div>
              <div class="am-detail-block">
                <h4><mat-icon>info</mat-icon> Statut</h4>
                <p>Commande : <strong>{{ getStatusLabel(selectedOrder.status) }}</strong></p>
                <p>Paiement : <strong>{{ getPaymentStatusLabel(selectedOrder.paymentStatus) }}</strong> ({{ getPaymentMethodLabel(selectedOrder.paymentMethod) }})</p>
                <p>Créée le {{ selectedOrder.createdAt | date:'dd/MM/yyyy HH:mm' }}</p>
              </div>
            </div>
            <h4 class="am-items-title"><mat-icon>inventory_2</mat-icon> Articles ({{ selectedOrder.items.length }})</h4>
            <table class="am-items-table">
              <tr *ngFor="let item of selectedOrder.items">
                <td>{{ item.product.name }}<span class="am-store"> — {{ item.store.name }}</span></td>
                <td>x{{ item.quantity }}</td>
                <td class="am-right">{{ formatCurrency(item.totalPrice) }}</td>
              </tr>
              <tr class="am-total-row" *ngIf="selectedOrder.shipping">
                <td colspan="2">Livraison</td><td class="am-right">{{ formatCurrency(selectedOrder.shipping) }}</td>
              </tr>
              <tr class="am-total-row am-grand-total">
                <td colspan="2">Total</td><td class="am-right">{{ formatCurrency(selectedOrder.total) }}</td>
              </tr>
            </table>
          </div>
          <div class="am-modal-footer">
            <button mat-button (click)="closeModals()">Fermer</button>
            <button mat-raised-button color="primary" (click)="printInvoice(selectedOrder)">
              <mat-icon>print</mat-icon> Facture
            </button>
          </div>
        </div>
      </div>

      <!-- Modale Changement de statut -->
      <div class="am-modal-overlay" *ngIf="showStatusModal && selectedOrder" (click)="closeModals()">
        <div class="am-modal am-modal-sm" (click)="$event.stopPropagation()">
          <div class="am-modal-header">
            <h3>Changer le statut — #{{ selectedOrder.orderNumber }}</h3>
            <button mat-icon-button (click)="closeModals()"><mat-icon>close</mat-icon></button>
          </div>
          <div class="am-modal-body">
            <mat-form-field appearance="outline" class="am-full">
              <mat-label>Nouveau statut</mat-label>
              <mat-select [(ngModel)]="newStatus">
                <mat-option value="confirmed">Confirmée</mat-option>
                <mat-option value="processing">En préparation</mat-option>
                <mat-option value="shipped">Expédiée</mat-option>
                <mat-option value="delivered">Livrée</mat-option>
              </mat-select>
            </mat-form-field>
            <ng-container *ngIf="newStatus === 'shipped'">
              <mat-form-field appearance="outline" class="am-full">
                <mat-label>N° de suivi</mat-label>
                <input matInput [(ngModel)]="trackingNumberInput" placeholder="ex : AFM-TRACK-12345">
              </mat-form-field>
              <mat-form-field appearance="outline" class="am-full">
                <mat-label>Transporteur</mat-label>
                <input matInput [(ngModel)]="carrierInput" placeholder="ex : DHL, GoZem…">
              </mat-form-field>
            </ng-container>
            <mat-form-field appearance="outline" class="am-full">
              <mat-label>Note (optionnel)</mat-label>
              <textarea matInput rows="2" [(ngModel)]="statusNote"></textarea>
            </mat-form-field>
          </div>
          <div class="am-modal-footer">
            <button mat-button (click)="closeModals()">Annuler</button>
            <button mat-raised-button color="primary" [disabled]="!newStatus || isUpdating" (click)="submitStatusUpdate()">
              <mat-icon *ngIf="!isUpdating">check</mat-icon>
              {{ isUpdating ? 'Mise à jour…' : 'Appliquer' }}
            </button>
          </div>
        </div>
      </div>

      <!-- Modale Annulation -->
      <div class="am-modal-overlay" *ngIf="showCancelModal && selectedOrder" (click)="closeModals()">
        <div class="am-modal am-modal-sm" (click)="$event.stopPropagation()">
          <div class="am-modal-header">
            <h3>Annuler la commande #{{ selectedOrder.orderNumber }}</h3>
            <button mat-icon-button (click)="closeModals()"><mat-icon>close</mat-icon></button>
          </div>
          <div class="am-modal-body">
            <p>Cette action est définitive. Le client sera notifié.</p>
            <mat-form-field appearance="outline" class="am-full">
              <mat-label>Raison de l'annulation *</mat-label>
              <textarea matInput rows="3" [(ngModel)]="cancelReasonInput" placeholder="Expliquez la raison…"></textarea>
            </mat-form-field>
          </div>
          <div class="am-modal-footer">
            <button mat-button (click)="closeModals()">Fermer</button>
            <button mat-raised-button color="warn" [disabled]="!cancelReasonInput.trim() || isUpdating" (click)="submitCancelOrder()">
              <mat-icon *ngIf="!isUpdating">cancel</mat-icon>
              {{ isUpdating ? 'Annulation…' : "Confirmer l'annulation" }}
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  styleUrls: ['./admin-orders-management.component.scss']
})
export class AdminOrdersManagementComponent implements OnInit {
  displayedColumns: string[] = ['select', 'order', 'customer', 'items', 'status', 'payment', 'total', 'tracking', 'actions'];
  orders: Order[] = [];
  filteredOrders: Order[] = [];
  orderStats: OrderStats = {
    total: 0,
    pending: 0,
    confirmed: 0,
    processing: 0,
    shipped: 0,
    delivered: 0,
    cancelled: 0,
    totalRevenue: 0,
    averageOrderValue: 0,
    totalItems: 0
  };

  // Filters
  searchTerm: string = '';
  selectedStatus: string = '';
  selectedPaymentStatus: string = '';
  startDate: string = '';
  endDate: string = '';

  // Pagination
  pageSize: number = 25;
  totalOrders: number = 0;
  currentPage: number = 0;

  // Selection
  selection = new Set<Order>();

  loading = true;

  // Modales d'action
  selectedOrder: Order | null = null;
  showDetailsModal = false;
  showStatusModal = false;
  showCancelModal = false;
  newStatus = '';
  statusNote = '';
  trackingNumberInput = '';
  carrierInput = '';
  cancelReasonInput = '';
  isUpdating = false;

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private ordersService: AdminOrdersService,
    private toastService: ToastService,
    private printService: PrintService
  ) {}

  ngOnInit(): void {
    // Filtre pré-appliqué selon la route (ex: /admin/orders/pending)
    this.route.data.subscribe(data => {
      this.selectedStatus = data['presetStatus'] || '';
      this.currentPage = 0;
      this.loadOrders();
    });
  }

  private loadOrders(): void {
    this.loading = true;
    
    const filters = {
      page: this.currentPage + 1,
      limit: this.pageSize,
      search: this.searchTerm || undefined,
      status: this.selectedStatus || undefined,
      payment_status: this.selectedPaymentStatus || undefined,
      date_from: this.startDate || undefined,
      date_to: this.endDate || undefined
    };

    this.ordersService.getAllOrders(filters).subscribe({
      next: (response) => {
        if (response.success) {
          // Mapper les données du backend au format frontend
          this.orders = response.data.map((order: any) => this.mapBackendOrderToFrontend(order));
          this.filteredOrders = [...this.orders];
          this.totalOrders = response.pagination?.total || this.orders.length;
          
          // Utiliser les stats du backend si disponibles
          if (response.stats) {
            this.orderStats = {
              total: response.stats.total,
              pending: response.stats.pending,
              confirmed: response.stats.confirmed,
              processing: response.stats.processing,
              shipped: response.stats.shipped,
              delivered: response.stats.delivered,
              cancelled: response.stats.cancelled,
              totalRevenue: response.stats.totalRevenue,
              averageOrderValue: response.stats.averageOrderValue,
              totalItems: response.stats.totalItems
            };
          } else {
            this.calculateStats();
          }
        }
        this.loading = false;
      },
      error: (error) => {
        console.error('Erreur lors du chargement des commandes:', error);
        this.loading = false;
        // En cas d'erreur, afficher un message mais ne pas bloquer l'interface
        this.orders = [];
        this.filteredOrders = [];
      }
    });
  }

  private mapBackendOrderToFrontend(backendOrder: any): Order {
    return {
      id: backendOrder.id,
      orderNumber: backendOrder.orderNumber,
      customer: {
        id: backendOrder.customer.id,
        name: `${backendOrder.customer.firstName} ${backendOrder.customer.lastName}`,
        email: backendOrder.customer.email,
        phone: backendOrder.customer.phone || backendOrder.phoneNumber
      },
      items: backendOrder.items.map((item: any) => ({
        id: item.productId,
        product: {
          id: item.productId,
          name: item.productName,
          image: item.imageUrl,
          sku: item.sku || ''
        },
        store: {
          id: backendOrder.store.id,
          name: backendOrder.store.name
        },
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        totalPrice: item.totalPrice,
        variant: item.variantName ? {
          size: item.variantName
        } : undefined
      })),
      status: backendOrder.status,
      paymentStatus: backendOrder.paymentStatus,
      paymentMethod: backendOrder.paymentMethod,
      subtotal: backendOrder.subtotal,
      shipping: backendOrder.shippingCost,
      tax: backendOrder.taxAmount,
      discount: backendOrder.discountAmount,
      total: backendOrder.totalAmount,
      currency: backendOrder.currency || 'FCFA',
      shippingAddress: this.parseAddress(backendOrder.deliveryAddress),
      billingAddress: this.parseAddress(backendOrder.deliveryAddress),
      notes: backendOrder.customerNotes,
      trackingNumber: backendOrder.trackingNumber,
      estimatedDelivery: backendOrder.estimatedDeliveryDate ? new Date(backendOrder.estimatedDeliveryDate) : undefined,
      deliveredAt: backendOrder.deliveredAt ? new Date(backendOrder.deliveredAt) : undefined,
      createdAt: new Date(backendOrder.createdAt),
      updatedAt: new Date(backendOrder.updatedAt)
    };
  }

  private parseAddress(addressData: any): Address {
    if (typeof addressData === 'string') {
      try {
        addressData = JSON.parse(addressData);
      } catch {
        return {
          street: addressData,
          city: '',
          region: '',
          country: '',
          postalCode: '',
          phone: ''
        };
      }
    }

    return {
      street: addressData?.address || addressData?.address_line_1 || '',
      city: addressData?.city || '',
      region: addressData?.region || addressData?.state || '',
      country: addressData?.country || '',
      postalCode: addressData?.postal_code || addressData?.zip || '',
      phone: addressData?.phone || ''
    };
  }

  private calculateStats(): void {
    // Cette méthode est maintenant un fallback, les stats viennent principalement du backend
    this.orderStats = {
      total: this.orders.length,
      pending: this.orders.filter(o => o.status === 'pending').length,
      confirmed: this.orders.filter(o => o.status === 'confirmed').length,
      processing: this.orders.filter(o => o.status === 'processing').length,
      shipped: this.orders.filter(o => o.status === 'shipped').length,
      delivered: this.orders.filter(o => o.status === 'delivered').length,
      cancelled: this.orders.filter(o => o.status === 'cancelled').length,
      totalRevenue: this.orders.reduce((sum, o) => sum + o.total, 0),
      averageOrderValue: this.orders.length > 0 ? this.orders.reduce((sum, o) => sum + o.total, 0) / this.orders.length : 0,
      totalItems: this.orders.reduce((sum, o) => sum + o.items.length, 0)
    };
  }

  applyFilters(): void {
    // Recharger les données avec les nouveaux filtres
    this.currentPage = 0; // Réinitialiser à la première page
    this.loadOrders();
  }

  clearFilters(): void {
    this.searchTerm = '';
    this.selectedStatus = '';
    this.selectedPaymentStatus = '';
    this.startDate = '';
    this.endDate = '';
    this.loadOrders();
  }

  onPageChange(event: any): void {
    this.currentPage = event.pageIndex;
    this.pageSize = event.pageSize;
    this.loadOrders();
  }

  masterToggle(): void {
    if (this.isAllSelected()) {
      this.selection.clear();
    } else {
      this.filteredOrders.forEach(order => this.selection.add(order));
    }
  }

  isAllSelected(): boolean {
    return this.selection.size === this.filteredOrders.length;
  }

  hasValue(): boolean {
    return this.selection.size > 0;
  }

  toggle(order: Order): void {
    if (this.selection.has(order)) {
      this.selection.delete(order);
    } else {
      this.selection.add(order);
    }
  }

  isSelected(order: Order): boolean {
    return this.selection.has(order);
  }

  getStatusLabel(status: string): string {
    const labels: { [key: string]: string } = {
      'pending': 'En attente',
      'paid': 'Payée',
      'confirmed': 'Confirmée',
      'processing': 'En cours',
      'shipped': 'Expédiée',
      'delivered': 'Livrée',
      'cancelled': 'Annulée',
      'refunded': 'Remboursée',
      'returned': 'Retournée'
    };
    return labels[status] || status;
  }

  getPaymentStatusLabel(status: string): string {
    const labels: { [key: string]: string } = {
      'pending': 'En attente',
      'paid': 'Payé',
      'failed': 'Échoué',
      'refunded': 'Remboursé',
      'partially_refunded': 'Partiellement remboursé'
    };
    return labels[status] || status;
  }

  getPaymentMethodLabel(method: string): string {
    const labels: { [key: string]: string } = {
      'mobile_money': 'Mobile Money',
      'cash_on_delivery': 'Paiement à la livraison',
      'bank_transfer': 'Virement bancaire',
      'card': 'Carte bancaire'
    };
    return labels[method] || method;
  }

  formatCurrency(value: number): string {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'XOF',
      minimumFractionDigits: 0
    }).format(value);
  }

  exportOrders(): void {
    if (!this.filteredOrders.length) {
      this.toastService.warning('Aucune commande à exporter');
      return;
    }
    const rows = [
      ['N° commande', 'Date', 'Client', 'Email', 'Articles', 'Statut', 'Paiement', 'Méthode', 'Total FCFA'].join(';')
    ];
    this.filteredOrders.forEach(o => {
      rows.push([
        o.orderNumber,
        new Date(o.createdAt).toLocaleString('fr-FR'),
        o.customer.name,
        o.customer.email,
        o.items.length,
        this.getStatusLabel(o.status),
        this.getPaymentStatusLabel(o.paymentStatus),
        this.getPaymentMethodLabel(o.paymentMethod),
        o.total
      ].join(';'));
    });
    const blob = new Blob(['\ufeff' + rows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `commandes-afrikmode-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
    this.toastService.success(`${this.filteredOrders.length} commande(s) exportée(s) en CSV`);
  }

  viewOrder(order: Order): void {
    this.selectedOrder = order;
    this.showDetailsModal = true;
  }

  updateStatus(order: Order): void {
    this.selectedOrder = order;
    this.newStatus = '';
    this.statusNote = '';
    this.trackingNumberInput = order.trackingNumber || '';
    this.carrierInput = '';
    this.showStatusModal = true;
  }

  addTracking(order: Order): void {
    this.updateStatus(order);
    this.newStatus = 'shipped';
  }

  submitStatusUpdate(): void {
    if (!this.selectedOrder || !this.newStatus) return;
    this.isUpdating = true;
    const trackingInfo = this.newStatus === 'shipped'
      ? { trackingNumber: this.trackingNumberInput.trim() || undefined, carrier: this.carrierInput.trim() || undefined }
      : undefined;
    this.ordersService.updateOrderStatus(this.selectedOrder.id, this.newStatus, this.statusNote.trim() || undefined, trackingInfo).subscribe({
      next: () => {
        this.isUpdating = false;
        this.toastService.success(`Commande #${this.selectedOrder?.orderNumber} → ${this.getStatusLabel(this.newStatus)}`);
        this.closeModals();
        this.loadOrders();
      },
      error: (err) => {
        this.isUpdating = false;
        this.toastService.error(err?.error?.message || 'Erreur lors de la mise à jour du statut');
      }
    });
  }

  printInvoice(order: Order): void {
    this.printService.printInvoice({
      order: {
        id: order.id,
        reference: order.orderNumber,
        created_at: order.createdAt.toISOString(),
        status: this.getStatusLabel(order.status),
        payment_status: this.getPaymentStatusLabel(order.paymentStatus),
        payment_method: this.getPaymentMethodLabel(order.paymentMethod),
        tracking_number: order.trackingNumber
      },
      customer: {
        name: order.customer.name,
        email: order.customer.email,
        phone: order.customer.phone
      },
      shipping_address: {
        address_line_1: order.shippingAddress.street,
        city: order.shippingAddress.city,
        state: order.shippingAddress.region,
        postal_code: order.shippingAddress.postalCode,
        country: order.shippingAddress.country
      },
      items: order.items.map(i => ({
        product_name: i.product.name,
        quantity: i.quantity,
        price: i.unitPrice
      })),
      subtotal: order.subtotal,
      shipping_cost: order.shipping,
      tax: order.tax,
      total: order.total,
      vendor: {
        name: order.items[0]?.store?.name || 'AfrikMode'
      }
    });
  }

  sendEmail(order: Order): void {
    const subject = encodeURIComponent(`Votre commande ${order.orderNumber} — AfrikMode`);
    const body = encodeURIComponent(`Bonjour ${order.customer.name},\n\nConcernant votre commande ${order.orderNumber} (statut : ${this.getStatusLabel(order.status)}).\n\nCordialement,\nL'équipe AfrikMode`);
    window.open(`mailto:${order.customer.email}?subject=${subject}&body=${body}`, '_blank');
  }

  cancelOrder(order: Order): void {
    this.selectedOrder = order;
    this.cancelReasonInput = '';
    this.showCancelModal = true;
  }

  submitCancelOrder(): void {
    if (!this.selectedOrder || !this.cancelReasonInput.trim()) return;
    this.isUpdating = true;
    this.ordersService.cancelOrder(this.selectedOrder.id, this.cancelReasonInput.trim()).subscribe({
      next: () => {
        this.isUpdating = false;
        this.toastService.success(`Commande #${this.selectedOrder?.orderNumber} annulée`);
        this.closeModals();
        this.loadOrders();
      },
      error: (err) => {
        this.isUpdating = false;
        this.toastService.error(err?.error?.message || 'Erreur lors de l\'annulation');
      }
    });
  }

  closeModals(): void {
    this.showDetailsModal = false;
    this.showStatusModal = false;
    this.showCancelModal = false;
    this.selectedOrder = null;
  }
}





































