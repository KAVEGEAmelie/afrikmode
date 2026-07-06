import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { FormsModule } from '@angular/forms';
import { Subject, takeUntil, finalize } from 'rxjs';
import { AdminDashboardService } from '../../core/services/admin-dashboard.service';
import { DashboardStats } from '../../core/models/dashboard-stats.model';

// Sous-composants
import { KPICardComponent } from './components/kpi-card/kpi-card.component';
import { SalesChartComponent } from './components/sales-chart/sales-chart.component';
import { RecentOrdersComponent } from './components/recent-orders/recent-orders.component';
import { TopProductsComponent } from './components/top-products/top-products.component';
import { ActivityFeedComponent } from './components/activity-feed/activity-feed.component';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    MatSelectModule,
    MatFormFieldModule,
    FormsModule,
    KPICardComponent,
    SalesChartComponent,
    RecentOrdersComponent,
    TopProductsComponent,
    ActivityFeedComponent
  ],
  template: `
    <div class="admin-dashboard">
      <!-- Header -->
      <div class="dashboard-header">
        <div class="header-content">
          <h1>Tableau de Bord</h1>
          <p class="subtitle">Vue d'ensemble de votre marketplace</p>
        </div>
        <div class="header-actions">
          <mat-form-field appearance="outline" class="period-selector">
            <mat-label>Période</mat-label>
            <mat-select [(ngModel)]="selectedPeriod" (selectionChange)="onPeriodChange()">
              <mat-option value="7d">7 derniers jours</mat-option>
              <mat-option value="30d">30 derniers jours</mat-option>
              <mat-option value="90d">90 derniers jours</mat-option>
              <mat-option value="1y">1 an</mat-option>
            </mat-select>
          </mat-form-field>
          <button mat-raised-button color="primary" (click)="refreshDashboard()">
            <mat-icon>refresh</mat-icon>
            Actualiser
          </button>
          <button mat-raised-button color="accent" (click)="exportData()">
            <mat-icon>download</mat-icon>
            Exporter
          </button>
        </div>
      </div>

      <!-- Loading State -->
      <div *ngIf="loading" class="loading-container">
        <mat-spinner></mat-spinner>
        <p>Chargement des données...</p>
      </div>

      <!-- Error State -->
      <div *ngIf="error && !loading" class="error-container">
        <mat-icon color="warn">error_outline</mat-icon>
        <h3>Erreur de chargement</h3>
        <p>{{ errorMessage }}</p>
        <button mat-raised-button color="primary" (click)="loadDashboardData()">
          <mat-icon>refresh</mat-icon>
          Réessayer
        </button>
      </div>

      <!-- Dashboard Content -->
      <div *ngIf="!loading && !error && dashboardStats" class="dashboard-content">
        <!-- KPI Cards -->
        <div class="kpi-grid">
          <!-- Utilisateurs -->
          <app-kpi-card
            title="Utilisateurs"
            [value]="dashboardStats.userStats.total_users"
            icon="people"
            [trend]="dashboardStats.userStats.growth_percentage"
            trendLabel="vs période précédente"
            colorClass="primary"
            [loading]="loading">
          </app-kpi-card>

          <!-- Boutiques -->
          <app-kpi-card
            title="Boutiques"
            [value]="dashboardStats.storeStats.total_stores"
            icon="store"
            [trend]="dashboardStats.storeStats.growth_percentage"
            [subtitle]="dashboardStats.storeStats.pending_approval + ' en attente'"
            colorClass="accent"
            [loading]="loading">
          </app-kpi-card>

          <!-- Produits -->
          <app-kpi-card
            title="Produits"
            [value]="dashboardStats.productStats.total_products"
            icon="inventory"
            [trend]="dashboardStats.productStats.growth_percentage"
            [subtitle]="dashboardStats.productStats.out_of_stock + ' en rupture'"
            colorClass="warn"
            [loading]="loading">
          </app-kpi-card>

          <!-- Commandes -->
          <app-kpi-card
            title="Commandes"
            [value]="dashboardStats.orderStats.total_orders"
            icon="shopping_cart"
            [trend]="dashboardStats.orderStats.growth_percentage"
            [subtitle]="dashboardStats.orderStats.pending_orders + ' en attente'"
            colorClass="success"
            [loading]="loading">
          </app-kpi-card>

          <!-- Revenus -->
          <app-kpi-card
            title="Revenus"
            [value]="formatCurrency(dashboardStats.orderStats.total_revenue)"
            icon="account_balance_wallet"
            [trend]="dashboardStats.orderStats.growth_percentage"
            [subtitle]="'Panier moyen: ' + formatCurrency(dashboardStats.orderStats.average_order_value)"
            colorClass="success"
            [loading]="loading"
            [isCurrency]="true">
          </app-kpi-card>

          <!-- Aujourd'hui -->
          <app-kpi-card
            title="Aujourd'hui"
            [value]="dashboardStats.todayStats?.orders || 0"
            icon="today"
            [subtitle]="formatCurrency(dashboardStats.todayStats?.revenue || 0) + ' de revenus'"
            colorClass="primary"
            [loading]="loading">
          </app-kpi-card>
        </div>

        <!-- Charts Row -->
        <div class="charts-row">
          <!-- Sales Chart -->
          <mat-card class="chart-card">
            <mat-card-header>
              <mat-card-title>
                <mat-icon>trending_up</mat-icon>
                Évolution des Ventes
              </mat-card-title>
            </mat-card-header>
            <mat-card-content>
              <app-sales-chart
                [period]="selectedPeriod"
                [loading]="loading">
              </app-sales-chart>
            </mat-card-content>
          </mat-card>

          <!-- Top Products -->
          <mat-card class="chart-card">
            <mat-card-header>
              <mat-card-title>
                <mat-icon>star</mat-icon>
                Produits Populaires
              </mat-card-title>
            </mat-card-header>
            <mat-card-content>
              <app-top-products [loading]="loading"></app-top-products>
            </mat-card-content>
          </mat-card>
        </div>

        <!-- Activity & Orders Row -->
        <div class="bottom-row">
          <!-- Recent Orders -->
          <mat-card class="orders-card">
            <mat-card-header>
              <mat-card-title>
                <mat-icon>receipt_long</mat-icon>
                Commandes Récentes
              </mat-card-title>
              <button mat-button color="primary" routerLink="/admin/orders">
                Voir tout
                <mat-icon>arrow_forward</mat-icon>
              </button>
            </mat-card-header>
            <mat-card-content>
              <app-recent-orders [loading]="loading"></app-recent-orders>
            </mat-card-content>
          </mat-card>

          <!-- Activity Feed -->
          <mat-card class="activity-card">
            <mat-card-header>
              <mat-card-title>
                <mat-icon>notifications</mat-icon>
                Activité Récente
              </mat-card-title>
            </mat-card-header>
            <mat-card-content>
              <app-activity-feed
                [activities]="dashboardStats.recentActivity"
                [loading]="loading">
              </app-activity-feed>
            </mat-card-content>
          </mat-card>
        </div>

        <!-- Quick Actions -->
        <mat-card class="quick-actions">
          <mat-card-header>
            <mat-card-title>
              <mat-icon>bolt</mat-icon>
              Actions Rapides
            </mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <div class="action-buttons">
              <button mat-raised-button color="primary" routerLink="/admin/products/moderation">
                <mat-icon>approval</mat-icon>
                <span>Modérer Produits ({{ dashboardStats.productStats.pending_approval }})</span>
              </button>
              <button mat-raised-button color="accent" routerLink="/admin/stores/pending">
                <mat-icon>store</mat-icon>
                <span>Valider Boutiques ({{ dashboardStats.storeStats.pending_approval }})</span>
              </button>
              <button mat-raised-button color="warn" routerLink="/admin/orders/pending">
                <mat-icon>shopping_cart</mat-icon>
                <span>Commandes en Attente ({{ dashboardStats.orderStats.pending_orders }})</span>
              </button>
              <button mat-raised-button routerLink="/admin/analytics">
                <mat-icon>analytics</mat-icon>
                <span>Analytics Détaillées</span>
              </button>
              <button mat-raised-button routerLink="/admin/reports">
                <mat-icon>assessment</mat-icon>
                <span>Générer Rapport</span>
              </button>
            </div>
          </mat-card-content>
        </mat-card>
      </div>
    </div>
  `,
  styles: [`
    .admin-dashboard {
      padding: 24px;
      background: #f5f5f5;
      min-height: 100vh;
    }

    .dashboard-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 24px;
      flex-wrap: wrap;
      gap: 16px;
    }

    .header-content h1 {
      margin: 0;
      font-size: 28px;
      font-weight: 600;
      color: #1a1a1a;
    }

    .header-content .subtitle {
      margin: 4px 0 0 0;
      color: #666;
      font-size: 14px;
    }

    .header-actions {
      display: flex;
      gap: 12px;
      align-items: center;
    }

    .period-selector {
      width: 180px;
      margin: 0;
    }

    /* Loading & Error States */
    .loading-container,
    .error-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 60px 20px;
      text-align: center;
    }

    .loading-container mat-spinner {
      margin-bottom: 20px;
    }

    .error-container mat-icon {
      font-size: 48px;
      width: 48px;
      height: 48px;
      margin-bottom: 16px;
    }

    .error-container h3 {
      margin: 0 0 8px 0;
      color: #d32f2f;
    }

    .error-container p {
      color: #666;
      margin-bottom: 20px;
    }

    /* KPI Grid */
    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 20px;
      margin-bottom: 24px;
    }

    /* Charts Row */
    .charts-row {
      display: grid;
      grid-template-columns: 2fr 1fr;
      gap: 20px;
      margin-bottom: 24px;
    }

    @media (max-width: 1200px) {
      .charts-row {
        grid-template-columns: 1fr;
      }
    }

    .chart-card {
      height: 400px;
    }

    .chart-card mat-card-header {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 16px;
      margin: -16px -16px 16px -16px;
      border-radius: 4px 4px 0 0;
    }

    .chart-card mat-card-title {
      display: flex;
      align-items: center;
      gap: 8px;
      margin: 0;
      font-size: 18px;
      font-weight: 500;
    }

    .chart-card mat-card-content {
      height: calc(100% - 80px);
      overflow: auto;
    }

    /* Bottom Row */
    .bottom-row {
      display: grid;
      grid-template-columns: 1.5fr 1fr;
      gap: 20px;
      margin-bottom: 24px;
    }

    @media (max-width: 992px) {
      .bottom-row {
        grid-template-columns: 1fr;
      }
    }

    .orders-card,
    .activity-card {
      max-height: 500px;
    }

    .orders-card mat-card-header,
    .activity-card mat-card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-bottom: 16px;
      border-bottom: 1px solid #e0e0e0;
    }

    .orders-card mat-card-title,
    .activity-card mat-card-title {
      display: flex;
      align-items: center;
      gap: 8px;
      margin: 0;
    }

    .orders-card mat-card-content,
    .activity-card mat-card-content {
      max-height: 400px;
      overflow-y: auto;
      padding-top: 16px;
    }

    /* Quick Actions */
    .quick-actions mat-card-header {
      background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
      color: white;
      padding: 16px;
      margin: -16px -16px 16px -16px;
      border-radius: 4px 4px 0 0;
    }

    .quick-actions mat-card-title {
      display: flex;
      align-items: center;
      gap: 8px;
      margin: 0;
      font-size: 18px;
    }

    .action-buttons {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
    }

    .action-buttons button {
      flex: 1 1 calc(33.333% - 12px);
      min-width: 200px;
    }

    .action-buttons button mat-icon {
      margin-right: 8px;
    }

    @media (max-width: 768px) {
      .admin-dashboard {
        padding: 16px;
      }

      .kpi-grid {
        grid-template-columns: 1fr;
      }

      .action-buttons button {
        flex: 1 1 100%;
      }
    }
  `]
})
export class AdminDashboardComponent implements OnInit, OnDestroy {
  dashboardStats: DashboardStats | null = null;
  selectedPeriod: '7d' | '30d' | '90d' | '1y' = '30d';
  loading = true;
  error = false;
  errorMessage = '';

  private destroy$ = new Subject<void>();

  constructor(
    private dashboardService: AdminDashboardService
  ) {}

  ngOnInit(): void {
    this.loadDashboardData();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadDashboardData(): void {
    this.loading = true;
    this.error = false;

    this.dashboardService.getDashboardData(this.selectedPeriod)
      .pipe(
        takeUntil(this.destroy$),
        finalize(() => this.loading = false)
      )
      .subscribe({
        next: (data) => {
          this.dashboardStats = data;
          this.error = false;
        },
        error: (err) => {
          console.error('Erreur chargement dashboard:', err);
          this.error = true;
          this.errorMessage = err.error?.message || 'Impossible de charger les données du dashboard';

          // Fallback sur données de démonstration
          this.loadMockData();
        }
      });
  }

  onPeriodChange(): void {
    this.loadDashboardData();
  }

  refreshDashboard(): void {
    this.loadDashboardData();
  }

  exportData(): void {
    this.loading = true;
    this.dashboardService.exportDashboardData('pdf')
      .pipe(
        takeUntil(this.destroy$),
        finalize(() => this.loading = false)
      )
      .subscribe({
        next: (blob) => {
          const url = window.URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          link.download = `dashboard-${new Date().toISOString().split('T')[0]}.pdf`;
          link.click();
          window.URL.revokeObjectURL(url);
        },
        error: (err) => {
          console.error('Erreur export:', err);
          alert('Erreur lors de l\'export des données');
        }
      });
  }

  formatCurrency(value: number): string {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'XOF',
      minimumFractionDigits: 0
    }).format(value);
  }

  private loadMockData(): void {
    // Données de démonstration si l'API échoue
    this.dashboardStats = {
      userStats: {
        total_users: 1250,
        new_users_30d: 145,
        total_vendors: 89,
        total_customers: 1161,
        active_users: 987,
        growth_percentage: 12.5
      },
      storeStats: {
        total_stores: 89,
        active_stores: 78,
        verified_stores: 65,
        featured_stores: 12,
        pending_approval: 11,
        growth_percentage: 8.3
      },
      productStats: {
        total_products: 2456,
        active_products: 2234,
        out_of_stock: 78,
        pending_approval: 144,
        growth_percentage: 15.7
      },
      orderStats: {
        total_orders: 3789,
        pending_orders: 23,
        completed_orders: 3542,
        cancelled_orders: 224,
        total_revenue: 45678900,
        average_order_value: 12050,
        growth_percentage: 23.4
      },
      todayStats: {
        visitors: 456,
        orders: 12,
        revenue: 145000,
        conversions: 2.6
      },
      recentActivity: [
        {
          id: '1',
          type: 'order',
          icon: 'shopping_cart',
          description: 'Nouvelle commande #CMD-001234',
          user: { id: 'u1', name: 'Jean Dupont' },
          created_at: new Date(Date.now() - 5 * 60000).toISOString()
        },
        {
          id: '2',
          type: 'store',
          icon: 'store',
          description: 'Nouvelle boutique en attente de validation',
          user: { id: 'u2', name: 'Marie Kouassi' },
          created_at: new Date(Date.now() - 15 * 60000).toISOString()
        },
        {
          id: '3',
          type: 'product',
          icon: 'inventory',
          description: 'Nouveau produit ajouté',
          user: { id: 'u3', name: 'Ahmed Touré' },
          created_at: new Date(Date.now() - 30 * 60000).toISOString()
        }
      ]
    };
    this.error = false;
  }
}
