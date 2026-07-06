import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatChipsModule } from '@angular/material/chips';
import { MatTableModule } from '@angular/material/table';
import { MatListModule } from '@angular/material/list';
import { MatDividerModule } from '@angular/material/divider';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatTabsModule } from '@angular/material/tabs';
import { MatSelectModule } from '@angular/material/select';
import { MatOptionModule } from '@angular/material/core';
import { MatBadgeModule } from '@angular/material/badge';
import { VendorService, VendorDashboard } from '../../../../core/services/vendor.service';
import { AnalyticsService } from '../../core/services/analytics.service';
import { Subscription } from 'rxjs';

interface KPICard {
  title: string;
  value: string;
  change: number;
  changeType: 'increase' | 'decrease' | 'stable';
  icon: string;
  color: string;
  description: string;
}

interface RecentOrder {
  id: string;
  orderNumber: string;
  customer: string;
  amount: number;
  status: string;
  statusLabel: string;
  date: string;
  statusColor: string;
}

@Component({
  selector: 'app-vendor-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    MatProgressBarModule,
    MatChipsModule,
    MatTableModule,
    MatListModule,
    MatDividerModule,
    MatTooltipModule,
    MatTabsModule,
    MatSelectModule,
    MatOptionModule,
    MatBadgeModule
  ],
  template: `
    <div class="vendor-dashboard">
      <!-- Header -->
      <div class="dashboard-header">
        <div class="header-content">
          <h1>Tableau de Bord Vendeur</h1>
          <p class="subtitle">Vue d'ensemble de votre boutique AfrikMode</p>
        </div>
      </div>

      <!-- KPI Cards -->
      <div class="kpi-grid">
        @for (kpi of kpiCards; track kpi.title) {
          <mat-card class="kpi-card" [style.border-left-color]="kpi.color">
            <mat-card-content>
              <div class="kpi-header">
                <div class="kpi-icon" [style.background-color]="kpi.color + '20'">
                  <mat-icon [style.color]="kpi.color">{{ kpi.icon }}</mat-icon>
                </div>
                <div class="kpi-info">
                  <h3>{{ kpi.title }}</h3>
                  <p class="kpi-description">{{ kpi.description }}</p>
                </div>
              </div>
              
              <div class="kpi-value">
                <span class="value">{{ kpi.value }}</span>
                <span class="change" [ngClass]="'change-' + kpi.changeType">
                  <mat-icon>
                    @if (kpi.changeType === 'increase') {
                      trending_up
                    } @else if (kpi.changeType === 'decrease') {
                      trending_down
                    } @else {
                      trending_flat
                    }
                  </mat-icon>
                  {{ Math.abs(kpi.change) }}%
                </span>
              </div>
            </mat-card-content>
          </mat-card>
        }
      </div>

      <!-- Revenue Charts -->
      <div class="charts-grid-large">
        <!-- Revenue Timeline -->
        <mat-card class="chart-card chart-large">
          <mat-card-header>
            <div class="chart-header">
              <div>
                <mat-card-title>Évolution des Revenus</mat-card-title>
                <mat-card-subtitle>Historique des 30 derniers jours</mat-card-subtitle>
              </div>
              <mat-select [(value)]="revenuePeriod" (valueChange)="onRevenuePeriodChange()" class="period-select">
                <mat-option value="7">7 jours</mat-option>
                <mat-option value="30">30 jours</mat-option>
                <mat-option value="90">3 mois</mat-option>
              </mat-select>
            </div>
          </mat-card-header>
          <mat-card-content>
            <div class="chart-container">
              <div class="chart-visualization">
                <div class="chart-bars">
                  @for (data of revenueData; track data.day; let i = $index) {
                    <div class="chart-bar-container" [style.height.%]="getBarHeight(data.amount)">
                      <div class="chart-bar" 
                           [style.height.%]="getBarHeight(data.amount)"
                           [style.background]="'linear-gradient(to top, #8B2E2E, #D9744F)'">
                        <mat-icon class="bar-icon">trending_up</mat-icon>
                      </div>
                      <span class="bar-label">{{ data.amount / 1000 }}k</span>
                      <span class="bar-day">{{ data.day }}</span>
                    </div>
                  }
                </div>
              </div>
              <div class="chart-stats">
                <div class="stat-item">
                  <mat-icon>arrow_upward</mat-icon>
                  <span class="stat-label">Maximum</span>
                  <span class="stat-value">{{ getMaxRevenue() | currency:'FCFA':'symbol':'1.0-0':'fr' }}</span>
                </div>
                <div class="stat-item">
                  <mat-icon>arrow_downward</mat-icon>
                  <span class="stat-label">Minimum</span>
                  <span class="stat-value">{{ getMinRevenue() | currency:'FCFA':'symbol':'1.0-0':'fr' }}</span>
                </div>
                <div class="stat-item">
                  <mat-icon>calculate</mat-icon>
                  <span class="stat-label">Moyenne</span>
                  <span class="stat-value">{{ getAvgRevenue() | currency:'FCFA':'symbol':'1.0-0':'fr' }}</span>
                </div>
              </div>
            </div>
          </mat-card-content>
        </mat-card>

        <!-- Orders by Category -->
        <mat-card class="chart-card chart-large">
          <mat-card-header>
            <div>
              <mat-card-title>Ventes par Catégorie</mat-card-title>
              <mat-card-subtitle>Répartition des ventes ce mois</mat-card-subtitle>
            </div>
          </mat-card-header>
          <mat-card-content>
            <div class="category-stats">
              @for (cat of categoryData; track cat.name) {
                <div class="category-item">
                  <div class="category-header">
                    <mat-icon class="category-icon" [style.color]="cat.color">{{ cat.icon }}</mat-icon>
                    <div class="category-info">
                      <span class="category-name">{{ cat.name }}</span>
                      <span class="category-percent">{{ cat.percentage }}%</span>
                    </div>
                    <div class="category-value">{{ cat.amount | currency:'FCFA':'symbol':'1.0-0':'fr' }}</div>
                  </div>
                  <mat-progress-bar mode="determinate" [value]="cat.percentage" [style.--mdc-linear-progress-active-indicator-color]="cat.color"></mat-progress-bar>
                </div>
              }
            </div>
          </mat-card-content>
        </mat-card>
      </div>

      <!-- Orders Status Chart -->
      <div class="orders-status-section">
        <mat-card class="chart-card chart-full-width">
          <mat-card-header>
            <div>
              <mat-card-title>Statut des Commandes</mat-card-title>
              <mat-card-subtitle>Ce mois</mat-card-subtitle>
            </div>
          </mat-card-header>
          <mat-card-content>
            <div class="orders-status-chart">
              @for (status of ordersStatusData; track status.name) {
                <div class="status-item" [style.background]="status.color + '15'">
                  <div class="status-icon" [style.background-color]="status.color">
                    <mat-icon>{{ status.icon }}</mat-icon>
                  </div>
                  <div class="status-info">
                    <div class="status-name">{{ status.name }}</div>
                    <div class="status-value">{{ status.count }}</div>
                  </div>
                  <mat-progress-bar mode="determinate" [value]="getStatusPercentage(status.count)"
                                   [style.--mdc-linear-progress-active-indicator-color]="status.color"></mat-progress-bar>
                  <div class="status-percentage">{{ getStatusPercentage(status.count) }}%</div>
                </div>
              }
            </div>
          </mat-card-content>
        </mat-card>
      </div>

      <!-- Recent Orders -->
      <div class="recent-orders-section">
        <mat-card class="data-card">
          <mat-card-header>
            <mat-card-title>
              <mat-icon>shopping_cart</mat-icon>
              Commandes Récentes
            </mat-card-title>
            <mat-card-subtitle>Dernières commandes reçues</mat-card-subtitle>
          </mat-card-header>
          <mat-card-content>
            <div class="orders-list">
              @for (order of recentOrders; track order.id) {
                <div class="order-item">
                  <div class="order-info">
                    <div class="order-id">#{{ order.orderNumber }}</div>
                    <div class="order-customer">
                      <mat-icon>person</mat-icon>
                      {{ order.customer }}
                    </div>
                    <div class="order-date">
                      <mat-icon>schedule</mat-icon>
                      {{ order.date | date:'dd MMM yyyy, HH:mm' }}
                    </div>
                  </div>
                  <div class="order-details">
                    <div class="order-amount">{{ order.amount.toLocaleString('fr-FR') }} FCFA</div>
                    <mat-chip [style.background-color]="order.statusColor" [style.color]="'white'">
                      {{ order.statusLabel }}
                    </mat-chip>
                  </div>
                </div>
                @if (!$last) {
                  <mat-divider></mat-divider>
                }
              } @empty {
                <div class="empty-state">
                  <mat-icon>inbox</mat-icon>
                  <p>Aucune commande récente</p>
                </div>
              }
            </div>
            <div class="card-actions">
              <button mat-button color="primary" (click)="viewOrders()">
                Voir toutes les commandes
                <mat-icon>arrow_forward</mat-icon>
              </button>
            </div>
          </mat-card-content>
        </mat-card>
      </div>

      <!-- Performance Metrics -->
      <div class="performance-section">
        <mat-card class="performance-card">
          <mat-card-header>
            <mat-card-title>
              <mat-icon>speed</mat-icon>
              Métriques de Performance
            </mat-card-title>
            <mat-card-subtitle>Indicateurs clés de votre boutique</mat-card-subtitle>
          </mat-card-header>
          <mat-card-content>
            <div class="metrics-grid">
              <div class="metric-card">
                <mat-icon class="metric-icon">shopping_bag</mat-icon>
                <div class="metric-content">
                  <div class="metric-label">Taux de Conversion</div>
                  <div class="metric-value">{{ performanceMetrics.conversionRate }}%</div>
                  <div class="metric-change positive">
                    <mat-icon>arrow_upward</mat-icon>
                    <span>--</span>
                  </div>
                </div>
              </div>
              <div class="metric-card">
                <mat-icon class="metric-icon">attach_money</mat-icon>
                <div class="metric-content">
                  <div class="metric-label">Panier Moyen</div>
                  <div class="metric-value">{{ performanceMetrics.averageCart | currency:'FCFA':'symbol':'1.0-0':'fr' }}</div>
                  <div class="metric-change positive">
                    <mat-icon>arrow_upward</mat-icon>
                    <span>--</span>
                  </div>
                </div>
              </div>
              <div class="metric-card">
                <mat-icon class="metric-icon">local_shipping</mat-icon>
                <div class="metric-content">
                  <div class="metric-label">Taux de Livraison</div>
                  <div class="metric-value">{{ performanceMetrics.deliveryRate }}%</div>
                  <div class="metric-change positive">
                    <mat-icon>arrow_upward</mat-icon>
                    <span>--</span>
                  </div>
                </div>
              </div>
              <div class="metric-card">
                <mat-icon class="metric-icon">star</mat-icon>
                <div class="metric-content">
                  <div class="metric-label">Note Moyenne</div>
                  <div class="metric-value">{{ performanceMetrics.averageRating.toFixed(1) }}/5</div>
                  <div class="metric-change positive">
                    <mat-icon>arrow_upward</mat-icon>
                    <span>--</span>
                  </div>
                </div>
              </div>
              <div class="metric-card">
                <mat-icon class="metric-icon">replay</mat-icon>
                <div class="metric-content">
                  <div class="metric-label">Taux de Retour</div>
                  <div class="metric-value">{{ performanceMetrics.returnRate }}%</div>
                  <div class="metric-change negative">
                    <mat-icon>arrow_downward</mat-icon>
                    <span>--</span>
                  </div>
                </div>
              </div>
              <div class="metric-card">
                <mat-icon class="metric-icon">schedule</mat-icon>
                <div class="metric-content">
                  <div class="metric-label">Temps de Réponse</div>
                  <div class="metric-value">{{ performanceMetrics.responseTime }}h</div>
                  <div class="metric-change positive">
                    <mat-icon>arrow_downward</mat-icon>
                    <span>--</span>
                  </div>
                </div>
              </div>
            </div>
          </mat-card-content>
        </mat-card>
      </div>

      <!-- Alertes de Gestion -->
      <div class="alerts-section">
        <mat-card class="alerts-card">
          <mat-card-header>
            <mat-card-title>
              <mat-icon [matBadge]="getTotalAlerts()" matBadgeColor="warn" [matBadgeHidden]="getTotalAlerts() === 0"
                        [matBadgeDescription]="getTotalAlerts() + ' alertes'" aria-hidden="false"
                        [attr.aria-label]="'Alertes de gestion'">notifications_active</mat-icon>
              Alertes de Gestion
            </mat-card-title>
            <mat-card-subtitle>Notifications importantes nécessitant une action</mat-card-subtitle>
          </mat-card-header>
          <mat-card-content>
            <div class="alerts-grid">
              <!-- Alerte Stock Critique -->
              <div class="alert-item critical" *ngIf="alerts.lowStock > 0">
                <div class="alert-icon">
                  <mat-icon>inventory</mat-icon>
                </div>
                <div class="alert-content">
                  <div class="alert-title">Stock Critique</div>
                  <div class="alert-description">
                    {{ alerts.lowStock }} produit{{ alerts.lowStock > 1 ? 's' : '' }} nécessite{{ alerts.lowStock > 1 ? 'nt' : '' }} un réapprovisionnement urgent
                  </div>
                  <div class="alert-meta">
                    <mat-icon>schedule</mat-icon>
                    <span>Action urgente</span>
                  </div>
                </div>
                <button mat-icon-button class="alert-action" (click)="viewLowStock()" matTooltip="Voir les produits">
                  <mat-icon>arrow_forward</mat-icon>
                </button>
              </div>

              <!-- Alerte Nouvelles Commandes -->
              <div class="alert-item info" *ngIf="alerts.newOrders > 0">
                <div class="alert-icon">
                  <mat-icon>shopping_cart</mat-icon>
                </div>
                <div class="alert-content">
                  <div class="alert-title">Nouvelles Commandes</div>
                  <div class="alert-description">
                    {{ alerts.newOrders }} nouvelle{{ alerts.newOrders > 1 ? 's' : '' }} commande{{ alerts.newOrders > 1 ? 's' : '' }} en attente de traitement
                  </div>
                  <div class="alert-meta">
                    <mat-icon>schedule</mat-icon>
                    <span>Aujourd'hui</span>
                  </div>
                </div>
                <button mat-icon-button class="alert-action" (click)="viewOrders()" matTooltip="Voir les commandes">
                  <mat-icon>arrow_forward</mat-icon>
                </button>
              </div>

              <!-- Alerte Évaluations Clients -->
              <div class="alert-item warning" *ngIf="alerts.newReviews > 0">
                <div class="alert-icon">
                  <mat-icon>star</mat-icon>
                </div>
                <div class="alert-content">
                  <div class="alert-title">Nouvelles Évaluations</div>
                  <div class="alert-description">
                    {{ alerts.newReviews }} nouvelle{{ alerts.newReviews > 1 ? 's' : '' }} évaluation{{ alerts.newReviews > 1 ? 's' : '' }} client{{ alerts.newReviews > 1 ? 's' : '' }} à consulter
                  </div>
                  <div class="alert-meta">
                    <mat-icon>schedule</mat-icon>
                    <span>Cette semaine</span>
                  </div>
                </div>
                <button mat-icon-button class="alert-action" (click)="viewReviews()" matTooltip="Voir les évaluations">
                  <mat-icon>arrow_forward</mat-icon>
                </button>
              </div>

              <!-- Alerte Produits Actifs -->
              <div class="alert-item success" *ngIf="alerts.activeProducts >= 0">
                <div class="alert-icon">
                  <mat-icon>check_circle</mat-icon>
                </div>
                <div class="alert-content">
                  <div class="alert-title">Produits Disponibles</div>
                  <div class="alert-description">
                    {{ alerts.activeProducts }} produit{{ alerts.activeProducts > 1 ? 's' : '' }} actuellement disponible{{ alerts.activeProducts > 1 ? 's' : '' }} à la vente
                  </div>
                  <div class="alert-meta">
                    <mat-icon>inventory_2</mat-icon>
                    <span>Stock normal</span>
                  </div>
                </div>
                <button mat-icon-button class="alert-action" (click)="viewProducts()" matTooltip="Voir les produits">
                  <mat-icon>arrow_forward</mat-icon>
                </button>
              </div>

              <!-- Message si aucune alerte -->
              <div class="no-alerts" *ngIf="getTotalAlerts() === 0">
                <mat-icon>check_circle</mat-icon>
                <p>Aucune alerte pour le moment</p>
                <span>Tout est sous contrôle</span>
              </div>
            </div>
          </mat-card-content>
        </mat-card>
      </div>

      <!-- Quick Actions -->
      <mat-card class="quick-actions-card">
        <mat-card-header>
          <mat-card-title>
            <mat-icon>flash_on</mat-icon>
            Actions Rapides
          </mat-card-title>
          <mat-card-subtitle>Gérez votre boutique efficacement</mat-card-subtitle>
        </mat-card-header>
        <mat-card-content>
          <div class="quick-actions-grid">
            <button mat-raised-button class="action-btn" (click)="addProduct()">
              <mat-icon>add_circle</mat-icon>
              <span>Ajouter Produit</span>
            </button>
            <button mat-raised-button class="action-btn" (click)="viewOrders()">
              <mat-icon>shopping_cart</mat-icon>
              <span>Voir Commandes</span>
            </button>
            <button mat-raised-button class="action-btn" (click)="manageStock()">
              <mat-icon>inventory</mat-icon>
              <span>Gérer Stock</span>
            </button>
            <button mat-raised-button class="action-btn" (click)="createPromotion()">
              <mat-icon>local_offer</mat-icon>
              <span>Créer Promotion</span>
            </button>
            <button mat-raised-button class="action-btn" (click)="viewAnalytics()">
              <mat-icon>analytics</mat-icon>
              <span>Voir Analytics</span>
            </button>
            <button mat-raised-button class="action-btn" (click)="contactSupport()">
              <mat-icon>support_agent</mat-icon>
              <span>Support</span>
            </button>
          </div>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styleUrls: ['./vendor-dashboard.component.scss']
})
export class VendorDashboardComponent implements OnInit, OnDestroy {
  Math = Math;
  private subscriptions: Subscription[] = [];
  
  dashboardData: VendorDashboard | null = null;
  kpiCards: KPICard[] = [];
  recentOrders: RecentOrder[] = [];
  revenuePeriod: string = '30';
  isLoading = false;
  errorMessage: string | null = null;

  // Données pour les graphiques - chargées depuis l'API
  revenueData: Array<{ day: string; amount: number }> = [];
  categoryData: Array<{ name: string; icon: string; color: string; amount: number; percentage: number }> = [];
  ordersStatusData: Array<{ name: string; icon: string; count: number; color: string }> = [];
  performanceMetrics: {
    conversionRate: number;
    averageCart: number;
    deliveryRate: number;
    averageRating: number;
    returnRate: number;
    responseTime: number;
  } = {
    conversionRate: 0,
    averageCart: 0,
    deliveryRate: 0,
    averageRating: 0,
    returnRate: 0,
    responseTime: 0
  };

  // Alertes de gestion
  alerts: {
    lowStock: number;
    newOrders: number;
    newReviews: number;
    activeProducts: number;
  } = {
    lowStock: 0,
    newOrders: 0,
    newReviews: 0,
    activeProducts: 0
  };

  constructor(
    private vendorService: VendorService,
    private analyticsService: AnalyticsService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.initializeDashboard();
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach(sub => sub.unsubscribe());
  }

  private initializeDashboard(): void {
    this.isLoading = true;
    this.errorMessage = null;
    
    // Charger toutes les données en parallèle
    const dashboardSub = this.vendorService.getDashboard().subscribe({
      next: (data) => {
        this.dashboardData = data;
        this.updateKPICards(data);
        this.updateRecentOrders(data);

        // Charger les données de graphiques depuis salesChart
        this.loadRevenueData(data);

        // Charger les autres données
        this.loadCategoryData();
        this.loadOrdersStatusData();
        this.loadPerformanceMetrics(data);
        this.loadAlerts(data);

        this.isLoading = false;
      },
      error: (_error) => {
        this.errorMessage = 'Impossible de charger les données du dashboard. Vérifiez votre connexion.';
        this.isLoading = false;
        
        // Initialiser avec des valeurs vides
        this.dashboardData = null;
        
        this.kpiCards = [
          { title: 'Revenus Totaux', value: '0 FCFA', change: 0, changeType: 'stable', icon: 'account_balance_wallet', color: '#4caf50', description: 'Données non disponibles' },
          { title: 'Commandes', value: '0', change: 0, changeType: 'stable', icon: 'shopping_cart', color: '#2196f3', description: 'Données non disponibles' },
          { title: 'Produits', value: '0', change: 0, changeType: 'stable', icon: 'inventory_2', color: '#ff9800', description: 'Données non disponibles' },
          { title: 'Note Moyenne', value: '0.0', change: 0, changeType: 'stable', icon: 'star', color: '#ffc107', description: 'Données non disponibles' }
        ];

        this.recentOrders = [];
        this.revenueData = [];
        this.categoryData = [];
        this.ordersStatusData = [];
      }
    });

    this.subscriptions.push(dashboardSub);
  }

  private loadRevenueData(dashboardData: VendorDashboard): void {
    // Utiliser salesChart du dashboard si disponible
    const dashboardWithChart = dashboardData as VendorDashboard & { salesChart?: Array<{ date: string; revenue: number; orders?: number }> };
    if (dashboardWithChart.salesChart && Array.isArray(dashboardWithChart.salesChart) && dashboardWithChart.salesChart.length > 0) {
      this.revenueData = this.transformSalesChartToRevenueData(dashboardWithChart.salesChart);
    } else {
      // Sinon, charger depuis AnalyticsService
      const period = this.revenuePeriod === '7' ? '7d' : this.revenuePeriod === '90' ? '90d' : '30d';
      const filters: any = { period: period };
      const revenueSub = this.analyticsService.getSalesAnalytics(undefined, filters).subscribe({
        next: (analytics: any) => {
          if (analytics.dailySales && analytics.dailySales.length > 0) {
            const chartData = analytics.dailySales.map((item: any) => ({
              date: item.date,
              revenue: item.revenue || 0,
              orders: item.orders || 0
            }));
            this.revenueData = this.transformSalesChartToRevenueData(chartData);
          } else {
            this.revenueData = [];
          }
        },
        error: (_error: any) => {
          this.revenueData = [];
        }
      });
      this.subscriptions.push(revenueSub);
    }
  }

  private transformSalesChartToRevenueData(chartData: Array<{ date: string; revenue: number; orders?: number }>): Array<{ day: string; amount: number }> {
    return chartData.map(item => {
      const date = new Date(item.date);
      const dayNames = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];
      const dayName = dayNames[date.getDay()];
      return {
        day: dayName,
        amount: item.revenue || 0
      };
    });
  }

  private loadCategoryData(): void {
    const period = this.revenuePeriod === '7' ? '7d' : this.revenuePeriod === '90' ? '90d' : '30d';
    const filters: any = { period: period };
    const categorySub = this.analyticsService.getSalesAnalytics(undefined, filters).subscribe({
      next: (analytics: any) => {
        const sourceData = Array.isArray(analytics.topCategories) && analytics.topCategories.length > 0
          ? analytics.topCategories
          : (Array.isArray(analytics.topProducts) ? analytics.topProducts : []);

        if (sourceData.length > 0) {
          const totalRevenue = sourceData.reduce((sum: number, item: any) => sum + (Number(item.revenue) || 0), 0);
          const categoryIcons: Record<string, string> = {
            'Mode Africaine': 'checkroom',
            'Accessoires': 'watch',
            'Chaussures': 'hiking',
            'Bijoux': 'diamond',
            'Textiles': 'checkroom',
            'Autres': 'category'
          };
          const categoryColors: Record<string, string> = {
            'Mode Africaine': '#4caf50',
            'Accessoires': '#2196f3',
            'Chaussures': '#ff9800',
            'Bijoux': '#9c27b0',
            'Textiles': '#4caf50',
            'Autres': '#9e9e9e'
          };
          
          this.categoryData = sourceData.slice(0, 4).map((item: any, index: number) => {
            const name = item.name || 'Autres';
            const amount = Number(item.revenue) || 0;
            return {
              name,
              icon: categoryIcons[name] || 'category',
              color: categoryColors[name] || ['#4caf50', '#2196f3', '#ff9800', '#9c27b0'][index % 4],
              amount,
              percentage: totalRevenue > 0 ? Math.round((amount / totalRevenue) * 100) : 0
            };
          });
        } else {
          this.categoryData = [];
        }
      },
      error: (_error: any) => {
        this.categoryData = [];
      }
    });
    this.subscriptions.push(categorySub);
  }

  private loadOrdersStatusData(): void {
    const ordersSub = this.vendorService.getOrders().subscribe({
      next: (response: any) => {
        const orders = response.orders || response.data || [];
        
        // Compter les commandes par statut
        const statusCounts: Record<string, number> = {
          'pending': 0,
          'confirmed': 0,
          'preparing': 0,
          'shipped': 0,
          'delivered': 0,
          'cancelled': 0
        };
        
        orders.forEach((order: any) => {
          const status = order.status?.toLowerCase() || 'pending';
          if (statusCounts[status] !== undefined) {
            statusCounts[status]++;
          }
        });
        
        const statusConfig = [
          { name: 'En attente', key: 'pending', icon: 'schedule', color: '#ff9800' },
          { name: 'Confirmées', key: 'confirmed', icon: 'check_circle', color: '#2196f3' },
          { name: 'En préparation', key: 'preparing', icon: 'inventory', color: '#9c27b0' },
          { name: 'Expédiées', key: 'shipped', icon: 'local_shipping', color: '#00bcd4' },
          { name: 'Livrées', key: 'delivered', icon: 'done_all', color: '#4caf50' },
          { name: 'Annulées', key: 'cancelled', icon: 'cancel', color: '#f44336' }
        ];
        
        this.ordersStatusData = statusConfig.map(config => ({
          name: config.name,
          icon: config.icon,
          count: statusCounts[config.key] || 0,
          color: config.color
        }));
      },
      error: (_error) => {
        this.ordersStatusData = [];
      }
    });
    this.subscriptions.push(ordersSub);
  }

  private loadPerformanceMetrics(dashboardData: VendorDashboard): void {
    const stats = dashboardData.stats;
    
    // Calculer les métriques depuis les données disponibles
    this.performanceMetrics = {
      conversionRate: stats.totalOrders > 0 && stats.totalProducts > 0 
        ? Math.round((stats.totalOrders / stats.totalProducts) * 100 * 10) / 10 
        : 0,
      averageCart: stats.totalOrders > 0 && stats.totalSales > 0
        ? Math.round(stats.totalSales / stats.totalOrders)
        : 0,
      deliveryRate: stats.totalOrders > 0 && stats.pendingOrders !== undefined
        ? Math.round(((stats.totalOrders - stats.pendingOrders) / stats.totalOrders) * 100 * 10) / 10
        : 0,
      averageRating: stats.averageRating || 0,
      returnRate: 0, // À calculer depuis les commandes refunded
      responseTime: 0 // À calculer depuis les messages
    };
    
    // Charger les métriques depuis Analytics si disponibles
    const period = this.revenuePeriod === '7' ? '7d' : this.revenuePeriod === '90' ? '90d' : '30d';
    const filters: any = { period: period };
    const analyticsSub = this.analyticsService.getSalesAnalytics(undefined, filters).subscribe({
      next: (analytics: any) => {
        if (analytics.conversionRate !== undefined) {
          this.performanceMetrics.conversionRate = analytics.conversionRate;
        }
        if (analytics.averageOrderValue !== undefined) {
          this.performanceMetrics.averageCart = analytics.averageOrderValue;
        }
      },
      error: (_error: any) => {}
    });
    this.subscriptions.push(analyticsSub);
  }

  private updateKPICards(data: VendorDashboard): void {
    if (!data || !data.stats) {
      return;
    }

    const stats = data.stats;
    this.kpiCards = [
      {
        title: 'Revenus du Mois',
        value: this.formatCurrency(stats.totalSales || 0),
        change: stats.revenueGrowth || 0,
        changeType: (stats.revenueGrowth || 0) > 0 ? 'increase' : (stats.revenueGrowth || 0) < 0 ? 'decrease' : 'stable',
        icon: 'account_balance_wallet',
        color: '#8B2E2E',
        description: 'Montant reçu après commission'
      },
      {
        title: 'Commandes',
        value: (stats.totalOrders || 0).toString(),
        change: stats.ordersGrowth || 0,
        changeType: (stats.ordersGrowth || 0) > 0 ? 'increase' : (stats.ordersGrowth || 0) < 0 ? 'decrease' : 'stable',
        icon: 'shopping_cart',
        color: '#D9744F',
        description: 'Commandes traitées ce mois'
      },
      {
        title: 'Produits Actifs',
        value: (stats.totalProducts || 0).toString(),
        change: stats.productsGrowth || 0,
        changeType: (stats.productsGrowth || 0) > 0 ? 'increase' : (stats.productsGrowth || 0) < 0 ? 'decrease' : 'stable',
        icon: 'inventory',
        color: '#B8952B',
        description: 'Produits en catalogue'
      },
      {
        title: 'Clients Actifs',
        value: (stats.activeCustomers || 0).toString(),
        change: 0,
        changeType: 'stable',
        icon: 'people',
        color: '#A63A3A',
        description: 'Clients actifs ce mois'
      },
      {
        title: 'Note Moyenne',
        value: `${(stats.averageRating || 0).toFixed(1)}/5`,
        change: 0,
        changeType: 'stable',
        icon: 'star',
        color: '#D4AF37',
        description: 'Satisfaction clients'
      },
      {
        title: 'Commandes en Attente',
        value: (stats.pendingOrders || 0).toString(),
        change: 0,
        changeType: 'stable',
        icon: 'schedule',
        color: '#6E2020',
        description: 'Commandes à traiter'
      }
    ];
  }

  private updateRecentOrders(data: VendorDashboard): void {
    this.recentOrders = (data.recentActivities || [])
      .filter(activity => activity.type === 'order')
      .slice(0, 5)
      .map(activity => {
        const status = activity.status || 'pending';
        return {
          id: activity.id || '',
          orderNumber: activity.orderNumber || activity.id || '',
          customer: activity.customerName || activity.description || 'Client',
          amount: activity.amount || 0,
          status,
          statusLabel: this.getStatusLabel(status),
          date: activity.date || new Date().toISOString(),
          statusColor: this.getStatusColor(status)
        };
      });
  }

  private getStatusLabel(status: string): string {
    const labels: Record<string, string> = {
      'pending': 'En attente',
      'confirmed': 'Confirmée',
      'processing': 'En traitement',
      'preparing': 'En préparation',
      'shipped': 'Expédiée',
      'delivered': 'Livrée',
      'completed': 'Terminée',
      'cancelled': 'Annulée',
      'refunded': 'Remboursée'
    };
    return labels[status] || status;
  }

  private getStatusColor(status: string): string {
    const colors: Record<string, string> = {
      'pending': '#ff9800',
      'confirmed': '#2196f3',
      'preparing': '#9c27b0',
      'shipped': '#00bcd4',
      'delivered': '#4caf50',
      'cancelled': '#f44336',
      'refunded': '#795548'
    };
    return colors[status] || '#9e9e9e';
  }

  private formatCurrency(amount: number): string {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'XOF'
    }).format(amount);
  }

  // Méthodes pour les graphiques
  onRevenuePeriodChange(): void {
    // Recharger les données avec la nouvelle période
    if (this.dashboardData) {
      this.loadRevenueData(this.dashboardData);
      this.loadCategoryData();
      this.loadPerformanceMetrics(this.dashboardData);
    }
  }

  getBarHeight(amount: number): number {
    if (!this.revenueData || this.revenueData.length === 0) return 0;
    const maxAmount = Math.max(...this.revenueData.map(d => d.amount));
    if (maxAmount === 0) return 0;
    return (amount / maxAmount) * 100;
  }

  getMaxRevenue(): number {
    if (!this.revenueData || this.revenueData.length === 0) return 0;
    return Math.max(...this.revenueData.map(d => d.amount));
  }

  getMinRevenue(): number {
    if (!this.revenueData || this.revenueData.length === 0) return 0;
    return Math.min(...this.revenueData.map(d => d.amount));
  }

  getAvgRevenue(): number {
    if (!this.revenueData || this.revenueData.length === 0) return 0;
    const sum = this.revenueData.reduce((acc, d) => acc + d.amount, 0);
    return Math.round(sum / this.revenueData.length);
  }

  getStatusPercentage(count: number): number {
    const total = this.ordersStatusData.reduce((sum, status) => sum + status.count, 0);
    if (total <= 0) {
      return 0;
    }
    return Math.round((count / total) * 100);
  }

  // Méthodes d'action
  addProduct(): void {
    this.router.navigate(['/vendor/products/add']);
  }

  viewOrders(): void {
    this.router.navigate(['/vendor/orders']);
  }

  manageStock(): void {
    this.router.navigate(['/vendor/inventory']);
  }

  createPromotion(): void {
    this.router.navigate(['/vendor/marketing']);
  }

  viewAnalytics(): void {
    this.router.navigate(['/vendor/analytics']);
  }

  contactSupport(): void {
    window.open('https://support.afrikmode.com', '_blank');
  }

  // Méthodes pour les alertes
  private loadAlerts(data: VendorDashboard): void {
    const stats = data.stats;
    
    // Charger les produits en stock faible
    this.vendorService.getInventory({ status: 'low', page: 1, limit: 1 }).subscribe({
      next: (response: any) => {
        this.alerts.lowStock = response?.data?.pagination?.total || response?.pagination?.total || 0;
      },
      error: (_error) => {
        this.alerts.lowStock = 0;
      }
    });

    // Commandes en attente
    this.alerts.newOrders = stats.pendingOrders || 0;

    // Évaluations non lues (simulé pour l'instant)
    this.alerts.newReviews = 0;

    // Produits actifs
    this.alerts.activeProducts = stats.totalProducts || 0;
  }

  getTotalAlerts(): number {
    return this.alerts.lowStock + this.alerts.newOrders + this.alerts.newReviews;
  }

  viewLowStock(): void {
    this.router.navigate(['/vendor/inventory'], { queryParams: { filter: 'low-stock' } });
  }

  viewNewOrders(): void {
    this.router.navigate(['/vendor/orders'], { queryParams: { status: 'pending' } });
  }

  viewReviews(): void {
    this.router.navigate(['/vendor/reviews']);
  }

  viewProducts(): void {
    this.router.navigate(['/vendor/products']);
  }
}
