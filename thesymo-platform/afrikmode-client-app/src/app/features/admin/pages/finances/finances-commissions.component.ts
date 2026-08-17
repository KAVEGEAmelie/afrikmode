// Finances Commissions Component — données réelles
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AdminService } from '../../../../core/services/admin.service';

@Component({
  selector: 'app-finances-commissions',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule],
  template: `
    <div class="admin-page">
      <div class="page-header">
        <div>
          <h1 class="page-title">
            <mat-icon>payments</mat-icon>
            Commissions
          </h1>
          <p class="page-subtitle">Commission de 10 % prélevée sur chaque commande payée</p>
        </div>
        <button mat-raised-button color="primary" (click)="loadData()">
          <mat-icon>refresh</mat-icon>
          Actualiser
        </button>
      </div>

      <div class="stats-grid">
        <mat-card class="stat-card">
          <mat-icon class="stat-icon blue">payments</mat-icon>
          <div class="stat-details">
            <div class="stat-value">{{ totalCommissions | number:'1.0-0' }} FCFA</div>
            <div class="stat-label">Total des commissions ({{ totalCount }} commandes)</div>
          </div>
        </mat-card>
        <mat-card class="stat-card">
          <mat-icon class="stat-icon green">check_circle</mat-icon>
          <div class="stat-details">
            <div class="stat-value">{{ collectedCommissions | number:'1.0-0' }} FCFA</div>
            <div class="stat-label">Commissions encaissées (versement vendeur fait)</div>
          </div>
        </mat-card>
      </div>

      <mat-card class="content-card">
        <h2><mat-icon>receipt_long</mat-icon> Détail par commande</h2>
        @if (loading) {
          <div class="loading"><mat-spinner diameter="42"></mat-spinner></div>
        } @else if (!commissions.length) {
          <div class="empty">
            <mat-icon>hourglass_empty</mat-icon>
            <p>Aucune commande payée pour l'instant</p>
          </div>
        } @else {
          <table class="data-table">
            <thead>
              <tr>
                <th>Commande</th>
                <th>Boutique</th>
                <th>Date</th>
                <th class="right">Total commande</th>
                <th class="right">Commission (10 %)</th>
              </tr>
            </thead>
            <tbody>
              @for (c of commissions; track c.id) {
                <tr>
                  <td class="order-number">{{ c.order_number }}</td>
                  <td>{{ c.store_name || '—' }}</td>
                  <td>{{ c.created_at | date:'dd/MM/yyyy HH:mm' }}</td>
                  <td class="right">{{ c.total_amount | number:'1.0-0' }} FCFA</td>
                  <td class="right amount">{{ c.commission | number:'1.0-0' }} FCFA</td>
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
    .page-title mat-icon { font-size: 36px; width: 36px; height: 36px; color: #3b82f6; }
    .page-subtitle { margin: 0; color: #64748b; font-size: 16px; }
    .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 16px; margin-bottom: 24px; }
    .stat-card { padding: 24px; display: flex; align-items: center; gap: 16px; border-radius: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
    .stat-icon { font-size: 44px; width: 44px; height: 44px; }
    .stat-icon.blue { color: #3b82f6; }
    .stat-icon.green { color: #10b981; }
    .stat-details .stat-value { font-size: 24px; font-weight: 700; color: #1e293b; }
    .stat-details .stat-label { font-size: 13px; color: #64748b; }
    .content-card { padding: 24px; border-radius: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
    .content-card h2 { display: flex; align-items: center; gap: 8px; font-size: 18px; margin: 0 0 16px 0; color: #1e293b; }
    .content-card h2 mat-icon { color: #3b82f6; }
    .loading, .empty { padding: 48px; text-align: center; color: #94a3b8; }
    .empty mat-icon { font-size: 56px; width: 56px; height: 56px; opacity: .5; margin-bottom: 12px; }
    .data-table { width: 100%; border-collapse: collapse; }
    .data-table th { text-align: left; padding: 10px 12px; font-size: 12px; text-transform: uppercase; color: #64748b; border-bottom: 2px solid #e2e8f0; }
    .data-table td { padding: 12px; border-bottom: 1px solid #f1f5f9; font-size: 14px; color: #334155; }
    .right { text-align: right; }
    .order-number { font-weight: 600; color: #1e293b; }
    .amount { font-weight: 600; color: #3b82f6; }
  `]
})
export class FinancesCommissionsComponent implements OnInit {
  loading = true;
  commissions: any[] = [];
  totalCommissions = 0;
  collectedCommissions = 0;
  totalCount = 0;

  constructor(private adminService: AdminService) {}

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.loading = true;
    this.adminService.getFinancesCommissions({ limit: 100 }).subscribe({
      next: (res: any) => {
        this.commissions = (res?.data || []).map((c: any) => ({
          ...c,
          total_amount: parseFloat(c.total_amount) || 0,
          commission: parseFloat(c.commission) || 0
        }));
        this.totalCount = res?.pagination?.total || this.commissions.length;
        this.totalCommissions = this.commissions.reduce((sum, c) => sum + c.commission, 0);
        this.loading = false;
      },
      error: (err) => {
        console.error('Erreur chargement commissions:', err);
        this.loading = false;
      }
    });

    this.adminService.getCommissionsSummary().subscribe({
      next: (res: any) => {
        this.collectedCommissions = res?.data?.total_commissions || 0;
      },
      error: (err) => console.error('Erreur résumé commissions:', err)
    });
  }
}
