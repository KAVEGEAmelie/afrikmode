import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatTabsModule } from '@angular/material/tabs';
import { MatChipsModule } from '@angular/material/chips';
import { MatTableModule } from '@angular/material/table';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatMenuModule } from '@angular/material/menu';
import { VendorService } from '../../../../core/services/vendor.service';
import { SafeImagePipe } from '../../../../core/pipes/safe-image.pipe';
import { Subscription, forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { ChartConfiguration, ChartData, ChartType } from 'chart.js';

interface AnalyticsKPI {
  title: string;
  value: string;
  change: number;
  changeType: 'increase' | 'decrease' | 'stable';
  icon: string;
  color: string;
  description: string;
}

interface TopProduct {
  name: string;
  sales: number;
  revenue: number;
  views: number;
  conversion: number;
  image: string;
}

interface TopCustomer {
  name: string;
  orders: number;
  totalSpent: number;
  lastOrder: string;
  avatar?: string;
}

interface GeographicData {
  region: string;
  sales: number;
  orders: number;
  percentage: number;
}

interface ReportSummary {
  totalRevenue: number;
  totalOrders: number;
  totalCustomers: number;
  totalProducts: number;
}

@Component({
  selector: 'app-vendor-analytics',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    SafeImagePipe,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatSelectModule,
    MatTabsModule,
    MatChipsModule,
    MatTableModule,
    MatProgressBarModule,
    MatTooltipModule,
    MatMenuModule
  ],
  template: `
    <div class="vendor-analytics">
      <!-- Header avec filtres -->
      <div class="analytics-header">
        <div class="header-content">
          <h1>
            <mat-icon>analytics</mat-icon>
            Analytics & Rapports
          </h1>
          <p>Analysez les performances de votre boutique en détail</p>
        </div>
        <div class="header-filters">
          <div class="period-select-wrapper">
            <mat-select [(ngModel)]="selectedPeriod" (selectionChange)="updateAnalytics()" 
                        class="period-select">
              <mat-option value="today">Aujourd'hui</mat-option>
              <mat-option value="7d">7 derniers jours</mat-option>
              <mat-option value="30d">30 derniers jours</mat-option>
              <mat-option value="3m">3 derniers mois</mat-option>
              <mat-option value="1y">1 an</mat-option>
              <mat-option value="custom">Période personnalisée</mat-option>
            </mat-select>
          </div>
          <button mat-raised-button color="primary" (click)="exportReport()">
            <mat-icon>download</mat-icon>
            Exporter
          </button>
        </div>
      </div>

      <!-- KPI Analytics -->
      <div class="kpi-grid">
        @for (kpi of analyticsKPIs; track kpi.title) {
          <mat-card class="kpi-card" [style.border-left-color]="kpi.color">
            <mat-card-content>
              <div class="kpi-header">
                <div class="kpi-icon" [style.background-color]="kpi.color">
                  <mat-icon>{{ kpi.icon }}</mat-icon>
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

      <!-- Graphiques et Analyses -->
      <div class="analytics-content">
        <mat-tab-group>
          <!-- Onglet Ventes -->
          <mat-tab label="Ventes & Revenus">
            <div class="tab-content">
              <div class="charts-grid">
                <!-- Graphique Revenus -->
                <mat-card class="chart-card">
                  <mat-card-header>
                    <mat-card-title>Évolution des Revenus</mat-card-title>
                    <mat-card-subtitle>{{ selectedPeriodLabel }}</mat-card-subtitle>
                  </mat-card-header>
                  <mat-card-content>
                    <div class="chart-container">
                      <div class="simple-chart">
                        <div class="chart-title">Évolution des Revenus</div>
                        <div class="chart-bars">
                          @for (data of revenueChartData.datasets[0].data; track $index) {
                            <div class="bar-container">
                              <div class="bar" [style.height.%]="(data / getMaxValue(revenueChartData.datasets[0].data)) * 100">
                                <span class="bar-value">{{ data | currency:'XOF':'symbol':'1.0-0':'fr' }}</span>
                              </div>
                              <span class="bar-label">{{ revenueChartData.labels[$index] }}</span>
                            </div>
                          }
                        </div>
                      </div>
                    </div>
                  </mat-card-content>
                </mat-card>

                <!-- Graphique Commandes -->
                <mat-card class="chart-card">
                  <mat-card-header>
                    <mat-card-title>Commandes par Jour</mat-card-title>
                    <mat-card-subtitle>{{ selectedPeriodLabel }}</mat-card-subtitle>
                  </mat-card-header>
                  <mat-card-content>
                    <div class="chart-container">
                      <div class="simple-chart">
                        <div class="chart-title">Commandes par Jour</div>
                        <div class="chart-bars">
                          @for (data of ordersChartData.datasets[0].data; track $index) {
                            <div class="bar-container">
                              <div class="bar" [style.height.%]="(data / getMaxValue(ordersChartData.datasets[0].data)) * 100">
                                <span class="bar-value">{{ data }}</span>
                              </div>
                              <span class="bar-label">{{ ordersChartData.labels[$index] }}</span>
                            </div>
                          }
                        </div>
                      </div>
                    </div>
                  </mat-card-content>
                </mat-card>
              </div>

              <!-- Top Produits -->
              <mat-card class="top-products-card">
                <mat-card-header>
                  <mat-card-title>Top 10 Produits</mat-card-title>
                  <mat-card-subtitle>Meilleurs vendeurs</mat-card-subtitle>
                </mat-card-header>
                <mat-card-content>
                  <div class="top-products-list">
                    @for (product of topProducts; track product.name; let i = $index) {
                      <div class="product-item">
                        <div class="product-rank">{{ i + 1 }}</div>
                        <div class="product-image">
                          <img [src]="product.image | safeImage: 'product'" [alt]="product.name">
                        </div>
                        <div class="product-info">
                          <div class="product-name">{{ product.name }}</div>
                          <div class="product-stats">
                            <span>{{ product.sales }} ventes</span>
                            <span>{{ product.revenue | currency:'FCFA':'symbol':'1.0-0':'fr' }}</span>
                            <span>{{ product.views }} vues</span>
                          </div>
                        </div>
                        <div class="product-conversion">
                          <mat-progress-bar 
                            mode="determinate" 
                            [value]="product.conversion"
                            [color]="product.conversion > 5 ? 'primary' : 'accent'">
                          </mat-progress-bar>
                          <span class="conversion-text">{{ product.conversion }}% conversion</span>
                        </div>
                      </div>
                    }
                  </div>
                </mat-card-content>
              </mat-card>
            </div>
          </mat-tab>

          <!-- Onglet Clients -->
          <mat-tab label="Clients & Comportement">
            <div class="tab-content">
              <!-- Top Clients -->
              <mat-card class="top-customers-card">
                <mat-card-header>
                  <mat-card-title>Top 10 Clients</mat-card-title>
                  <mat-card-subtitle>Clients les plus actifs</mat-card-subtitle>
                </mat-card-header>
                <mat-card-content>
                  <div class="customers-list">
                    @for (customer of topCustomers; track customer.name; let i = $index) {
                      <div class="customer-item">
                        <div class="customer-rank">{{ i + 1 }}</div>
                        <div class="customer-avatar">
                          @if (customer.avatar) {
                            <img [src]="customer.avatar | safeImage: 'avatar'" [alt]="customer.name">
                          } @else {
                            <mat-icon>person</mat-icon>
                          }
                        </div>
                        <div class="customer-info">
                          <div class="customer-name">{{ customer.name }}</div>
                          <div class="customer-stats">
                            <span>{{ customer.orders }} commandes</span>
                            <span>{{ customer.totalSpent | currency:'FCFA':'symbol':'1.0-0':'fr' }}</span>
                          </div>
                        </div>
                        <div class="customer-last-order">
                          <small>Dernière commande: {{ customer.lastOrder }}</small>
                        </div>
                      </div>
                    }
                  </div>
                </mat-card-content>
              </mat-card>

              <!-- Analyse Géographique -->
              <mat-card class="geographic-card">
                <mat-card-header>
                  <mat-card-title>Ventes par Région</mat-card-title>
                  <mat-card-subtitle>Répartition géographique</mat-card-subtitle>
                </mat-card-header>
                <mat-card-content>
                  <div class="geographic-list">
                    @for (region of geographicData; track region.region) {
                      <div class="region-item">
                        <div class="region-info">
                          <span class="region-name">{{ region.region }}</span>
                          <span class="region-stats">{{ region.orders }} commandes</span>
                        </div>
                        <div class="region-sales">
                          <span class="sales-amount">{{ region.sales | currency:'FCFA':'symbol':'1.0-0':'fr' }}</span>
                          <span class="sales-percentage">{{ region.percentage }}%</span>
                        </div>
                        <mat-progress-bar 
                          mode="determinate" 
                          [value]="region.percentage"
                          color="primary">
                        </mat-progress-bar>
                      </div>
                    }
                  </div>
                </mat-card-content>
              </mat-card>
            </div>
          </mat-tab>

          <!-- Onglet Rapports -->
          <mat-tab label="Rapports & Export">
            <div class="tab-content">
              <div class="reports-grid">
                <!-- Rapport Mensuel -->
                <mat-card class="report-card">
                  <mat-card-header>
                    <mat-card-title>Rapport Mensuel</mat-card-title>
                    <mat-card-subtitle>Synthèse du mois</mat-card-subtitle>
                  </mat-card-header>
                  <mat-card-content>
                    <div class="report-summary">
                      <div class="summary-item">
                        <span class="label">Revenus totaux:</span>
                        <span class="value">{{ monthlySummary.totalRevenue | currency:'XOF':'symbol':'1.0-0':'fr' }}</span>
                      </div>
                      <div class="summary-item">
                        <span class="label">Commandes traitées:</span>
                        <span class="value">{{ monthlySummary.totalOrders }}</span>
                      </div>
                      <div class="summary-item">
                        <span class="label">Nouveaux clients:</span>
                        <span class="value">{{ monthlySummary.totalCustomers }}</span>
                      </div>
                      <div class="summary-item">
                        <span class="label">Produits vendus:</span>
                        <span class="value">{{ monthlySummary.totalProducts }}</span>
                      </div>
                    </div>
                    <div class="report-actions">
                      <button mat-raised-button color="primary" (click)="generateReport('monthly')">
                        <mat-icon>description</mat-icon>
                        Générer PDF
                      </button>
                      <button mat-raised-button (click)="exportReport('monthly', 'csv')">
                        <mat-icon>table_chart</mat-icon>
                        Exporter CSV
                      </button>
                    </div>
                  </mat-card-content>
                </mat-card>

                <!-- Rapport Hebdomadaire -->
                <mat-card class="report-card">
                  <mat-card-header>
                    <mat-card-title>Rapport Hebdomadaire</mat-card-title>
                    <mat-card-subtitle>Synthèse de la semaine</mat-card-subtitle>
                  </mat-card-header>
                  <mat-card-content>
                    <div class="report-summary">
                      <div class="summary-item">
                        <span class="label">Revenus cette semaine:</span>
                        <span class="value">{{ weeklySummary.totalRevenue | currency:'XOF':'symbol':'1.0-0':'fr' }}</span>
                      </div>
                      <div class="summary-item">
                        <span class="label">Commandes cette semaine:</span>
                        <span class="value">{{ weeklySummary.totalOrders }}</span>
                      </div>
                      <div class="summary-item">
                        <span class="label">Nouveaux clients:</span>
                        <span class="value">{{ weeklySummary.totalCustomers }}</span>
                      </div>
                      <div class="summary-item">
                        <span class="label">Produits vendus:</span>
                        <span class="value">{{ weeklySummary.totalProducts }}</span>
                      </div>
                    </div>
                    <div class="report-actions">
                      <button mat-raised-button color="primary" (click)="generateReport('weekly')">
                        <mat-icon>description</mat-icon>
                        Générer PDF
                      </button>
                      <button mat-raised-button (click)="exportReport('weekly', 'excel')">
                        <mat-icon>table_chart</mat-icon>
                        Exporter Excel
                      </button>
                    </div>
                  </mat-card-content>
                </mat-card>

                <!-- Rapport Personnalisé -->
                <mat-card class="report-card">
                  <mat-card-header>
                    <mat-card-title>Rapport Personnalisé</mat-card-title>
                    <mat-card-subtitle>Créez votre propre rapport</mat-card-subtitle>
                  </mat-card-header>
                  <mat-card-content>
                    <div class="custom-report-form">
                      <div class="form-group">
                        <label>Période:</label>
                        <mat-select [(ngModel)]="customReportPeriod">
                          <mat-option value="7d">7 derniers jours</mat-option>
                          <mat-option value="30d">30 derniers jours</mat-option>
                          <mat-option value="3m">3 derniers mois</mat-option>
                          <mat-option value="6m">6 derniers mois</mat-option>
                          <mat-option value="1y">1 an</mat-option>
                        </mat-select>
                      </div>
                      <div class="form-group">
                        <label>Format:</label>
                        <mat-select [(ngModel)]="customReportFormat">
                          <mat-option value="pdf">PDF</mat-option>
                          <mat-option value="csv">CSV</mat-option>
                          <mat-option value="excel">Excel</mat-option>
                        </mat-select>
                      </div>
                      <div class="form-group">
                        <label>Inclure:</label>
                        <div class="checkbox-group">
                          <label><input type="checkbox" [(ngModel)]="includeSales"> Ventes</label>
                          <label><input type="checkbox" [(ngModel)]="includeCustomers"> Clients</label>
                          <label><input type="checkbox" [(ngModel)]="includeProducts"> Produits</label>
                          <label><input type="checkbox" [(ngModel)]="includeGeographic"> Géographie</label>
                        </div>
                      </div>
                    </div>
                    <div class="report-actions">
                      <button mat-raised-button color="primary" (click)="generateCustomReport()">
                        <mat-icon>auto_awesome</mat-icon>
                        Générer Rapport
                      </button>
                    </div>
                  </mat-card-content>
                </mat-card>
              </div>
            </div>
          </mat-tab>
        </mat-tab-group>
      </div>
    </div>
  `,
  styles: [`
    .vendor-analytics {
      background: #f8fafc;
      min-height: 100vh;
    }

    .analytics-header {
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

    .header-filters {
      display: flex;
      gap: 1rem;
      align-items: center;
    }

    .period-select-wrapper {
      background: rgba(255, 255, 255, 0.2);
      border-radius: 8px;
      padding: 4px 12px;
      min-width: 200px;
      backdrop-filter: blur(10px);
      border: 1px solid rgba(255, 255, 255, 0.3);
    }

    .period-select-wrapper ::ng-deep .mat-mdc-select-value {
      color: white !important;
      font-weight: 500;
      font-size: 1rem;
    }

    .period-select-wrapper ::ng-deep .mat-mdc-select-arrow {
      color: white !important;
    }

    .period-select-wrapper ::ng-deep .mat-mdc-select-trigger {
      color: white !important;
    }

    .period-select-wrapper ::ng-deep .mat-mdc-select-panel {
      background: white;
      color: #1f2937;
      border-radius: 8px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
    }

    .period-select-wrapper ::ng-deep .mat-mdc-option {
      color: #1f2937;
    }

    .period-select-wrapper ::ng-deep .mat-mdc-option:hover,
    .period-select-wrapper ::ng-deep .mat-mdc-option.mdc-list-item--selected {
      background: rgba(139, 46, 46, 0.1);
    }

    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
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
      width: 60px;
      height: 60px;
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

    .kpi-description {
      font-size: 0.85rem;
      color: #6b7280;
      margin: 0;
    }

    .kpi-value {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .value {
      font-size: 2rem;
      font-weight: 700;
      color: #1f2937;
    }

    .change {
      display: flex;
      align-items: center;
      gap: 0.25rem;
      font-size: 0.9rem;
      font-weight: 600;
      padding: 0.25rem 0.75rem;
      border-radius: 20px;
    }

    .change-increase {
      background: #d1fae5;
      color: #065f46;
    }

    .change-decrease {
      background: #fee2e2;
      color: #991b1b;
    }

    .change-stable {
      background: #f3f4f6;
      color: #374151;
    }

    .analytics-content {
      padding: 0 2rem 2rem 2rem;
    }

    .tab-content {
      padding: 1.5rem 0;
    }

    .charts-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
      gap: 1.5rem;
      margin-bottom: 2rem;
    }

    .chart-card {
      border-radius: 16px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    }

    .chart-container {
      height: 300px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #f9fafb;
      border-radius: 8px;
    }

    .simple-chart {
      width: 100%;
      height: 100%;
      padding: 1rem;
    }

    .chart-title {
      text-align: center;
      font-weight: 600;
      color: #374151;
      margin-bottom: 1rem;
    }

    .chart-bars {
      display: flex;
      align-items: end;
      justify-content: space-around;
      height: 200px;
      gap: 0.5rem;
    }

    .bar-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      flex: 1;
      height: 100%;
    }

    .bar {
      background: linear-gradient(135deg, #8B2E2E, #D9744F);
      border-radius: 4px 4px 0 0;
      width: 100%;
      min-height: 20px;
      display: flex;
      align-items: flex-start;
      justify-content: center;
      position: relative;
      transition: all 0.3s ease;
    }

    .bar:hover {
      background: linear-gradient(135deg, #6B1F1F, #B85A3A);
      transform: scale(1.05);
    }

    .bar-value {
      position: absolute;
      top: -25px;
      font-size: 0.75rem;
      font-weight: 600;
      color: #374151;
      background: white;
      padding: 2px 6px;
      border-radius: 4px;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
      white-space: nowrap;
    }

    .bar-label {
      margin-top: 0.5rem;
      font-size: 0.8rem;
      color: #6b7280;
      text-align: center;
    }

    .chart-placeholder {
      text-align: center;
      color: #6b7280;
    }

    .chart-placeholder mat-icon {
      font-size: 3rem;
      width: 3rem;
      height: 3rem;
      margin-bottom: 1rem;
      opacity: 0.5;
    }

    .top-products-card,
    .top-customers-card,
    .geographic-card {
      margin-bottom: 2rem;
      border-radius: 16px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    }

    .top-products-list,
    .customers-list,
    .geographic-list {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .product-item,
    .customer-item,
    .region-item {
      display: flex;
      align-items: center;
      gap: 1rem;
      padding: 1rem;
      background: #f9fafb;
      border-radius: 12px;
      transition: all 0.3s ease;
    }

    .product-item:hover,
    .customer-item:hover,
    .region-item:hover {
      background: #f3f4f6;
      transform: translateX(4px);
    }

    .product-rank,
    .customer-rank {
      width: 32px;
      height: 32px;
      background: linear-gradient(135deg, #8B2E2E, #D9744F);
      color: white;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 700;
      font-size: 0.9rem;
    }

    .product-image,
    .customer-avatar {
      width: 60px;
      height: 60px;
      border-radius: 8px;
      overflow: hidden;
      background: #e5e7eb;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .product-image img,
    .customer-avatar img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .customer-avatar mat-icon {
      font-size: 2rem;
      color: #6b7280;
    }

    .product-info,
    .customer-info {
      flex: 1;
    }

    .product-name,
    .customer-name {
      font-weight: 600;
      color: #1f2937;
      margin-bottom: 0.25rem;
    }

    .product-stats,
    .customer-stats {
      display: flex;
      gap: 1rem;
      font-size: 0.85rem;
      color: #6b7280;
    }

    .product-conversion {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      min-width: 150px;
    }

    .conversion-text {
      font-size: 0.8rem;
      color: #6b7280;
      text-align: center;
    }

    .customer-last-order {
      font-size: 0.8rem;
      color: #6b7280;
    }

    .region-info {
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
    }

    .region-name {
      font-weight: 600;
      color: #1f2937;
    }

    .region-stats {
      font-size: 0.85rem;
      color: #6b7280;
    }

    .region-sales {
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 0.25rem;
      min-width: 120px;
    }

    .sales-amount {
      font-weight: 700;
      color: #8B2E2E;
    }

    .sales-percentage {
      font-size: 0.8rem;
      color: #6b7280;
    }

    .reports-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
      gap: 1.5rem;
    }

    .report-card {
      border-radius: 16px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    }

    .report-summary {
      display: flex;
      flex-direction: column;
      gap: 1rem;
      margin-bottom: 1.5rem;
    }

    .summary-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0.75rem;
      background: #f9fafb;
      border-radius: 8px;
    }

    .summary-item .label {
      color: #6b7280;
      font-size: 0.9rem;
    }

    .summary-item .value {
      font-weight: 700;
      color: #1f2937;
    }

    .report-actions {
      display: flex;
      gap: 1rem;
      flex-wrap: wrap;
    }

    .custom-report-form {
      display: flex;
      flex-direction: column;
      gap: 1rem;
      margin-bottom: 1.5rem;
    }

    .form-group {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .form-group label {
      font-weight: 600;
      color: #374151;
    }

    .checkbox-group {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .checkbox-group label {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-weight: normal;
      cursor: pointer;
    }

    @media (max-width: 768px) {
      .analytics-header {
        flex-direction: column;
        text-align: center;
      }

      .header-filters {
        flex-direction: column;
        width: 100%;
      }

      .kpi-grid {
        grid-template-columns: 1fr;
      }

      .charts-grid {
        grid-template-columns: 1fr;
      }

      .reports-grid {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class VendorAnalyticsComponent implements OnInit, OnDestroy {
  Math = Math;
  isLoading = false;
  
  selectedPeriod: string = '30d';
  selectedPeriodLabel: string = '30 derniers jours';
  customReportPeriod: string = '30d';
  customReportFormat: string = 'pdf';
  includeSales: boolean = true;
  includeCustomers: boolean = true;
  includeProducts: boolean = true;
  includeGeographic: boolean = false;

  errorMessage: string | null = null;
  analyticsKPIs: AnalyticsKPI[] = [];
  monthlySummary: ReportSummary = {
    totalRevenue: 0,
    totalOrders: 0,
    totalCustomers: 0,
    totalProducts: 0
  };
  weeklySummary: ReportSummary = {
    totalRevenue: 0,
    totalOrders: 0,
    totalCustomers: 0,
    totalProducts: 0
  };
  private subscriptions: Subscription[] = [];

  constructor(
    private vendorService: VendorService
  ) {}

  ngOnDestroy(): void {
    this.subscriptions.forEach(sub => sub.unsubscribe());
  }

  // Configuration des graphiques
  revenueChartData: any = {
    labels: [],
    datasets: [
      {
        data: [],
        label: 'Revenus (FCFA)',
        borderColor: '#8B2E2E',
        backgroundColor: 'rgba(139, 46, 46, 0.1)',
        borderWidth: 3,
        fill: true,
        tension: 0.4
      }
    ]
  };

  ordersChartData: any = {
    labels: [],
    datasets: [
      {
        data: [],
        label: 'Commandes',
        backgroundColor: 'rgba(139, 46, 46, 0.8)',
        borderColor: '#8B2E2E',
        borderWidth: 1
      }
    ]
  };

  topProducts: TopProduct[] = [];

  topCustomers: TopCustomer[] = [];

  geographicData: GeographicData[] = [];

  ngOnInit(): void {
    this.loadAnalytics();
  }

  loadAnalytics(): void {
    this.isLoading = true;
    this.errorMessage = null;

    const period = this.convertPeriodToApiFormat(this.selectedPeriod);
    const dashboard$ = this.vendorService.getAnalyticsDashboard({ period }).pipe(
      catchError(() => of(null))
    );
    const sales$ = this.vendorService.getSalesReport({ period }).pipe(
      catchError(() => of(null))
    );
    const weeklySales$ = this.vendorService.getSalesReport({ period: '7d' }).pipe(
      catchError(() => of(null))
    );
    const products$ = this.vendorService.getProductsReport({ period }).pipe(
      catchError(() => of(null))
    );
    const customers$ = this.vendorService.getCustomersReport({ period }).pipe(
      catchError(() => of(null))
    );
    const traffic$ = this.vendorService.getTrafficReport({ period }).pipe(
      catchError(() => of(null))
    );
    const conversions$ = this.vendorService.getConversionsReport({ period }).pipe(
      catchError(() => of(null))
    );

    const analyticsSub = forkJoin({
      dashboard: dashboard$,
      sales: sales$,
      weeklySales: weeklySales$,
      products: products$,
      customers: customers$,
      traffic: traffic$,
      conversions: conversions$
    }).subscribe({
      next: (responses: any) => {
        const dashboard = responses.dashboard?.data || responses.dashboard || {};
        const sales = responses.sales?.data || responses.sales || {};
        const weeklySales = responses.weeklySales?.data || responses.weeklySales || {};
        const products = responses.products?.data || responses.products || {};
        const customers = responses.customers?.data || responses.customers || {};
        const traffic = responses.traffic?.data || responses.traffic || {};
        const conversions = responses.conversions?.data || responses.conversions || {};

        this.updateChartDataFromAPI(sales, dashboard);
        this.updateKPIsFromAPI(dashboard, sales, products, customers, traffic, conversions);
        this.updateTopProductsFromAPI(products);
        this.updateTopCustomersFromAPI(customers);
        this.updateGeographicDataFromAPI(customers);
        this.updateReportSummaries(sales, weeklySales, customers, products);
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
        this.errorMessage = 'Erreur lors du chargement des analytics. Veuillez réessayer.';
      }
    });

    this.subscriptions.push(analyticsSub);
  }

  private convertPeriodToApiFormat(period: string): string {
    const mapping: Record<string, string> = {
      'today': '7d', // Aujourd'hui -> 7 jours pour avoir des données
      '7d': '7d',
      '30d': '30d',
      '3m': '90d',
      '1y': '1y',
      'custom': '30d'
    };
    return mapping[period] || '30d';
  }

  private updateChartDataFromAPI(salesAnalytics: any, dashboardAnalytics: any): void {
    const dailySales = salesAnalytics.dailySales || dashboardAnalytics.revenue_trend || [];

    if (dailySales.length > 0) {
      const labels = dailySales.map((item: any) => {
        const date = new Date(item.date);
        if (this.selectedPeriod === 'today') {
          return `${date.getHours()}h`;
        } else if (this.selectedPeriod === '7d') {
          const days = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];
          return days[date.getDay()];
        } else {
          return date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
        }
      });

      this.revenueChartData = {
        labels: labels,
        datasets: [{
          data: dailySales.map((item: any) => item.revenue || item.total_revenue || 0),
          label: 'Revenus (FCFA)',
          borderColor: '#8B2E2E',
          backgroundColor: 'rgba(139, 46, 46, 0.1)',
          borderWidth: 3,
          fill: true,
          tension: 0.4
        }]
      };

      this.ordersChartData = {
        labels: labels,
        datasets: [{
          data: dailySales.map((item: any) => item.orders || item.total_orders || 0),
          label: 'Commandes',
          backgroundColor: 'rgba(139, 46, 46, 0.8)',
          borderColor: '#8B2E2E',
          borderWidth: 1
        }]
      };
    }
  }

  private updateKPIsFromAPI(dashboard: any, sales: any, products: any, customers: any, traffic: any, conversions: any): void {
    const totalRevenue = sales.totalRevenue || dashboard.sales?.total_revenue || dashboard.sales?.totalRevenue || 0;
    const totalOrders = sales.totalOrders || dashboard.sales?.total_orders || dashboard.sales?.totalOrders || 0;
    const averageOrderValue = sales.averageOrderValue || dashboard.sales?.average_order_value || dashboard.sales?.averageOrderValue || 0;
    const conversionRate = conversions.overall_conversion_rate ?? sales.conversionRate ?? dashboard.conversionRate ?? 0;
    const totalProducts = products.totalProducts || dashboard.products?.total || dashboard.products?.total_products || 0;
    const lowStock = products.lowStock || dashboard.products?.low_stock || 0;
    const totalCustomers = customers.totalCustomers || dashboard.customers?.total || dashboard.customers?.total_customers || 0;
    const newCustomers = customers.newCustomers || dashboard.customers?.new_customers || 0;
    const trafficViews = products.totalViews || dashboard.totalViews || 0;
    const cartToOrderRate = conversions.cart_to_order_rate || 0;

    this.analyticsKPIs = [
      {
        title: 'Revenus Totaux',
        value: this.formatCurrency(totalRevenue),
        change: 0,
        changeType: 'stable',
        icon: 'payments',
        color: '#4caf50',
        description: 'Revenus sur la période'
      },
      {
        title: 'Commandes',
        value: totalOrders.toString(),
        change: 0, // À calculer depuis les données précédentes
        changeType: 'stable',
        icon: 'shopping_cart',
        color: '#2196f3',
        description: 'Total des commandes'
      },
      {
        title: 'Panier Moyen',
        value: this.formatCurrency(averageOrderValue),
        change: 0,
        changeType: 'stable',
        icon: 'shopping_bag',
        color: '#ff9800',
        description: 'Valeur moyenne par commande'
      },
      {
        title: 'Taux de Conversion',
        value: `${Number(conversionRate || 0).toFixed(1)}%`,
        change: 0,
        changeType: 'stable',
        icon: 'trending_up',
        color: '#9c27b0',
        description: 'Taux de conversion'
      },
      {
        title: 'Produits Actifs',
        value: totalProducts.toString(),
        change: 0,
        changeType: 'stable',
        icon: 'inventory_2',
        color: '#607d8b',
        description: 'Catalogue actuellement publié'
      },
      {
        title: 'Stock Faible',
        value: lowStock.toString(),
        change: 0,
        changeType: 'stable',
        icon: 'warning',
        color: '#f59e0b',
        description: 'Produits sous seuil'
      },
      {
        title: 'Clients Actifs',
        value: totalCustomers.toString(),
        change: 0,
        changeType: 'stable',
        icon: 'groups',
        color: '#10b981',
        description: 'Clients ayant acheté'
      },
      {
        title: 'Nouveaux Clients',
        value: newCustomers.toString(),
        change: 0,
        changeType: 'stable',
        icon: 'person_add',
        color: '#ec4899',
        description: 'Nouveaux acheteurs'
      },
      {
        title: 'Vues Produits',
        value: trafficViews.toString(),
        change: 0,
        changeType: 'stable',
        icon: 'visibility',
        color: '#3b82f6',
        description: 'Vues produits sur la période'
      },
      {
        title: 'Panier -> Commande',
        value: `${Number(cartToOrderRate || 0).toFixed(1)}%`,
        change: 0,
        changeType: 'stable',
        icon: 'shopping_bag',
        color: '#14b8a6',
        description: 'Conversion panier vers commande'
      }
    ];
  }

  private updateTopProductsFromAPI(analytics: any): void {
    const products = analytics.topPerformingProducts || analytics.top_products || analytics.topProducts || [];

    if (products.length > 0) {
      this.topProducts = products.slice(0, 5).map((product: any) => ({
        name: product.name,
        sales: product.sales || 0,
        revenue: product.revenue || 0,
        views: product.views || 0,
        conversion: product.conversion_rate || 0,
        image: product.image || product.primary_image || '/assets/images/placeholder-product.jpg'
      }));
    }
  }

  private updateTopCustomersFromAPI(analytics: any): void {
    const customers = analytics.topCustomers || analytics.top_customers || [];

    if (customers.length > 0) {
      this.topCustomers = customers.slice(0, 5).map((customer: any) => {
        const lastOrderDate = customer.last_order_date ? new Date(customer.last_order_date) : null;
        const daysAgo = lastOrderDate ? Math.floor((Date.now() - lastOrderDate.getTime()) / (1000 * 60 * 60 * 24)) : null;
        let lastOrderText = 'Jamais';
        if (daysAgo !== null) {
          if (daysAgo === 0) lastOrderText = 'Aujourd\'hui';
          else if (daysAgo === 1) lastOrderText = 'Hier';
          else if (daysAgo < 7) lastOrderText = `Il y a ${daysAgo} jours`;
          else if (daysAgo < 30) lastOrderText = `Il y a ${Math.floor(daysAgo / 7)} semaines`;
          else lastOrderText = `Il y a ${Math.floor(daysAgo / 30)} mois`;
        }

        return {
          name: customer.name,
          orders: customer.total_orders || 0,
          totalSpent: customer.total_spent || 0,
          lastOrder: lastOrderText,
          avatar: customer.avatar
        };
      });
    }
  }

  private updateGeographicDataFromAPI(analytics: any): void {
    const geographicDistribution = analytics.geographicDistribution || analytics.geographic_distribution || [];

    if (geographicDistribution.length > 0) {
      const totalSales = geographicDistribution.reduce((sum: number, item: any) => sum + (item.revenue || 0), 0);
      this.geographicData = geographicDistribution.map((item: any) => ({
        region: item.country + (item.region ? ` - ${item.region}` : ''),
        sales: item.revenue || 0,
        orders: item.customers || 0,
        percentage: totalSales > 0 ? Math.round((item.revenue / totalSales) * 100) : 0
      }));
    }
  }

  private updateReportSummaries(sales: any, weeklySales: any, customers: any, products: any): void {
    this.monthlySummary = {
      totalRevenue: sales.totalRevenue || 0,
      totalOrders: sales.totalOrders || 0,
      totalCustomers: customers.totalCustomers || 0,
      totalProducts: products.totalProducts || 0
    };

    this.weeklySummary = {
      totalRevenue: weeklySales.totalRevenue || 0,
      totalOrders: weeklySales.totalOrders || 0,
      totalCustomers: customers.newCustomers || 0,
      totalProducts: products.activeProducts || products.totalProducts || 0
    };
  }

  private formatCurrency(amount: number): string {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'XOF'
    }).format(amount);
  }

  updateAnalytics(): void {
    // Mise à jour des labels selon la période sélectionnée
    const periodLabels: { [key: string]: string } = {
      'today': 'Aujourd\'hui',
      '7d': '7 derniers jours',
      '30d': '30 derniers jours',
      '3m': '3 derniers mois',
      '1y': '1 an',
      'custom': 'Période personnalisée'
    };
    
    this.selectedPeriodLabel = periodLabels[this.selectedPeriod] || '30 derniers jours';
    
    // Recharger les données depuis l'API avec la nouvelle période
    this.loadAnalytics();
  }

  exportReport(type?: string, format?: string): void {
    const period = this.selectedPeriod;
    const fileName = `analytics_${type || 'all'}_${period}_${Date.now()}`;

    if (format === 'csv' || !format) {
      // Export CSV basique
      const csvData = this.generateCSVData(type);
      this.downloadFile(csvData, `${fileName}.csv`, 'text/csv');
    } else if (format === 'excel') {
      // Pour Excel, utiliser CSV pour l'instant
      const csvData = this.generateCSVData(type);
      this.downloadFile(csvData, `${fileName}.csv`, 'text/csv');
    }
  }

  generateReport(type: string): void {
    // Générer rapport PDF (placeholder pour l'instant)
    alert(`Génération du rapport ${type} en cours...`);
  }

  generateCustomReport(): void {
    alert(`Génération du rapport personnalisé en cours...
Période: ${this.customReportPeriod}
Format: ${this.customReportFormat}
Inclus: ${this.includeSales ? 'Ventes ' : ''}${this.includeCustomers ? 'Clients ' : ''}${this.includeProducts ? 'Produits ' : ''}${this.includeGeographic ? 'Géographie' : ''}`);
  }

  private generateCSVData(type?: string): string {
    let csv = '';

    if (!type || type === 'monthly' || type === 'weekly') {
      // Export des données de revenus
      csv += 'Date,Revenus (FCFA),Commandes\n';
      this.revenueChartData.labels.forEach((label: string, index: number) => {
        const revenue = this.revenueChartData.datasets[0].data[index];
        const orders = this.ordersChartData.datasets[0].data[index];
        csv += `${label},${revenue},${orders}\n`;
      });
    }

    return csv;
  }

  private downloadFile(data: string, filename: string, type: string): void {
    const blob = new Blob([data], { type });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    window.URL.revokeObjectURL(url);
  }

  getMaxValue(dataArray: number[]): number {
    if (!dataArray || dataArray.length === 0) return 1;
    return Math.max(...dataArray);
  }
}
