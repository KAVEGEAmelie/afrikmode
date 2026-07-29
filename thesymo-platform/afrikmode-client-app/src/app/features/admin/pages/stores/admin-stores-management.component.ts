import { Component, OnInit } from '@angular/core';
import { CommonModule, NgIf } from '@angular/common';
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
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup } from '@angular/forms';
import { AdminService } from '../../../../core/services/admin.service';
import { ToastService } from '../../../../core/services/toast.service';
import { SafeImagePipe } from '../../../../core/pipes/safe-image.pipe';

export interface Store {
  id: string;
  name: string;
  slug: string;
  description: string;
  logo?: string;
  banner?: string;
  owner: {
    id: string;
    name: string;
    email: string;
  };
  status: 'pending' | 'active' | 'suspended' | 'rejected';
  isVerified: boolean;
  isFeatured: boolean;
  rating: number;
  totalReviews: number;
  totalProducts: number;
  totalSales: number;
  revenue: number;
  address: {
    street: string;
    city: string;
    country: string;
    postalCode: string;
  };
  contact: {
    phone: string;
    email: string;
    website?: string;
  };
  settings: {
    currency: string;
    language: string;
    timezone: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

export interface StoreStats {
  total: number;
  active: number;
  pending: number;
  suspended: number;
  verified: number;
  featured: number;
  totalRevenue: number;
  totalProducts: number;
}

@Component({
  selector: 'app-admin-stores-management',
  standalone: true,
  imports: [
    CommonModule,
    NgIf,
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
    FormsModule,
    ReactiveFormsModule,
    SafeImagePipe
  ],
  template: `
    <div class="stores-management">
      <!-- Header -->
      <div class="page-header">
        <div class="header-left">
          <h1>Gestion des Boutiques</h1>
          <p>Gérez toutes les boutiques de la marketplace</p>
        </div>
        <div class="header-right">
          <button mat-raised-button color="primary" (click)="refresh()">
            <mat-icon>refresh</mat-icon>
            Actualiser
          </button>
        </div>
      </div>

      <!-- Stats Cards -->
      <div class="stats-cards">
        <mat-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon total">
              <mat-icon>store</mat-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ storeStats.total }}</div>
              <div class="stat-label">Total boutiques</div>
            </div>
          </div>
        </mat-card>

        <mat-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon active">
              <mat-icon>check_circle</mat-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ storeStats.active }}</div>
              <div class="stat-label">Actives</div>
            </div>
          </div>
        </mat-card>

        <mat-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon pending">
              <mat-icon>pending</mat-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ storeStats.pending }}</div>
              <div class="stat-label">En attente</div>
            </div>
          </div>
        </mat-card>

        <mat-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon verified">
              <mat-icon>verified</mat-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ storeStats.verified }}</div>
              <div class="stat-label">Vérifiées</div>
            </div>
          </div>
        </mat-card>

        <mat-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon revenue">
              <mat-icon>account_balance_wallet</mat-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ formatCurrency(storeStats.totalRevenue) }}</div>
              <div class="stat-label">Revenus totaux</div>
            </div>
          </div>
        </mat-card>

        <mat-card class="stat-card">
          <div class="stat-content">
            <div class="stat-icon products">
              <mat-icon>inventory</mat-icon>
            </div>
            <div class="stat-info">
              <div class="stat-value">{{ storeStats.totalProducts }}</div>
              <div class="stat-label">Produits totaux</div>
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
              <input matInput [(ngModel)]="searchTerm" (input)="applyFilters()" placeholder="Nom, propriétaire, ville...">
              <mat-icon matSuffix>search</mat-icon>
            </mat-form-field>

            <mat-form-field appearance="outline" class="status-field">
              <mat-label>Statut</mat-label>
              <mat-select [(ngModel)]="selectedStatus" (selectionChange)="applyFilters()">
                <mat-option value="">Tous les statuts</mat-option>
                <mat-option value="active">Actif</mat-option>
                <mat-option value="pending">En attente</mat-option>
                <mat-option value="suspended">Suspendu</mat-option>
                <mat-option value="rejected">Rejeté</mat-option>
              </mat-select>
            </mat-form-field>

            <mat-form-field appearance="outline" class="verification-field">
              <mat-label>Vérification</mat-label>
              <mat-select [(ngModel)]="selectedVerification" (selectionChange)="applyFilters()">
                <mat-option value="">Toutes</mat-option>
                <mat-option value="verified">Vérifiées</mat-option>
                <mat-option value="unverified">Non vérifiées</mat-option>
              </mat-select>
            </mat-form-field>

            <button mat-button (click)="clearFilters()">
              <mat-icon>clear</mat-icon>
              Effacer
            </button>
          </div>
        </mat-card-content>
      </mat-card>

      <!-- Stores Table -->
      <mat-card class="table-card">
        <mat-card-content>
          <div class="table-container">
            <table mat-table [dataSource]="filteredStores" matSort class="stores-table">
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

              <!-- Store Column -->
              <ng-container matColumnDef="store">
                <th mat-header-cell *matHeaderCellDef mat-sort-header>Boutique</th>
                <td mat-cell *matCellDef="let store">
                  <div class="store-info">
                    <div class="store-logo">
                      <img *ngIf="store.logo" [src]="store.logo | safeImage: 'store'" [alt]="store.name">
                      <mat-icon *ngIf="!store.logo">store</mat-icon>
                    </div>
                    <div class="store-details">
                      <div class="store-name">{{ store.name }}</div>
                      <div class="store-owner">Propriétaire: {{ store.owner.name }}</div>
                      <div class="store-location">{{ store.address.city }}, {{ store.address.country }}</div>
                    </div>
                  </div>
                </td>
              </ng-container>

              <!-- Status Column -->
              <ng-container matColumnDef="status">
                <th mat-header-cell *matHeaderCellDef mat-sort-header>Statut</th>
                <td mat-cell *matCellDef="let store">
                  <mat-chip [ngClass]="'status-' + store.status">
                    {{ getStatusLabel(store.status) }}
                  </mat-chip>
                </td>
              </ng-container>

              <!-- Verification Column -->
              <ng-container matColumnDef="verification">
                <th mat-header-cell *matHeaderCellDef>Vérification</th>
                <td mat-cell *matCellDef="let store">
                  <div class="verification-badges">
                    <mat-chip *ngIf="store.isVerified" class="verified">
                      <mat-icon>verified</mat-icon>
                      Vérifiée
                    </mat-chip>
                    <mat-chip *ngIf="store.isFeatured" class="featured">
                      <mat-icon>star</mat-icon>
                      En vedette
                    </mat-chip>
                  </div>
                </td>
              </ng-container>

              <!-- Stats Column -->
              <ng-container matColumnDef="stats">
                <th mat-header-cell *matHeaderCellDef>Statistiques</th>
                <td mat-cell *matCellDef="let store">
                  <div class="store-stats">
                    <div class="stat-item">
                      <mat-icon>inventory</mat-icon>
                      <span>{{ store.totalProducts }} produits</span>
                    </div>
                    <div class="stat-item">
                      <mat-icon>star</mat-icon>
                      <span>{{ store.rating }}/5 ({{ store.totalReviews }})</span>
                    </div>
                    <div class="stat-item">
                      <mat-icon>account_balance_wallet</mat-icon>
                      <span>{{ formatCurrency(store.revenue) }}</span>
                    </div>
                  </div>
                </td>
              </ng-container>

              <!-- Created At Column -->
              <ng-container matColumnDef="createdAt">
                <th mat-header-cell *matHeaderCellDef mat-sort-header>Créée le</th>
                <td mat-cell *matCellDef="let store">
                  {{ store.createdAt | date:'short' }}
                </td>
              </ng-container>

              <!-- Actions Column -->
              <ng-container matColumnDef="actions">
                <th mat-header-cell *matHeaderCellDef>Actions</th>
                <td mat-cell *matCellDef="let store">
                  <button mat-icon-button [matMenuTriggerFor]="storeMenu">
                    <mat-icon>more_vert</mat-icon>
                  </button>
                  <mat-menu #storeMenu="matMenu">
                    <button mat-menu-item (click)="viewStore(store)">
                      <mat-icon>visibility</mat-icon>
                      <span>Voir détails</span>
                    </button>
                    <button mat-menu-item (click)="openPublicStore(store)">
                      <mat-icon>open_in_new</mat-icon>
                      <span>Voir la boutique publique</span>
                    </button>
                    <mat-divider></mat-divider>
                    <button mat-menu-item (click)="toggleStoreStatus(store)">
                      <mat-icon>{{ store.status === 'active' ? 'block' : 'check_circle' }}</mat-icon>
                      <span>{{ store.status === 'active' ? 'Suspendre' : 'Activer' }}</span>
                    </button>
                    <button mat-menu-item (click)="toggleVerification(store)">
                      <mat-icon>{{ store.isVerified ? 'cancel' : 'verified' }}</mat-icon>
                      <span>{{ store.isVerified ? 'Retirer la vérification' : 'Vérifier' }}</span>
                    </button>
                  </mat-menu>
                </td>
              </ng-container>

              <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
              <tr mat-row *matRowDef="let row; columns: displayedColumns;" 
                  (click)="viewStore(row)" class="clickable-row"></tr>
            </table>

            <mat-paginator [pageSizeOptions]="[10, 25, 50, 100]" 
                           showFirstLastButtons
                           [length]="totalStores"
                           [pageSize]="pageSize"
                           (page)="onPageChange($event)">
            </mat-paginator>
          </div>
        </mat-card-content>
      </mat-card>

      <!-- Modale détails boutique -->
      @if (selectedStore) {
        <div class="store-modal-overlay" (click)="closeStoreDetails()">
          <div class="store-modal" (click)="$event.stopPropagation()">
            <!-- Bandeau -->
            <div class="store-modal-hero">
              <button class="modal-close" (click)="closeStoreDetails()" aria-label="Fermer">
                <mat-icon>close</mat-icon>
              </button>
              <div class="hero-logo">
                <img *ngIf="selectedStore.logo" [src]="selectedStore.logo | safeImage: 'store'" [alt]="selectedStore.name">
                <mat-icon *ngIf="!selectedStore.logo">storefront</mat-icon>
              </div>
              <div class="hero-info">
                <h2>{{ selectedStore.name }}</h2>
                <p class="hero-owner">
                  <mat-icon>person</mat-icon>
                  {{ selectedStore.owner.name }}
                </p>
                <div class="hero-badges">
                  <span class="badge" [ngClass]="'badge-' + selectedStore.status">{{ getStatusLabel(selectedStore.status) }}</span>
                  <span class="badge badge-verified" *ngIf="selectedStore.isVerified">
                    <mat-icon>verified</mat-icon> Vérifiée
                  </span>
                </div>
              </div>
            </div>

            <!-- Tuiles statistiques -->
            <div class="store-modal-stats">
              <div class="stat-tile">
                <mat-icon>inventory_2</mat-icon>
                <strong>{{ selectedStore.totalProducts }}</strong>
                <span>Produits</span>
              </div>
              <div class="stat-tile">
                <mat-icon>star</mat-icon>
                <strong>{{ selectedStore.rating }}/5</strong>
                <span>{{ selectedStore.totalReviews }} avis</span>
              </div>
              <div class="stat-tile">
                <mat-icon>shopping_cart</mat-icon>
                <strong>{{ selectedStore.totalSales }}</strong>
                <span>Commandes</span>
              </div>
              <div class="stat-tile highlight">
                <mat-icon>account_balance_wallet</mat-icon>
                <strong>{{ formatCurrency(selectedStore.revenue) }}</strong>
                <span>Revenus</span>
              </div>
            </div>

            <!-- Informations -->
            <div class="store-modal-body">
              <div class="info-section" *ngIf="selectedStore.description">
                <h3><mat-icon>notes</mat-icon> Description</h3>
                <p>{{ selectedStore.description }}</p>
              </div>
              <div class="info-grid">
                <div class="info-section">
                  <h3><mat-icon>contact_mail</mat-icon> Contact</h3>
                  <p *ngIf="selectedStore.contact.email"><mat-icon>email</mat-icon> {{ selectedStore.contact.email }}</p>
                  <p *ngIf="selectedStore.contact.phone"><mat-icon>phone</mat-icon> {{ selectedStore.contact.phone }}</p>
                  <p *ngIf="selectedStore.contact.website"><mat-icon>language</mat-icon> {{ selectedStore.contact.website }}</p>
                  <p *ngIf="!selectedStore.contact.email && !selectedStore.contact.phone && !selectedStore.contact.website" class="muted">Aucune information de contact</p>
                </div>
                <div class="info-section">
                  <h3><mat-icon>location_on</mat-icon> Localisation</h3>
                  <p *ngIf="selectedStore.address.street">{{ selectedStore.address.street }}</p>
                  <p>{{ selectedStore.address.city }}<span *ngIf="selectedStore.address.country">, {{ selectedStore.address.country }}</span></p>
                </div>
              </div>
              <div class="info-dates">
                <span><mat-icon>event</mat-icon> Créée le {{ selectedStore.createdAt | date:'dd/MM/yyyy' }}</span>
                <span><mat-icon>update</mat-icon> Mise à jour le {{ selectedStore.updatedAt | date:'dd/MM/yyyy' }}</span>
              </div>
            </div>

            <!-- Actions -->
            <div class="store-modal-actions">
              <button mat-stroked-button (click)="openPublicStore(selectedStore)">
                <mat-icon>open_in_new</mat-icon>
                Voir la boutique
              </button>
              <button mat-stroked-button (click)="toggleVerification(selectedStore)">
                <mat-icon>{{ selectedStore.isVerified ? 'cancel' : 'verified' }}</mat-icon>
                {{ selectedStore.isVerified ? 'Retirer la vérification' : 'Vérifier' }}
              </button>
              <button mat-stroked-button class="warn-btn" (click)="toggleStoreStatus(selectedStore)">
                <mat-icon>{{ selectedStore.status === 'active' ? 'block' : 'check_circle' }}</mat-icon>
                {{ selectedStore.status === 'active' ? 'Suspendre' : 'Activer' }}
              </button>
              <button mat-raised-button color="primary" (click)="closeStoreDetails()">Fermer</button>
            </div>
          </div>
        </div>
      }
    </div>
  `,
  styleUrls: ['./admin-stores-management.component.scss']
})
export class AdminStoresManagementComponent implements OnInit {
  displayedColumns: string[] = ['select', 'store', 'status', 'verification', 'stats', 'createdAt', 'actions'];
  stores: Store[] = [];
  filteredStores: Store[] = [];
  storeStats: StoreStats = {
    total: 0,
    active: 0,
    pending: 0,
    suspended: 0,
    verified: 0,
    featured: 0,
    totalRevenue: 0,
    totalProducts: 0
  };

  // Filters
  searchTerm: string = '';
  selectedStatus: string = '';
  selectedVerification: string = '';

  // Pagination
  pageSize: number = 25;
  totalStores: number = 0;
  currentPage: number = 0;

  // Selection
  selection = new Set<Store>();

  loading = true;

  constructor(
    private fb: FormBuilder,
    private adminService: AdminService,
    private toastService: ToastService
  ) {}

  ngOnInit(): void {
    this.loadStores();
    this.loadStoreStats();
  }

  private loadStoreStats(): void {
    this.adminService.getStoreStats().subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.storeStats = {
            total: response.data.total || 0,
            active: response.data.active || 0,
            pending: response.data.pending || 0,
            suspended: 0, // Pas dans la réponse, on le calcule depuis les stores
            verified: response.data.active || 0, // Approximatif
            featured: 0, // Pas dans la réponse
            totalRevenue: 0, // Pas dans la réponse
            totalProducts: 0 // Pas dans la réponse
          };
        }
      },
      error: (error: any) => {
        console.error('Erreur chargement stats boutiques:', error);
      }
    });
  }

  private loadStores(): void {
    this.loading = true;

    // Charger les boutiques depuis le backend (toutes, pas seulement en attente)
    this.adminService.getStoreRequests({
      status: 'all',
      page: 1,
      limit: 1000,
      sortBy: 'created_at',
      sortOrder: 'desc'
    }).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          // Transformer les données du backend en format Store
          this.stores = response.data.map((store: any) => this.mapBackendStoreToStore(store));
          this.filteredStores = [...this.stores];
          this.calculateStats();
          this.loading = false;
        } else {
          this.toastService.error('Erreur lors du chargement des boutiques');
          this.loading = false;
        }
      },
      error: (error: any) => {
        console.error('Erreur chargement boutiques:', error);
        this.toastService.error('Erreur lors du chargement des boutiques');
        this.loading = false;
      }
    });
  }

  private mapBackendStoreToStore(backendStore: any): Store {
    return {
      id: backendStore.id,
      name: backendStore.business_name || backendStore.name,
      slug: backendStore.slug || backendStore.id,
      description: backendStore.description || '',
      logo: backendStore.logo,
      banner: backendStore.banner,
      owner: {
        id: backendStore.owner_id || '',
        name: backendStore.vendor_name || '',
        email: backendStore.email || ''
      },
      status: this.mapBackendStatusToStatus(backendStore.status),
      isVerified: backendStore.is_verified || false,
      isFeatured: backendStore.is_featured || false,
      rating: backendStore.rating || 0,
      totalReviews: backendStore.total_reviews || 0,
      totalProducts: backendStore.total_products || 0,
      totalSales: backendStore.total_sales || 0,
      revenue: backendStore.revenue || 0,
      address: {
        street: backendStore.address || '',
        city: backendStore.city || '',
        country: backendStore.country || '',
        postalCode: backendStore.postal_code || ''
      },
      contact: {
        phone: backendStore.phone || '',
        email: backendStore.email || '',
        website: backendStore.website
      },
      settings: {
        currency: backendStore.currency || 'XOF',
        language: backendStore.language || 'fr',
        timezone: backendStore.timezone || 'Africa/Lome'
      },
      createdAt: this.parseDate(backendStore.submitted_at || backendStore.created_at),
      updatedAt: this.parseDate(backendStore.updated_at || backendStore.created_at)
    };
  }

  private parseDate(dateValue: any): Date {
    if (!dateValue) return new Date();
    if (dateValue instanceof Date) {
      return isNaN(dateValue.getTime()) ? new Date() : dateValue;
    }
    if (typeof dateValue === 'string') {
      const date = new Date(dateValue);
      return isNaN(date.getTime()) ? new Date() : date;
    }
    return new Date();
  }

  private mapBackendStatusToStatus(backendStatus: string): 'pending' | 'active' | 'suspended' | 'rejected' {
    const status = (backendStatus || '').toLowerCase();
    if (status === 'active' || status === 'approved') return 'active';
    if (status === 'suspended') return 'suspended';
    if (status === 'rejected') return 'rejected';
    return 'pending';
  }

  private calculateStats(): void {
    this.storeStats = {
      total: this.stores.length,
      active: this.stores.filter(s => s.status === 'active').length,
      pending: this.stores.filter(s => s.status === 'pending').length,
      suspended: this.stores.filter(s => s.status === 'suspended').length,
      verified: this.stores.filter(s => s.isVerified).length,
      featured: this.stores.filter(s => s.isFeatured).length,
      totalRevenue: this.stores.reduce((sum, s) => sum + s.revenue, 0),
      totalProducts: this.stores.reduce((sum, s) => sum + s.totalProducts, 0)
    };
  }

  applyFilters(): void {
    this.filteredStores = this.stores.filter(store => {
      const matchesSearch = !this.searchTerm || 
        store.name.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        store.owner.name.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        store.address.city.toLowerCase().includes(this.searchTerm.toLowerCase());
      
      const matchesStatus = !this.selectedStatus || store.status === this.selectedStatus;
      
      const matchesVerification = !this.selectedVerification || 
        (this.selectedVerification === 'verified' && store.isVerified) ||
        (this.selectedVerification === 'unverified' && !store.isVerified);
      
      return matchesSearch && matchesStatus && matchesVerification;
    });
    
    this.totalStores = this.filteredStores.length;
  }

  clearFilters(): void {
    this.searchTerm = '';
    this.selectedStatus = '';
    this.selectedVerification = '';
    this.applyFilters();
  }

  onPageChange(event: any): void {
    this.currentPage = event.pageIndex;
    this.pageSize = event.pageSize;
  }

  masterToggle(): void {
    if (this.isAllSelected()) {
      this.selection.clear();
    } else {
      this.filteredStores.forEach(store => this.selection.add(store));
    }
  }

  isAllSelected(): boolean {
    return this.selection.size === this.filteredStores.length;
  }

  hasValue(): boolean {
    return this.selection.size > 0;
  }

  toggle(store: Store): void {
    if (this.selection.has(store)) {
      this.selection.delete(store);
    } else {
      this.selection.add(store);
    }
  }

  isSelected(store: Store): boolean {
    return this.selection.has(store);
  }

  getStatusLabel(status: string): string {
    const labels: { [key: string]: string } = {
      'active': 'Actif',
      'pending': 'En attente',
      'suspended': 'Suspendu',
      'rejected': 'Rejeté'
    };
    return labels[status] || status;
  }

  formatCurrency(value: number): string {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'XOF',
      minimumFractionDigits: 0
    }).format(value);
  }

  openAddStoreDialog(): void {
    console.log('Ouvrir dialog ajout boutique');
  }

  selectedStore: Store | null = null;

  refresh(): void {
    this.loadStores();
    this.loadStoreStats();
    this.toastService.success('Liste des boutiques actualisée');
  }

  viewStore(store: Store): void {
    this.selectedStore = store;
  }

  closeStoreDetails(): void {
    this.selectedStore = null;
  }

  openPublicStore(store: Store): void {
    window.open(`/boutique/${store.slug}`, '_blank');
  }

  toggleStoreStatus(store: Store): void {
    const newStatus = store.status === 'active' ? 'suspended' : 'active';
    this.adminService.updateStoreStatus(store.id, newStatus).subscribe({
      next: () => {
        store.status = newStatus as any;
        this.calculateStats();
        this.toastService.success(newStatus === 'suspended'
          ? `Boutique « ${store.name} » suspendue`
          : `Boutique « ${store.name} » activée`);
      },
      error: (err: any) => {
        console.error('Erreur changement statut boutique:', err);
        this.toastService.error(err?.error?.message || 'Erreur lors du changement de statut');
      }
    });
  }

  toggleVerification(store: Store): void {
    const newValue = !store.isVerified;
    this.adminService.updateStoreVerification(store.id, newValue).subscribe({
      next: () => {
        store.isVerified = newValue;
        this.calculateStats();
        this.toastService.success(newValue
          ? `Boutique « ${store.name} » vérifiée`
          : `Vérification retirée pour « ${store.name} »`);
      },
      error: (err: any) => {
        console.error('Erreur vérification boutique:', err);
        this.toastService.error(err?.error?.message || 'Erreur lors de la mise à jour de la vérification');
      }
    });
  }

  editStore(store: Store): void {
    console.log('Modifier boutique:', store);
  }

  viewStoreAnalytics(store: Store): void {
    console.log('Voir analytics boutique:', store);
  }

  deleteStore(store: Store): void {
    console.log('Supprimer boutique:', store);
  }
}




































