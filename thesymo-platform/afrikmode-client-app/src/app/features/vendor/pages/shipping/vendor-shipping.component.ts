import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatChipsModule } from '@angular/material/chips';
import { MatBadgeModule } from '@angular/material/badge';
import { MatTabsModule } from '@angular/material/tabs';
import { MatListModule } from '@angular/material/list';
import { MatDividerModule } from '@angular/material/divider';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatMenuModule } from '@angular/material/menu';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTableModule } from '@angular/material/table';
import { MatStepperModule } from '@angular/material/stepper';
import { ZoneConfigDialogComponent } from './zone-config-dialog.component';
import { CarrierConfigDialogComponent } from './carrier-config-dialog.component';
import { LabelGeneratorDialogComponent } from './label-generator-dialog.component';
import { ShippingSettingsDialogComponent } from './shipping-settings-dialog.component';
import { VendorService } from '../../../../core/services/vendor.service';
import { ApiService } from '../../../../core/services/api.service';

interface ShippingOrder {
  id: string;
  orderNumber: string;
  customer: {
    name: string;
    email: string;
    phone: string;
  };
  address: {
    address_line_1: string;
    address_line_2?: string;
    city: string;
    state?: string;
    postal_code: string;
    country: string;
  };
  items: {
    name: string;
    quantity: number;
    weight: number;
    value: number;
  }[];
  carrier: {
    name: string;
    service: string;
    trackingNumber?: string;
  };
  status: 'pending' | 'preparing' | 'shipped' | 'in_transit' | 'delivered' | 'returned' | 'cancelled';
  shippingDate?: Date;
  deliveryDate?: Date;
  estimatedDelivery?: Date;
  totalWeight: number;
  totalValue: number;
  shippingCost: number;
  notes?: string;
}

interface Carrier {
  id: string;
  name: string;
  type: 'company' | 'personal';
  phone?: string;
  whatsapp?: string;
  email?: string;
  address?: string;
  tracking_url?: string;
  notes?: string;
  isActive: boolean;
}

interface DeliveryZone {
  id: string;
  name: string;
  regions: string[];
  deliveryTime: number;
  cost: number;
  freeShippingThreshold: number;
  isActive: boolean;
}

interface ShippingLabel {
  id: string;
  orderId: string;
  carrier: string;
  trackingNumber: string;
  labelUrl: string;
  qrCode: string;
  createdAt: Date;
  status: 'generated' | 'printed' | 'shipped';
}

interface ReturnRequest {
  id: string;
  orderId: string;
  customer: {
    name: string;
    email: string;
  };
  reason: string;
  status: 'pending' | 'approved' | 'rejected' | 'processed';
  requestedDate: Date;
  processedDate?: Date;
  items: {
    name: string;
    quantity: number;
    reason: string;
  }[];
  refundAmount: number;
}

@Component({
  selector: 'app-vendor-shipping',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatInputModule,
    MatSelectModule,
    MatChipsModule,
    MatBadgeModule,
    MatTabsModule,
    MatListModule,
    MatDividerModule,
    MatTooltipModule,
    MatMenuModule,
    MatDialogModule,
    MatSnackBarModule,
    MatProgressBarModule,
    MatTableModule,
    MatStepperModule
  ],
  template: `
    <div class="vendor-shipping">
      <!-- Header -->
      <div class="shipping-header">
        <div class="header-content">
          <h1>
            <mat-icon>local_shipping</mat-icon>
            Gestion Livraison Avancée
          </h1>
          <p>Gérez vos expéditions, livreurs et zones de livraison</p>
        </div>
        <div class="header-actions">
          <button mat-raised-button color="primary" (click)="createShippingLabel()">
            <mat-icon>print</mat-icon>
            Générer Étiquette
          </button>
          <button mat-raised-button (click)="openSettings()">
            <mat-icon>settings</mat-icon>
            Paramètres
          </button>
        </div>
      </div>

      <!-- KPI Cards -->
      <div class="shipping-kpis">
        <mat-card class="kpi-card">
          <mat-card-content>
            <div class="kpi-header">
              <mat-icon class="kpi-icon">local_shipping</mat-icon>
              <div class="kpi-info">
                <h3>Commandes à Expédier</h3>
                <p>{{ pendingShipments }} commandes</p>
              </div>
            </div>
            <div class="kpi-value">
              <span class="value">{{ pendingShipments }}</span>
              <span class="subtitle">En attente</span>
            </div>
          </mat-card-content>
        </mat-card>

        <mat-card class="kpi-card">
          <mat-card-content>
            <div class="kpi-header">
              <mat-icon class="kpi-icon">trending_up</mat-icon>
              <div class="kpi-info">
                <h3>Expédiées Aujourd'hui</h3>
                <p>{{ shippedToday }} commandes</p>
              </div>
            </div>
            <div class="kpi-value">
              <span class="value">{{ shippedToday }}</span>
              <span class="subtitle">Commandes</span>
            </div>
          </mat-card-content>
        </mat-card>

        <mat-card class="kpi-card">
          <mat-card-content>
            <div class="kpi-header">
              <mat-icon class="kpi-icon">schedule</mat-icon>
              <div class="kpi-info">
                <h3>Délai Moyen</h3>
                <p>{{ averageDeliveryTime }} jours</p>
              </div>
            </div>
            <div class="kpi-value">
              <span class="value">{{ averageDeliveryTime }}</span>
              <span class="subtitle">Jours</span>
            </div>
          </mat-card-content>
        </mat-card>

        <mat-card class="kpi-card">
          <mat-card-content>
            <div class="kpi-header">
              <mat-icon class="kpi-icon">assignment_return</mat-icon>
              <div class="kpi-info">
                <h3>Retours</h3>
                <p>{{ pendingReturns }} en attente</p>
              </div>
            </div>
            <div class="kpi-value">
              <span class="value">{{ pendingReturns }}</span>
              <span class="subtitle">En attente</span>
            </div>
          </mat-card-content>
        </mat-card>
      </div>

      <!-- Contenu principal -->
      <div class="shipping-content">
        <mat-tab-group [mat-stretch-tabs]="false" class="shipping-tabs">
          <!-- Onglet Commandes à Expédier -->
          <mat-tab label="À Expédier ({{ filteredOrders.length }})">
            <div class="tab-content">
              <!-- Filtres -->
              <div class="filters-bar">
                <mat-form-field appearance="outline" class="search-field">
                  <mat-label>Rechercher une commande</mat-label>
                  <input matInput [(ngModel)]="searchQuery" (input)="filterOrders()" placeholder="N° de commande ou client...">
                  <mat-icon matPrefix>search</mat-icon>
                </mat-form-field>

                <mat-form-field appearance="outline" class="filter-field">
                  <mat-label>Statut</mat-label>
                  <mat-select [(ngModel)]="selectedStatus" (selectionChange)="filterOrders()">
                    <mat-option value="all">Tous les statuts</mat-option>
                    <mat-option value="pending">En attente</mat-option>
                    <mat-option value="preparing">En préparation</mat-option>
                    <mat-option value="shipped">Expédiée</mat-option>
                  </mat-select>
                </mat-form-field>

                <mat-form-field appearance="outline" class="filter-field">
                  <mat-label>Livreur</mat-label>
                  <mat-select [(ngModel)]="selectedCarrier" (selectionChange)="filterOrders()">
                    <mat-option value="all">Tous les livreurs</mat-option>
                    @for (carrier of carriers; track carrier.id) {
                      <mat-option [value]="carrier.id">{{ carrier.name }}</mat-option>
                    }
                  </mat-select>
                </mat-form-field>
              </div>

              <!-- Liste des commandes -->
              <div class="orders-list">
                @for (order of filteredOrders; track order.id) {
                  <mat-card class="order-card" [class.pending]="order.status === 'pending'" [class.preparing]="order.status === 'preparing'">
                    <mat-card-content>
                      <div class="order-header">
                        <div class="order-info">
                          <h4>Commande #{{ order.orderNumber }}</h4>
                          <p>{{ order.customer.name }} - {{ order.customer.email }}</p>
                          <div class="order-details">
                            <span><mat-icon>location_on</mat-icon> {{ order.address.city }}, {{ order.address.state }}</span>
                            <span><mat-icon>inventory</mat-icon> {{ order.items.length }} articles</span>
                            <span><mat-icon>scale</mat-icon> {{ order.totalWeight }}kg</span>
                            <span><mat-icon>attach_money</mat-icon> {{ order.totalValue | currency:'FCFA':'symbol':'1.0-0':'fr' }}</span>
                          </div>
                        </div>
                        
                        <div class="order-status">
                          <mat-chip [ngClass]="'status-' + order.status">
                            {{ getStatusLabel(order.status) }}
                          </mat-chip>
                          @if (order.carrier.trackingNumber) {
                            <div class="tracking-info">
                              <small>Suivi: {{ order.carrier.trackingNumber }}</small>
                            </div>
                          }
                        </div>

                        <div class="order-actions">
                          @if (order.status === 'pending') {
                            <button mat-raised-button color="primary" (click)="prepareOrder(order)">
                              <mat-icon>inventory_2</mat-icon>
                              Préparer
                            </button>
                          }
                          @if (order.status === 'preparing') {
                            <button mat-raised-button color="primary" (click)="shipOrder(order)">
                              <mat-icon>local_shipping</mat-icon>
                              Expédier
                            </button>
                          }
                          <button mat-raised-button (click)="generateLabel(order)">
                            <mat-icon>print</mat-icon>
                            Étiquette
                          </button>
                          <button mat-icon-button [matMenuTriggerFor]="orderMenu">
                            <mat-icon>more_vert</mat-icon>
                          </button>
                          
                          <mat-menu #orderMenu="matMenu">
                            <button mat-menu-item (click)="viewOrderDetails(order)">
                              <mat-icon>visibility</mat-icon>
                              Détails
                            </button>
                            <button mat-menu-item (click)="editOrder(order)">
                              <mat-icon>edit</mat-icon>
                              Modifier
                            </button>
                            <button mat-menu-item (click)="trackOrder(order)">
                              <mat-icon>track_changes</mat-icon>
                              Suivre
                            </button>
                            <button mat-menu-item (click)="cancelOrder(order)">
                              <mat-icon>cancel</mat-icon>
                              Annuler
                            </button>
                          </mat-menu>
                        </div>
                      </div>

                      <!-- Détails des articles -->
                      <div class="order-items">
                        <h5>Articles à expédier :</h5>
                        <div class="items-list">
                          @for (item of order.items; track item.name) {
                            <div class="item-row">
                              <span class="item-name">{{ item.name }}</span>
                              <span class="item-quantity">x{{ item.quantity }}</span>
                              <span class="item-weight">{{ item.weight }}kg</span>
                              <span class="item-value">{{ item.value | currency:'FCFA':'symbol':'1.0-0':'fr' }}</span>
                            </div>
                          }
                        </div>
                      </div>

                      <!-- Adresse de livraison -->
                      <div class="delivery-address">
                        <h5>Adresse de livraison :</h5>
                        <p>{{ order.address.address_line_1 }}</p>
                        <p>{{ order.address.postal_code }} {{ order.address.city }}</p>
                        <p>{{ order.address.state }}, {{ order.address.country }}</p>
                      </div>
                    </mat-card-content>
                  </mat-card>
                }
                @empty {
                  <div class="empty-state">
                    <div class="empty-icon"><mat-icon>inventory_2</mat-icon></div>
                    <h3>Aucune commande à expédier</h3>
                    <p>Les commandes payées par vos clients apparaîtront ici, prêtes à être expédiées.</p>
                  </div>
                }
              </div>
            </div>
          </mat-tab>

          <!-- Onglet Livreurs -->
          <mat-tab label="Livreurs ({{ carriers.length }})">
            <div class="tab-content">
              <div class="carriers-header">
                <button mat-raised-button color="primary" (click)="addCarrier()">
                  <mat-icon>add</mat-icon>
                  Nouveau Livreur
                </button>
              </div>

              <div class="carriers-list">
                @if (carriers.length === 0) {
                  <div class="empty-state">
                    <div class="empty-icon"><mat-icon>local_shipping</mat-icon></div>
                    <h3>Aucun livreur enregistré</h3>
                    <p>Ajoutez votre livreur personnel ou une entreprise de livraison pour expédier vos commandes.</p>
                    <button mat-raised-button class="empty-cta" (click)="addCarrier()">
                      <mat-icon>add</mat-icon>
                      Ajouter un livreur
                    </button>
                  </div>
                }
                @for (carrier of carriers; track carrier.id) {
                  <mat-card class="carrier-card">
                    <mat-card-content>
                      <div class="carrier-header">
                        <div class="carrier-info">
                          <div class="carrier-logo">
                            <mat-icon>{{ carrier.type === 'personal' ? 'sports_motorsports' : 'local_shipping' }}</mat-icon>
                          </div>
                          <div class="carrier-details">
                            <h4>{{ carrier.name }}</h4>
                            <div class="carrier-type-label">
                              {{ carrier.type === 'personal' ? 'Livreur personnel' : 'Entreprise de livraison' }}
                            </div>
                            <div class="carrier-status">
                              <mat-chip [ngClass]="carrier.isActive ? 'active' : 'inactive'">
                                {{ carrier.isActive ? 'Actif' : 'Inactif' }}
                              </mat-chip>
                            </div>
                          </div>
                        </div>

                        <div class="carrier-actions">
                          <button mat-raised-button (click)="editCarrier(carrier)">
                            <mat-icon>edit</mat-icon>
                            Modifier
                          </button>
                          <button mat-icon-button [matMenuTriggerFor]="carrierMenu">
                            <mat-icon>more_vert</mat-icon>
                          </button>
                          
                          <mat-menu #carrierMenu="matMenu">
                            <button mat-menu-item (click)="toggleCarrier(carrier)">
                              <mat-icon>{{ carrier.isActive ? 'pause' : 'play_arrow' }}</mat-icon>
                              {{ carrier.isActive ? 'Désactiver' : 'Activer' }}
                            </button>
                            <button mat-menu-item (click)="deleteCarrier(carrier)">
                              <mat-icon>delete</mat-icon>
                              Supprimer
                            </button>
                          </mat-menu>
                        </div>
                      </div>

                      <!-- Coordonnées du transporteur -->
                      <div class="carrier-contact">
                        @if (carrier.phone) {
                          <div class="contact-item">
                            <mat-icon>call</mat-icon>
                            <span>{{ carrier.phone }}</span>
                          </div>
                        }
                        @if (carrier.whatsapp && carrier.whatsapp !== carrier.phone) {
                          <div class="contact-item whatsapp">
                            <mat-icon>chat</mat-icon>
                            <span>WhatsApp : {{ carrier.whatsapp }}</span>
                          </div>
                        }
                        @if (carrier.email) {
                          <div class="contact-item">
                            <mat-icon>mail</mat-icon>
                            <span>{{ carrier.email }}</span>
                          </div>
                        }
                        @if (carrier.address) {
                          <div class="contact-item">
                            <mat-icon>place</mat-icon>
                            <span>{{ carrier.address }}</span>
                          </div>
                        }
                        @if (carrier.notes) {
                          <div class="contact-item notes">
                            <mat-icon>sticky_note_2</mat-icon>
                            <span>{{ carrier.notes }}</span>
                          </div>
                        }
                      </div>
                    </mat-card-content>
                  </mat-card>
                }
              </div>
            </div>
          </mat-tab>

          <!-- Onglet Zones de Livraison -->
          <mat-tab label="Zones de Livraison ({{ deliveryZones.length }})">
            <div class="tab-content">
              <div class="zones-header">
                <button mat-raised-button color="primary" (click)="addDeliveryZone()">
                  <mat-icon>add</mat-icon>
                  Nouvelle Zone
                </button>
              </div>

              <div class="zones-list">
                @for (zone of deliveryZones; track zone.id) {                  <mat-card class="zone-card">
                    <mat-card-content>
                      <div class="zone-header">
                        <div class="zone-info">
                          <h4>{{ zone.name }}</h4>
                          <p>{{ zone.regions.join(', ') }}</p>
                          <div class="zone-details">
                            <span><mat-icon>schedule</mat-icon> {{ zone.deliveryTime }} jours</span>
                            <span><mat-icon>attach_money</mat-icon> {{ zone.cost | currency:'FCFA':'symbol':'1.0-0':'fr' }}</span>
                            <span><mat-icon>free_breakfast</mat-icon> Gratuit dès {{ zone.freeShippingThreshold | currency:'FCFA':'symbol':'1.0-0':'fr' }}</span>
                          </div>
                        </div>
                        
                        <div class="zone-status">
                          <mat-chip [ngClass]="zone.isActive ? 'active' : 'inactive'">
                            {{ zone.isActive ? 'Active' : 'Inactive' }}
                          </mat-chip>
                        </div>

                        <div class="zone-actions">
                          <button mat-raised-button (click)="editZone(zone)">
                            <mat-icon>edit</mat-icon>
                            Modifier
                          </button>
                          <button mat-icon-button [matMenuTriggerFor]="zoneMenu">
                            <mat-icon>more_vert</mat-icon>
                          </button>
                          
                          <mat-menu #zoneMenu="matMenu">
                            <button mat-menu-item (click)="duplicateZone(zone)">
                              <mat-icon>content_copy</mat-icon>
                              Dupliquer
                            </button>
                            <button mat-menu-item (click)="toggleZone(zone)">
                              <mat-icon>{{ zone.isActive ? 'pause' : 'play_arrow' }}</mat-icon>
                              {{ zone.isActive ? 'Désactiver' : 'Activer' }}
                            </button>
                            <button mat-menu-item (click)="deleteZone(zone)">
                              <mat-icon>delete</mat-icon>
                              Supprimer
                            </button>
                          </mat-menu>
                        </div>
                      </div>
                    </mat-card-content>
                  </mat-card>
                }
                @empty {
                  <div class="empty-state">
                    <div class="empty-icon"><mat-icon>map</mat-icon></div>
                    <h3>Aucune zone de livraison</h3>
                    <p>Définissez vos zones (ville, région...) avec leurs tarifs et délais de livraison.</p>
                    <button mat-raised-button class="empty-cta" (click)="addDeliveryZone()">
                      <mat-icon>add</mat-icon>
                      Créer une zone
                    </button>
                  </div>
                }
              </div>
            </div>
          </mat-tab>

          <!-- Onglet Retours -->
          <mat-tab label="Retours ({{ returnRequests.length }})">
            <div class="tab-content">
              <div class="returns-list">
                @for (returnRequest of returnRequests; track returnRequest.id) {
                  <mat-card class="return-card" [class.pending]="returnRequest.status === 'pending'" [class.approved]="returnRequest.status === 'approved'">
                    <mat-card-content>
                      <div class="return-header">
                        <div class="return-info">
                          <h4>Retour #{{ returnRequest.id }}</h4>
                          <p>Commande #{{ returnRequest.orderId }} - {{ returnRequest.customer.name }}</p>
                          <div class="return-details">
                            <span><mat-icon>schedule</mat-icon> Demandé le {{ formatDate(returnRequest.requestedDate) }}</span>
                            <span><mat-icon>attach_money</mat-icon> {{ returnRequest.refundAmount | currency:'FCFA':'symbol':'1.0-0':'fr' }}</span>
                            <span><mat-icon>inventory</mat-icon> {{ returnRequest.items.length }} articles</span>
                          </div>
                        </div>
                        
                        <div class="return-status">
                          <mat-chip [ngClass]="'status-' + returnRequest.status">
                            {{ getReturnStatusLabel(returnRequest.status) }}
                          </mat-chip>
                        </div>

                        <div class="return-actions">
                          @if (returnRequest.status === 'pending') {
                            <button mat-raised-button color="primary" (click)="approveReturn(returnRequest)">
                              <mat-icon>check</mat-icon>
                              Approuver
                            </button>
                            <button mat-raised-button (click)="rejectReturn(returnRequest)">
                              <mat-icon>close</mat-icon>
                              Rejeter
                            </button>
                          }
                          <button mat-raised-button (click)="viewReturnDetails(returnRequest)">
                            <mat-icon>visibility</mat-icon>
                            Détails
                          </button>
                        </div>
                      </div>

                      <!-- Raison du retour -->
                      <div class="return-reason">
                        <h5>Raison du retour :</h5>
                        <p>{{ returnRequest.reason }}</p>
                      </div>

                      <!-- Articles concernés -->
                      <div class="return-items">
                        <h5>Articles à retourner :</h5>
                        <div class="items-list">
                          @for (item of returnRequest.items; track item.name) {
                            <div class="item-row">
                              <span class="item-name">{{ item.name }}</span>
                              <span class="item-quantity">x{{ item.quantity }}</span>
                              <span class="item-reason">{{ item.reason }}</span>
                            </div>
                          }
                        </div>
                      </div>
                    </mat-card-content>
                  </mat-card>
                }
                @empty {
                  <div class="empty-state">
                    <div class="empty-icon"><mat-icon>assignment_return</mat-icon></div>
                    <h3>Aucune demande de retour</h3>
                    <p>Bonne nouvelle : aucun client n'a demandé de retour pour le moment.</p>
                  </div>
                }
              </div>
            </div>
          </mat-tab>
        </mat-tab-group>
      </div>
    </div>
  `,
  styles: [`
    .vendor-shipping {
      background: #f8fafc;
      min-height: 100vh;
    }

    .shipping-header {
      background: linear-gradient(135deg, #8B2E2E 0%, #6B1F1F 100%);
      color: white;
      padding: 2rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 1rem;
    }

    .header-content h1 {
      font-size: 2rem;
      margin: 0 0 0.5rem 0;
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }

    .header-content h1 mat-icon {
      font-size: 2rem;
      width: 2rem;
      height: 2rem;
    }

    .header-content p {
      margin: 0;
      opacity: 0.9;
    }

    .header-actions {
      display: flex;
      gap: 1rem;
    }

    .shipping-kpis {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 1.5rem;
      padding: 2rem;
    }

    .kpi-card {
      border-radius: 16px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
      transition: all 0.3s ease;
    }

    .kpi-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 8px 20px rgba(0, 0, 0, 0.15);
    }

    .kpi-header {
      display: flex;
      align-items: center;
      gap: 1rem;
      margin-bottom: 1rem;
    }

    .kpi-icon {
      width: 50px;
      height: 50px;
      background: linear-gradient(135deg, #8B2E2E, #D9744F);
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-size: 1.5rem;
    }

    .kpi-info h3 {
      font-size: 1.1rem;
      margin: 0 0 0.25rem 0;
      color: #1f2937;
    }

    .kpi-info p {
      margin: 0;
      color: #6b7280;
      font-size: 0.9rem;
    }

    .kpi-value {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
    }

    .value {
      font-size: 1.8rem;
      font-weight: 700;
      color: #1f2937;
    }

    .subtitle {
      font-size: 0.8rem;
      color: #6b7280;
    }

    .shipping-content {
      padding: 0 2rem 2rem 2rem;
    }

    .tab-content {
      padding: 1.5rem 0;
    }

    .shipping-tabs ::ng-deep .mat-mdc-tab {
      min-width: 160px;
      font-weight: 600;
    }

    .shipping-tabs ::ng-deep .mdc-tab--active .mdc-tab__text-label {
      color: #8b2e2e !important;
    }

    .shipping-tabs ::ng-deep .mdc-tab-indicator__content--underline {
      border-color: #8b2e2e !important;
    }

    .filters-bar {
      display: flex;
      align-items: center;
      gap: 1rem;
      flex-wrap: wrap;
      background: #fff;
      border: 1px solid #e5e7eb;
      border-radius: 14px;
      padding: 1rem 1.25rem 0.4rem;
      margin-bottom: 1.5rem;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.04);
    }

    .filters-bar .search-field {
      flex: 1;
      min-width: 260px;
    }

    .filters-bar .search-field mat-icon[matPrefix] {
      color: #8b2e2e;
      margin-right: 0.4rem;
    }

    .filters-bar .filter-field {
      width: 220px;
    }

    .empty-state {
      text-align: center;
      padding: 4rem 2rem;
      background: #fff;
      border-radius: 16px;
      border: 2px dashed #e5e7eb;
    }

    .empty-state .empty-icon {
      width: 80px;
      height: 80px;
      margin: 0 auto 1.25rem;
      border-radius: 50%;
      background: linear-gradient(135deg, #fdf2f2, #fae8e8);
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .empty-state .empty-icon mat-icon {
      font-size: 2.2rem;
      width: 2.2rem;
      height: 2.2rem;
      color: #8B2E2E;
    }

    .empty-state h3 {
      margin: 0 0 0.5rem 0;
      color: #1f2937;
      font-size: 1.25rem;
    }

    .empty-state p {
      margin: 0 0 1.5rem 0;
      color: #6b7280;
      line-height: 1.6;
    }

    .empty-state p:last-child {
      margin-bottom: 0;
    }

    .empty-state .empty-cta {
      background: #8B2E2E !important;
      color: #fff !important;
    }

    .shipping-filters {
      display: flex;
      gap: 1rem;
      margin-bottom: 2rem;
      flex-wrap: wrap;
    }

    .search-field {
      flex: 1;
      min-width: 300px;
    }

    .orders-list,
    .carriers-list,
    .zones-list,
    .returns-list {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }

    .order-card,
    .carrier-card,
    .zone-card,
    .return-card {
      border-radius: 16px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
      transition: all 0.3s ease;
    }

    .order-card:hover,
    .carrier-card:hover,
    .zone-card:hover,
    .return-card:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
    }

    .order-card.pending {
      border-left: 4px solid #ff9800;
    }

    .order-card.preparing {
      border-left: 4px solid #2196f3;
    }

    .return-card.pending {
      border-left: 4px solid #ff9800;
    }

    .return-card.approved {
      border-left: 4px solid #4caf50;
    }

    .order-header,
    .carrier-header,
    .zone-header,
    .return-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 1rem;
    }

    .order-info,
    .carrier-info,
    .zone-info,
    .return-info {
      flex: 1;
    }

    .order-info h4,
    .carrier-info h4,
    .zone-info h4,
    .return-info h4 {
      margin: 0 0 0.25rem 0;
      font-size: 1.1rem;
      color: #1f2937;
    }

    .order-info p,
    .carrier-info p,
    .zone-info p,
    .return-info p {
      margin: 0;
      color: #6b7280;
      font-size: 0.9rem;
    }

    .order-details,
    .zone-details,
    .return-details {
      display: flex;
      gap: 1rem;
      margin-top: 0.5rem;
      flex-wrap: wrap;
    }

    .order-details span,
    .zone-details span,
    .return-details span {
      display: flex;
      align-items: center;
      gap: 0.25rem;
      font-size: 0.85rem;
      color: #6b7280;
    }

    .order-status,
    .carrier-status,
    .zone-status,
    .return-status {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 0.5rem;
    }

    .order-status mat-chip,
    .carrier-status mat-chip,
    .zone-status mat-chip,
    .return-status mat-chip {
      font-size: 0.75rem;
      height: 24px;
    }

    .status-pending {
      background: #fef3c7;
      color: #92400e;
    }

    .status-preparing {
      background: #dbeafe;
      color: #1e40af;
    }

    .status-shipped {
      background: #d1fae5;
      color: #065f46;
    }

    .status-in_transit {
      background: #e0e7ff;
      color: #3730a3;
    }

    .status-delivered {
      background: #d1fae5;
      color: #065f46;
    }

    .status-returned {
      background: #fef2f2;
      color: #dc2626;
    }

    .status-cancelled {
      background: #f3f4f6;
      color: #374151;
    }

    .status-approved {
      background: #d1fae5;
      color: #065f46;
    }

    .status-rejected {
      background: #fee2e2;
      color: #991b1b;
    }

    .status-processed {
      background: #e0e7ff;
      color: #3730a3;
    }

    .active {
      background: #d1fae5;
      color: #065f46;
    }

    .inactive {
      background: #f3f4f6;
      color: #374151;
    }

    .tracking-info {
      font-size: 0.8rem;
      color: #6b7280;
    }

    .order-actions,
    .carrier-actions,
    .zone-actions,
    .return-actions {
      display: flex;
      gap: 0.5rem;
      align-items: center;
    }

    .order-items,
    .return-items {
      margin-top: 1rem;
      padding: 1rem;
      background: #f9fafb;
      border-radius: 8px;
    }

    .order-items h5,
    .return-items h5 {
      margin: 0 0 0.5rem 0;
      color: #374151;
      font-size: 0.9rem;
    }

    .items-list {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .item-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0.5rem;
      background: white;
      border-radius: 4px;
      font-size: 0.85rem;
    }

    .item-name {
      flex: 1;
      font-weight: 500;
      color: #1f2937;
    }

    .item-quantity,
    .item-weight,
    .item-value,
    .item-reason {
      margin-left: 1rem;
      color: #6b7280;
    }

    .delivery-address {
      margin-top: 1rem;
      padding: 1rem;
      background: #f9fafb;
      border-radius: 8px;
    }

    .delivery-address h5 {
      margin: 0 0 0.5rem 0;
      color: #374151;
      font-size: 0.9rem;
    }

    .delivery-address p {
      margin: 0;
      color: #6b7280;
      font-size: 0.85rem;
    }

    .carrier-info {
      display: flex;
      align-items: center;
      gap: 1rem;
    }

    .carrier-logo {
      width: 56px;
      height: 56px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: linear-gradient(135deg, #fef3e2, #fde4c8);
    }

    .carrier-logo mat-icon {
      font-size: 1.8rem;
      width: 1.8rem;
      height: 1.8rem;
      color: #d97706;
    }

    .carrier-details h4 {
      margin: 0 0 0.25rem 0;
      font-size: 1.1rem;
      color: #1f2937;
    }

    .carrier-type-label {
      font-size: 0.85rem;
      color: #6b7280;
      margin-bottom: 0.5rem;
    }

    .carrier-contact {
      margin-top: 1rem;
      padding: 1rem;
      background: #f9fafb;
      border-radius: 8px;
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .contact-item {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.9rem;
      color: #374151;
    }

    .contact-item mat-icon {
      font-size: 1.1rem;
      width: 1.1rem;
      height: 1.1rem;
      color: #9ca3af;
    }

    .contact-item.whatsapp mat-icon {
      color: #25d366;
    }

    .contact-item.notes {
      color: #6b7280;
      font-style: italic;
    }

    .empty-carriers {
      text-align: center;
      padding: 2.5rem 1rem;
      color: #6b7280;
    }

    .empty-carriers mat-icon {
      font-size: 3rem;
      width: 3rem;
      height: 3rem;
      color: #d1d5db;
      margin-bottom: 0.5rem;
    }

    .carrier-services {
      margin-top: 1rem;
      padding: 1rem;
      background: #f9fafb;
      border-radius: 8px;
    }

    .carrier-services h5 {
      margin: 0 0 0.5rem 0;
      color: #374151;
      font-size: 0.9rem;
    }

    .services-list {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .service-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0.5rem;
      background: white;
      border-radius: 4px;
    }

    .service-info {
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
    }

    .service-name {
      font-weight: 500;
      color: #1f2937;
      font-size: 0.9rem;
    }

    .service-description {
      color: #6b7280;
      font-size: 0.8rem;
    }

    .service-details {
      display: flex;
      gap: 1rem;
      font-size: 0.8rem;
      color: #6b7280;
    }

    .zone-details {
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
      margin-top: 0.5rem;
    }

    .zone-details span {
      display: flex;
      align-items: center;
      gap: 0.25rem;
      font-size: 0.85rem;
      color: #6b7280;
    }

    .return-reason {
      margin-top: 1rem;
      padding: 1rem;
      background: #f9fafb;
      border-radius: 8px;
    }

    .return-reason h5 {
      margin: 0 0 0.5rem 0;
      color: #374151;
      font-size: 0.9rem;
    }

    .return-reason p {
      margin: 0;
      color: #6b7280;
      font-size: 0.85rem;
    }

    .carriers-header,
    .zones-header {
      display: flex;
      justify-content: flex-end;
      margin-bottom: 2rem;
    }

    @media (max-width: 768px) {
      .shipping-kpis {
        grid-template-columns: 1fr;
      }

      .shipping-filters {
        flex-direction: column;
      }

      .search-field {
        min-width: auto;
      }

      .order-header,
      .carrier-header,
      .zone-header,
      .return-header {
        flex-direction: column;
        align-items: stretch;
        gap: 1rem;
      }

      .order-actions,
      .carrier-actions,
      .zone-actions,
      .return-actions {
        justify-content: center;
      }

      .order-details,
      .zone-details,
      .return-details {
        flex-direction: column;
        gap: 0.5rem;
      }
    }
  `]
})
export class VendorShippingComponent implements OnInit {
  searchQuery: string = '';
  selectedStatus: string = 'all';
  selectedCarrier: string = 'all';

  shippingOrders: ShippingOrder[] = [];

  filteredOrders: ShippingOrder[] = [];

  carriers: Carrier[] = [];

  deliveryZones: DeliveryZone[] = [];

  returnRequests: ReturnRequest[] = [];

  constructor(
    private dialog: MatDialog,
    private snackBar: MatSnackBar,
    private vendorService: VendorService,
    private api: ApiService
  ) {}

  ngOnInit(): void {
    this.loadShippingOrders();
    this.loadShippingMethods();
  }

  loadShippingOrders(): void {
    this.vendorService.getOrders({ limit: 100 }).subscribe({
      next: ({ orders }) => {
        const shippable = (orders as any[]).filter(o =>
          o.payment_status === 'paid' &&
          !['delivered', 'cancelled'].includes(o.status)
        );
        this.shippingOrders = shippable.map(o => this.mapShippingOrder(o));
        this.filterOrders();
      },
      error: () => {
        this.snackBar.open('Erreur lors du chargement des commandes', 'Fermer', { duration: 3000 });
      }
    });
  }

  private mapShippingOrder(o: any): ShippingOrder {
    // Statuts backend -> statuts d'expédition
    const statusMap: { [key: string]: ShippingOrder['status'] } = {
      pending: 'pending', paid: 'pending', confirmed: 'pending',
      processing: 'preparing',
      shipped: 'shipped', in_transit: 'in_transit', out_for_delivery: 'in_transit'
    };
    const addr = o.shipping_address || o.delivery_address || {};
    const items = (o.items || []).map((it: any) => ({
      name: it.product_name,
      quantity: it.quantity,
      weight: parseFloat(it.weight) || 0,
      value: parseFloat(it.price) || 0
    }));
    return {
      id: o.id,
      orderNumber: o.order_number,
      customer: {
        name: o.customer_name || `${o.customer?.first_name || ''} ${o.customer?.last_name || ''}`.trim(),
        email: o.customer_email || o.customer?.email || '',
        phone: o.customer_phone || o.customer?.phone || ''
      },
      address: {
        address_line_1: addr.address_line_1 || addr.address || '',
        city: addr.city || '',
        state: addr.state || '',
        postal_code: addr.postal_code || '',
        country: addr.country || ''
      },
      items,
      carrier: {
        name: o.carrier || '—',
        service: '',
        trackingNumber: o.tracking_number || undefined
      },
      status: statusMap[o.status] || 'pending',
      totalWeight: items.reduce((s: number, it: any) => s + it.weight * it.quantity, 0),
      totalValue: parseFloat(o.total_amount) || 0,
      shippingCost: 0
    };
  }

  loadShippingMethods(): void {
    this.vendorService.getShippingMethods().subscribe({
      next: (response) => {
        if (response && Array.isArray(response.carriers)) {
          this.carriers = response.carriers.map((c: any) => this.mapCarrier(c));
        }
        if (response && Array.isArray(response.zones)) {
          this.deliveryZones = response.zones.map((z: any) => ({
            id: z.id,
            name: z.name,
            regions: z.regions || z.countries || [],
            deliveryTime: z.deliveryTime || z.estimated_days_min || 0,
            cost: z.cost || 0,
            freeShippingThreshold: z.freeShippingThreshold || z.free_shipping_threshold || 0,
            isActive: z.isActive !== false && z.is_active !== false
          }));
        }
      },
      error: (error) => {
        // Pas de données mockées : garder les listes vides
      }
    });
  }

  private mapCarrier(c: any): Carrier {
    return {
      id: c.id,
      name: c.name,
      type: c.type === 'personal' ? 'personal' : 'company',
      phone: c.phone || '',
      whatsapp: c.whatsapp || '',
      email: c.email || '',
      address: c.address || '',
      tracking_url: c.tracking_url || '',
      notes: c.notes || '',
      isActive: c.is_active !== false && c.isActive !== false
    };
  }

  get pendingShipments(): number {
    return this.shippingOrders.filter(order => order.status === 'pending' || order.status === 'preparing').length;
  }

  get shippedToday(): number {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return this.shippingOrders.filter(order => 
      order.shippingDate && 
      order.shippingDate >= today && 
      order.status === 'shipped'
    ).length;
  }

  get averageDeliveryTime(): number {
    // Aucune donnée réelle disponible tant qu'aucune commande n'a été expédiée
    return this.shippingOrders.length === 0 ? 0 : 2.5;
  }

  get pendingReturns(): number {
    return this.returnRequests.filter(request => request.status === 'pending').length;
  }

  filterOrders(): void {
    this.filteredOrders = this.shippingOrders.filter(order => {
      const matchesSearch = order.orderNumber.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
                           order.customer.name.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
                           order.customer.email.toLowerCase().includes(this.searchQuery.toLowerCase());
      const matchesStatus = this.selectedStatus === 'all' || order.status === this.selectedStatus;
      const matchesCarrier = this.selectedCarrier === 'all' || order.carrier.name.toLowerCase().includes(this.selectedCarrier.toLowerCase());
      return matchesSearch && matchesStatus && matchesCarrier;
    });
  }

  getStatusLabel(status: string): string {
    const labels: { [key: string]: string } = {
      'pending': 'En attente',
      'preparing': 'En préparation',
      'shipped': 'Expédiée',
      'in_transit': 'En transit',
      'delivered': 'Livrée',
      'returned': 'Retournée',
      'cancelled': 'Annulée'
    };
    return labels[status] || status;
  }

  getReturnStatusLabel(status: string): string {
    const labels: { [key: string]: string } = {
      'pending': 'En attente',
      'approved': 'Approuvé',
      'rejected': 'Rejeté',
      'processed': 'Traité'
    };
    return labels[status] || status;
  }

  formatDate(timestamp: Date): string {
    return timestamp.toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  }

  prepareOrder(order: ShippingOrder): void {
    this.vendorService.updateOrderStatus(order.id, 'processing').subscribe({
      next: () => {
        order.status = 'preparing';
        this.filterOrders();
        this.snackBar.open(`Commande #${order.orderNumber} en préparation`, 'Fermer', { duration: 3000 });
      },
      error: () => {
        this.snackBar.open('Erreur lors de la mise à jour de la commande', 'Fermer', { duration: 3000 });
      }
    });
  }

  shipOrder(order: ShippingOrder): void {
    this.vendorService.updateOrderStatus(order.id, 'shipped').subscribe({
      next: () => {
        order.status = 'shipped';
        order.shippingDate = new Date();
        this.filterOrders();
        this.snackBar.open(`Commande #${order.orderNumber} expédiée — le client est notifié par email`, 'Fermer', { duration: 4000 });
      },
      error: () => {
        this.snackBar.open('Erreur lors de l\'expédition de la commande', 'Fermer', { duration: 3000 });
      }
    });
  }

  generateLabel(order: ShippingOrder): void {    const dialogRef = this.dialog.open(LabelGeneratorDialogComponent, {
      width: '800px',
      maxHeight: '80vh',
      data: { order }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {        this.snackBar.open('Étiquette générée avec succès', 'Fermer', { duration: 3000 });
        // TODO: Implémenter la génération réelle de l'étiquette
      }
    });
  }

  createShippingLabel(): void {    const dialogRef = this.dialog.open(LabelGeneratorDialogComponent, {
      width: '800px',
      maxHeight: '80vh',
      data: {}
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {        this.snackBar.open('Étiquette créée avec succès', 'Fermer', { duration: 3000 });
        // TODO: Implémenter la création réelle de l'étiquette
      }
    });
  }

  bulkShip(): void {    this.snackBar.open('Fonctionnalité d\'expédition en lot en cours de développement', 'Fermer', { duration: 3000 });
  }

  viewOrderDetails(order: ShippingOrder): void {    this.snackBar.open(`Détails de la commande ${order.orderNumber} - Fonctionnalité en développement`, 'Fermer', { duration: 3000 });
  }

  editOrder(order: ShippingOrder): void {    this.snackBar.open(`Modification de la commande ${order.orderNumber} - Fonctionnalité en développement`, 'Fermer', { duration: 3000 });
  }

  trackOrder(order: ShippingOrder): void {    if (order.carrier.trackingNumber) {
      this.snackBar.open(`Suivi de la commande ${order.orderNumber} - Numéro: ${order.carrier.trackingNumber}`, 'Fermer', { duration: 5000 });
    } else {
      this.snackBar.open('Aucun numéro de suivi disponible pour cette commande', 'Fermer', { duration: 3000 });
    }
  }

  cancelOrder(order: ShippingOrder): void {
    order.status = 'cancelled';
    this.snackBar.open('Commande annulée', 'Fermer', { duration: 3000 });
  }

  addCarrier(): void {
    const dialogRef = this.dialog.open(CarrierConfigDialogComponent, {
      width: '640px',
      data: {}
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.api.post('vendor/shipping/carriers', result).subscribe({
          next: () => {
            this.snackBar.open('✅ Livreur enregistré', 'Fermer', { duration: 3000 });
            this.loadShippingMethods();
          },
          error: (err: any) => {
            this.snackBar.open(err.error?.message || 'Erreur lors de l\'enregistrement', 'Fermer', { duration: 4000 });
          }
        });
      }
    });
  }

  configureCarrier(carrier: Carrier): void {
    this.editCarrier(carrier);
  }

  editCarrier(carrier: Carrier): void {
    const dialogRef = this.dialog.open(CarrierConfigDialogComponent, {
      width: '640px',
      data: {
        carrier: {
          name: carrier.name,
          type: carrier.type,
          phone: carrier.phone,
          whatsapp: carrier.whatsapp,
          email: carrier.email,
          address: carrier.address,
          tracking_url: carrier.tracking_url,
          notes: carrier.notes,
          is_active: carrier.isActive
        }
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.api.put(`vendor/shipping/carriers/${carrier.id}`, result).subscribe({
          next: () => {
            this.snackBar.open('✅ Livreur mis à jour', 'Fermer', { duration: 3000 });
            this.loadShippingMethods();
          },
          error: (err: any) => {
            this.snackBar.open(err.error?.message || 'Erreur lors de la mise à jour', 'Fermer', { duration: 4000 });
          }
        });
      }
    });
  }

  deleteCarrier(carrier: Carrier): void {
    if (!confirm(`Supprimer le livreur « ${carrier.name} » ?`)) return;
    this.api.delete(`vendor/shipping/carriers/${carrier.id}`).subscribe({
      next: () => {
        this.snackBar.open('Livreur supprimé', 'Fermer', { duration: 3000 });
        this.loadShippingMethods();
      },
      error: (err: any) => {
        this.snackBar.open(err.error?.message || 'Erreur lors de la suppression', 'Fermer', { duration: 4000 });
      }
    });
  }

  viewCarrierStats(carrier: Carrier): void {    this.snackBar.open(`Statistiques de ${carrier.name} - Fonctionnalité en développement`, 'Fermer', { duration: 3000 });
  }

  toggleCarrier(carrier: Carrier): void {
    const newState = !carrier.isActive;
    this.api.put(`vendor/shipping/carriers/${carrier.id}`, { is_active: newState }).subscribe({
      next: () => {
        carrier.isActive = newState;
        this.snackBar.open(`Livreur ${newState ? 'activé' : 'désactivé'}`, 'Fermer', { duration: 3000 });
      },
      error: (err: any) => {
        this.snackBar.open(err.error?.message || 'Erreur lors du changement de statut', 'Fermer', { duration: 4000 });
      }
    });
  }

  addDeliveryZone(): void {
    const dialogRef = this.dialog.open(ZoneConfigDialogComponent, {
      width: '800px',
      data: {}
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.api.post('vendor/shipping/zones', result).subscribe({
          next: (res: any) => {
            const zone = res.data?.zone || res.zone;
            if (zone) this.deliveryZones.unshift(zone);
            this.snackBar.open('Zone de livraison créée', 'Fermer', { duration: 3000 });
          },
          error: (err: any) => {
            this.snackBar.open(err.error?.message || 'Erreur lors de la création de la zone', 'Fermer', { duration: 4000 });
          }
        });
      }
    });
  }

  editZone(zone: DeliveryZone): void {
    const dialogRef = this.dialog.open(ZoneConfigDialogComponent, {
      width: '800px',
      data: { zone }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.api.put(`vendor/shipping/zones/${zone.id}`, result).subscribe({
          next: (res: any) => {
            const updated = res.data?.zone || res.zone;
            const idx = this.deliveryZones.findIndex(z => z.id === zone.id);
            if (updated && idx !== -1) this.deliveryZones[idx] = updated;
            this.snackBar.open('Zone mise à jour', 'Fermer', { duration: 3000 });
          },
          error: (err: any) => {
            this.snackBar.open(err.error?.message || 'Erreur lors de la mise à jour de la zone', 'Fermer', { duration: 4000 });
          }
        });
      }
    });
  }

  duplicateZone(zone: DeliveryZone): void {
    const payload = {
      name: `${zone.name} (Copie)`,
      regions: [...zone.regions],
      deliveryTime: zone.deliveryTime,
      cost: zone.cost,
      freeShippingThreshold: zone.freeShippingThreshold,
      isActive: false
    };
    this.api.post('vendor/shipping/zones', payload).subscribe({
      next: (res: any) => {
        const created = res.data?.zone || res.zone;
        if (created) this.deliveryZones.unshift(created);
        this.snackBar.open('Zone dupliquée (inactive par défaut)', 'Fermer', { duration: 3000 });
      },
      error: (err: any) => {
        this.snackBar.open(err.error?.message || 'Erreur lors de la duplication', 'Fermer', { duration: 4000 });
      }
    });
  }

  toggleZone(zone: DeliveryZone): void {
    const newState = !zone.isActive;
    this.api.put(`vendor/shipping/zones/${zone.id}`, { isActive: newState }).subscribe({
      next: () => {
        zone.isActive = newState;
        this.snackBar.open(`Zone ${newState ? 'activée' : 'désactivée'}`, 'Fermer', { duration: 3000 });
      },
      error: (err: any) => {
        this.snackBar.open(err.error?.message || 'Erreur lors du changement de statut', 'Fermer', { duration: 4000 });
      }
    });
  }

  deleteZone(zone: DeliveryZone): void {
    const ref = this.snackBar.open(`Supprimer la zone « ${zone.name} » ?`, 'Supprimer', { duration: 5000 });
    ref.onAction().subscribe(() => {
      this.api.delete(`vendor/shipping/zones/${zone.id}`).subscribe({
        next: () => {
          this.deliveryZones = this.deliveryZones.filter(z => z.id !== zone.id);
          this.snackBar.open('Zone supprimée', 'Fermer', { duration: 3000 });
        },
        error: (err: any) => {
          this.snackBar.open(err.error?.message || 'Erreur lors de la suppression', 'Fermer', { duration: 4000 });
        }
      });
    });
  }

  approveReturn(returnRequest: ReturnRequest): void {
    returnRequest.status = 'approved';
    this.snackBar.open('Retour approuvé', 'Fermer', { duration: 3000 });
  }

  rejectReturn(returnRequest: ReturnRequest): void {
    returnRequest.status = 'rejected';
    this.snackBar.open('Retour rejeté', 'Fermer', { duration: 3000 });
  }

  viewReturnDetails(returnRequest: ReturnRequest): void {    // Logique pour afficher les détails du retour
  }

  openSettings(): void {    const dialogRef = this.dialog.open(ShippingSettingsDialogComponent, {
      width: '700px',
      maxHeight: '80vh',
      data: {}
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {        this.snackBar.open('Paramètres sauvegardés avec succès', 'Fermer', { duration: 3000 });
        // TODO: Sauvegarder les paramètres via l'API
      }
    });
  }

  // Méthodes utilitaires
  getStatusColor(status: string): string {
    const colors: { [key: string]: string } = {
      'pending': 'warn',
      'preparing': 'accent',
      'shipped': 'primary',
      'in_transit': 'primary',
      'delivered': 'primary',
      'returned': 'warn',
      'cancelled': 'warn'
    };
    return colors[status] || 'primary';
  }

  getCarrierIcon(carrierName: string): string {
    const icons: { [key: string]: string } = {
      'DHL': 'local_shipping',
      'FedEx': 'flight',
      'UPS': 'truck',
      'Poste': 'mail',
      'Express': 'speed'
    };
    return icons[carrierName] || 'local_shipping';
  }

  calculateShippingCost(weight: number, distance: number, value: number, zone: string): number {
    // Logique de calcul des frais de livraison
    const baseRate = this.getBaseRate(zone);
    const weightRate = weight * 0.5; // 0.5 FCFA par gramme
    const distanceRate = distance * 0.1; // 0.1 FCFA par km
    const valueRate = value * 0.02; // 2% de la valeur
    
    return Math.max(baseRate + weightRate + distanceRate + valueRate, 200); // Minimum 200 FCFA
  }

  getBaseRate(zone: string): number {
    const rates: { [key: string]: number } = {
      'lome_center': 0,
      'lome_suburb': 500,
      'kara_center': 1500,
      'sokode_center': 2000,
      'other_cities': 3000
    };
    return rates[zone] || 3000;
  }

  getEstimatedDelivery(distance: number, carrier: string): number {
    // Estimation en jours
    const baseDays = Math.ceil(distance / 100); // 100km par jour
    const carrierMultiplier = this.getCarrierSpeed(carrier);
    return Math.max(1, Math.ceil(baseDays * carrierMultiplier));
  }

  getCarrierSpeed(carrier: string): number {
    const speeds: { [key: string]: number } = {
      'DHL': 0.8,
      'FedEx': 0.9,
      'UPS': 1.0,
      'Poste': 1.5,
      'Express': 0.7
    };
    return speeds[carrier] || 1.0;
  }

  formatWeight(weight: number): string {
    if (weight < 1000) {
      return `${weight}g`;
    } else {
      return `${(weight / 1000).toFixed(1)}kg`;
    }
  }

  formatDistance(distance: number): string {
    if (distance < 1) {
      return `${Math.round(distance * 1000)}m`;
    } else {
      return `${distance.toFixed(1)}km`;
    }
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'XOF',
      minimumFractionDigits: 0
    }).format(amount);
  }

  getRelativeTime(date: Date): string {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor(diff / (1000 * 60));

    if (days > 0) return `Il y a ${days} jour${days > 1 ? 's' : ''}`;
    if (hours > 0) return `Il y a ${hours} heure${hours > 1 ? 's' : ''}`;
    if (minutes > 0) return `Il y a ${minutes} minute${minutes > 1 ? 's' : ''}`;
    return 'À l\'instant';
  }
}

