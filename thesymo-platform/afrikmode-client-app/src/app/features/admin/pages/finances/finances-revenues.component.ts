// Finances Revenues Component — données réelles
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AdminService } from '../../../../core/services/admin.service';

@Component({
  selector: 'app-finances-revenues',
  standalone: true,
  imports: [CommonModule, FormsModule, MatCardModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule],
  template: `
    <div class="admin-page">
      <div class="page-header">
        <div>
          <h1 class="page-title">
            <mat-icon>trending_up</mat-icon>
            Revenus
          </h1>
          <p class="page-subtitle">Revenus réels générés par la plateforme</p>
        </div>
        <div class="header-actions">
          <select [(ngModel)]="period" (change)="loadData()">
            <option value="7d">7 derniers jours</option>
            <option value="30d">30 derniers jours</option>
            <option value="90d">90 derniers jours</option>
            <option value="1y">12 derniers mois</option>
          </select>
          <button mat-raised-button color="primary" (click)="loadData()">
            <mat-icon>refresh</mat-icon>
            Actualiser
          </button>
        </div>
      </div>

      <div class="stats-grid">
        <mat-card class="stat-card">
          <mat-icon class="stat-icon green">trending_up</mat-icon>
          <div class="stat-details">
            <div class="stat-value">{{ overview.total_revenue | number:'1.0-0' }} FCFA</div>
            <div class="stat-label">Revenus totaux (commandes payées)</div>
          </div>
        </mat-card>
        <mat-card class="stat-card">
          <mat-icon class="stat-icon blue">percent</mat-icon>
          <div class="stat-details">
            <div class="stat-value">{{ overview.total_commissions | number:'1.0-0' }} FCFA</div>
            <div class="stat-label">Commissions plateforme (10 %)</div>
          </div>
        </mat-card>
        <mat-card class="stat-card">
          <mat-icon class="stat-icon purple">account_balance</mat-icon>
          <div class="stat-details">
            <div class="stat-value">{{ overview.net_revenue | number:'1.0-0' }} FCFA</div>
            <div class="stat-label">Part vendeurs (90 %)</div>
          </div>
        </mat-card>
        <mat-card class="stat-card">
          <mat-icon class="stat-icon orange">shopping_bag</mat-icon>
          <div class="stat-details">
            <div class="stat-value">{{ overview.total_orders }}</div>
            <div class="stat-label">Commandes payées</div>
          </div>
        </mat-card>
      </div>

      <mat-card class="content-card">
        <h2><mat-icon>bar_chart</mat-icon> Évolution des revenus</h2>
        @if (loading) {
          <div class="loading"><mat-spinner diameter="42"></mat-spinner></div>
        } @else if (!chartData.length) {
          <div class="empty">
            <mat-icon>hourglass_empty</mat-icon>
            <p>Aucun revenu sur cette période</p>
          </div>
        } @else {
          <table class="data-table">
            <thead>
              <tr>
                <th>Date</th>
                <th class="right">Commandes</th>
                <th class="right">Revenus</th>
                <th>Volume</th>
              </tr>
            </thead>
            <tbody>
              @for (row of chartData; track row.period) {
                <tr>
                  <td>{{ row.period | date:'dd/MM/yyyy' }}</td>
                  <td class="right">{{ row.orders }}</td>
                  <td class="right amount">{{ row.revenue | number:'1.0-0' }} FCFA</td>
                  <td>
                    <div class="bar-track">
                      <div class="bar-fill" [style.width.%]="barWidth(row.revenue)"></div>
                    </div>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        }
      </mat-card>
    </div>
  `,
  styles: [`
    .admin-page { padding: 24px; background: #f8f9fa; min-height: 100vh; }
    .page-header { margin-bottom: 24px; display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; flex-wrap: wrap; }
    .page-title { display: flex; align-items: center; gap: 12px; margin: 0 0 8px 0; font-size: 32px; font-weight: 700; color: #1e293b; }
    .page-title mat-icon { font-size: 36px; width: 36px; height: 36px; color: #10b981; }
    .page-subtitle { margin: 0; color: #64748b; font-size: 16px; }
    .header-actions { display: flex; gap: 12px; align-items: center; }
    .header-actions select { padding: 10px 14px; border: 1px solid #e2e8f0; border-radius: 8px; background: white; font-size: 14px; }
    .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 16px; margin-bottom: 24px; }
    .stat-card { padding: 24px; display: flex; align-items: center; gap: 16px; border-radius: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
    .stat-icon { font-size: 44px; width: 44px; height: 44px; }
    .stat-icon.green { color: #10b981; }
    .stat-icon.blue { color: #3b82f6; }
    .stat-icon.purple { color: #8b5cf6; }
    .stat-icon.orange { color: #f59e0b; }
    .stat-details .stat-value { font-size: 24px; font-weight: 700; color: #1e293b; }
    .stat-details .stat-label { font-size: 13px; color: #64748b; }
    .content-card { padding: 24px; border-radius: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
    .content-card h2 { display: flex; align-items: center; gap: 8px; font-size: 18px; margin: 0 0 16px 0; color: #1e293b; }
    .content-card h2 mat-icon { color: #10b981; }
    .loading, .empty { padding: 48px; text-align: center; color: #94a3b8; }
    .empty mat-icon { font-size: 56px; width: 56px; height: 56px; opacity: .5; margin-bottom: 12px; }
    .data-table { width: 100%; border-collapse: collapse; }
    .data-table th { text-align: left; padding: 10px 12px; font-size: 12px; text-transform: uppercase; color: #64748b; border-bottom: 2px solid #e2e8f0; }
    .data-table td { padding: 12px; border-bottom: 1px solid #f1f5f9; font-size: 14px; color: #334155; }
    .right { text-align: right; }
    .amount { font-weight: 600; color: #10b981; }
    .bar-track { background: #f1f5f9; border-radius: 6px; height: 10px; min-width: 120px; }
    .bar-fill { background: linear-gradient(90deg, #10b981, #34d399); height: 100%; border-radius: 6px; }
  `]
})
export class FinancesRevenuesComponent implements OnInit {
  period = '30d';
  loading = true;
  overview = { total_revenue: 0, total_commissions: 0, net_revenue: 0, total_orders: 0 };
  chartData: Array<{ period: string; revenue: number; orders: number }> = [];
  maxRevenue = 0;

  constructor(private adminService: AdminService) {}

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.loading = true;
    this.adminService.getFinancesOverview(this.period).subscribe({
      next: (res: any) => {
        const d = res?.data || {};
        this.overview = {
          total_revenue: d.total_revenue || 0,
          total_commissions: d.total_commissions || 0,
          net_revenue: d.net_revenue || 0,
          total_orders: d.total_orders || 0
        };
      },
      error: (err) => console.error('Erreur overview revenus:', err)
    });

    this.adminService.getFinancesRevenueChart(this.period).subscribe({
      next: (res: any) => {
        this.chartData = (res?.data || []).map((r: any) => ({
          period: r.period,
          revenue: parseFloat(r.revenue) || 0,
          orders: parseInt(r.orders) || 0
        }));
        this.maxRevenue = Math.max(...this.chartData.map(r => r.revenue), 1);
        this.loading = false;
      },
      error: (err) => {
        console.error('Erreur revenue chart:', err);
        this.loading = false;
      }
    });
  }

  barWidth(revenue: number): number {
    return Math.max((revenue / this.maxRevenue) * 100, 2);
  }
}
