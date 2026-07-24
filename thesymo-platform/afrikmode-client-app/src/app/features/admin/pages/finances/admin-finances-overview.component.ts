// Admin Finances Overview Component — données réelles + cycle de l'argent
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { AdminService } from '../../../../core/services/admin.service';
import { ToastService } from '../../../../core/services/toast.service';

interface CycleEntry {
  order_id: string;
  order_number: string;
  customer_name: string;
  store_name: string;
  total_amount: number;
  platform_commission: number;
  vendor_share: number;
  status: string;
  etape: string;
  paid_at: string;
  delivered_at: string | null;
  receipt_confirmed_at: string | null;
  payout_processed: boolean;
  payout_processed_at: string | null;
}

@Component({
  selector: 'app-admin-finances-overview',
  standalone: true,
  imports: [CommonModule, FormsModule, MatCardModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule, MatTooltipModule],
  template: `
    <div class="admin-page">
      <div class="page-header">
        <div>
          <h1 class="page-title">
            <mat-icon>account_balance</mat-icon>
            Vue d'ensemble Financière
          </h1>
          <p class="page-subtitle">Finances réelles de la plateforme (commission 10 %)</p>
        </div>
        <div class="header-actions">
          <select [(ngModel)]="period" (change)="loadOverview()">
            <option value="7d">7 derniers jours</option>
            <option value="30d">30 derniers jours</option>
            <option value="90d">90 derniers jours</option>
            <option value="1y">12 derniers mois</option>
          </select>
          <button mat-raised-button color="primary" (click)="loadAll()">
            <mat-icon>refresh</mat-icon>
            Actualiser
          </button>
        </div>
      </div>

      <div class="stats-grid">
        <mat-card class="stat-card">
          <mat-icon class="stat-icon success">trending_up</mat-icon>
          <div class="stat-details">
            <div class="stat-value">{{ overview.total_revenue | number:'1.0-0' }} FCFA</div>
            <div class="stat-label">Revenus totaux (commandes payées)</div>
          </div>
        </mat-card>

        <mat-card class="stat-card">
          <mat-icon class="stat-icon primary">percent</mat-icon>
          <div class="stat-details">
            <div class="stat-value">{{ overview.total_commissions | number:'1.0-0' }} FCFA</div>
            <div class="stat-label">Commissions plateforme (10 %)</div>
          </div>
        </mat-card>

        <mat-card class="stat-card">
          <mat-icon class="stat-icon warning">savings</mat-icon>
          <div class="stat-details">
            <div class="stat-value">{{ overview.total_payouts | number:'1.0-0' }} FCFA</div>
            <div class="stat-label">Versements vendeurs effectués</div>
          </div>
        </mat-card>

        <mat-card class="stat-card">
          <mat-icon class="stat-icon info">shopping_bag</mat-icon>
          <div class="stat-details">
            <div class="stat-value">{{ overview.total_orders }}</div>
            <div class="stat-label">Commandes payées</div>
          </div>
        </mat-card>
      </div>

      <!-- Cycle de l'argent -->
      <mat-card class="content-card">
        <h2><mat-icon>route</mat-icon> Cycle de l'argent — paiement → livraison → versement vendeur</h2>
        <p class="cycle-hint">
          L'argent payé par le client est conservé par la plateforme. Quand le client confirme la réception,
          90 % sont crédités au vendeur et la plateforme garde ses 10 % de commission.
        </p>

        @if (loadingCycle) {
          <div class="loading"><mat-spinner diameter="42"></mat-spinner><p>Chargement…</p></div>
        } @else if (!cycle.length) {
          <div class="empty">
            <mat-icon>hourglass_empty</mat-icon>
            <p>Aucune commande payée pour l'instant</p>
          </div>
        } @else {
          <div class="cycle-table-wrap">
            <table class="cycle-table">
              <thead>
                <tr>
                  <th>Commande</th>
                  <th>Client</th>
                  <th>Boutique</th>
                  <th class="right">Total payé</th>
                  <th class="right">Commission (10 %)</th>
                  <th class="right">Part vendeur (90 %)</th>
                  <th>Étape du circuit</th>
                  <th>Versement vendeur</th>
                </tr>
              </thead>
              <tbody>
                @for (c of cycle; track c.order_id) {
                  <tr>
                    <td class="order">
                      {{ c.order_number }}
                      <div class="sub">payée le {{ c.paid_at | date:'dd/MM/yyyy' }}</div>
                    </td>
                    <td>{{ c.customer_name || '—' }}</td>
                    <td>{{ c.store_name || '—' }}</td>
                    <td class="right amount">{{ c.total_amount | number:'1.0-0' }} F</td>
                    <td class="right commission">{{ c.platform_commission | number:'1.0-0' }} F</td>
                    <td class="right vendor">{{ c.vendor_share | number:'1.0-0' }} F</td>
                    <td>
                      <div class="steps">
                        <span class="step done" matTooltip="Client a payé — argent chez la plateforme">
                          <mat-icon>paid</mat-icon>
                        </span>
                        <span class="step" [class.done]="isDelivered(c)" [matTooltip]="isDelivered(c) ? ('Livrée le ' + (c.delivered_at | date:'dd/MM/yyyy')) : 'En attente de livraison'">
                          <mat-icon>local_shipping</mat-icon>
                        </span>
                        <span class="step" [class.done]="!!c.receipt_confirmed_at" [matTooltip]="c.receipt_confirmed_at ? ('Réception confirmée le ' + (c.receipt_confirmed_at | date:'dd/MM/yyyy')) : 'En attente de confirmation du client'">
                          <mat-icon>how_to_reg</mat-icon>
                        </span>
                        <span class="step" [class.done]="c.payout_processed" [matTooltip]="c.payout_processed ? ('Vendeur crédité le ' + (c.payout_processed_at | date:'dd/MM/yyyy')) : 'Versement en attente'">
                          <mat-icon>account_balance_wallet</mat-icon>
                        </span>
                      </div>
                      <div class="etape-label">{{ getEtapeLabel(c.etape) }}</div>
                    </td>
                    <td>
                      @if (c.payout_processed) {
                        <span class="badge badge-done">✓ Versé au vendeur</span>
                      } @else if (c.receipt_confirmed_at) {
                        <span class="badge badge-soon">Réception confirmée</span>
                      } @else {
                        <span class="badge badge-wait">Retenu par la plateforme</span>
                      }
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }
      </mat-card>
    </div>
  `,
  styles: [`
    .admin-page { padding: 24px; background: #f8f9fa; min-height: 100vh; }
    .page-header { margin-bottom: 28px; display: flex; justify-content: space-between; align-items: flex-start; gap: 1rem; flex-wrap: wrap; }
    .page-title { display: flex; align-items: center; gap: 12px; margin: 0 0 8px 0; font-size: 30px; font-weight: 700; color: #1e293b; }
    .page-title mat-icon { font-size: 34px; width: 34px; height: 34px; color: #8b2e2e; }
    .page-subtitle { margin: 0; color: #64748b; font-size: 15px; }
    .header-actions { display: flex; gap: 10px; align-items: center; }
    .header-actions select { border: 1px solid #e8e0d8; border-radius: 10px; padding: 9px 12px; background: #fff; font-size: 14px; color: #4a4038; }

    .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 20px; margin-bottom: 24px; }
    .stat-card { padding: 22px; display: flex; align-items: center; gap: 16px; border-radius: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.08); }
    .stat-icon { font-size: 42px; width: 42px; height: 42px; }
    .stat-icon.success { color: #10b981; }
    .stat-icon.primary { color: #8b2e2e; }
    .stat-icon.warning { color: #f59e0b; }
    .stat-icon.info { color: #8b5cf6; }
    .stat-details .stat-value { font-size: 22px; font-weight: 700; color: #1e293b; }
    .stat-details .stat-label { font-size: 13px; color: #64748b; }

    .content-card { padding: 22px; border-radius: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.08); }
    .content-card h2 { display: flex; align-items: center; gap: 8px; margin: 0 0 6px 0; color: #1e293b; font-size: 19px; }
    .content-card h2 mat-icon { color: #8b2e2e; }
    .cycle-hint { margin: 0 0 18px; color: #8a7a66; font-size: 13.5px; line-height: 1.5; }

    .loading, .empty { display: flex; flex-direction: column; align-items: center; gap: 12px; padding: 40px; color: #8a7a66; }
    .empty mat-icon { font-size: 44px; width: 44px; height: 44px; opacity: 0.5; }

    .cycle-table-wrap { overflow-x: auto; }
    .cycle-table { width: 100%; border-collapse: collapse; font-size: 13.5px; }
    .cycle-table th { text-align: left; padding: 10px 12px; background: #faf6f2; color: #6b5d4f; font-weight: 600; font-size: 12px; text-transform: uppercase; letter-spacing: 0.4px; border-bottom: 2px solid #efe6dd; white-space: nowrap; }
    .cycle-table td { padding: 12px; border-bottom: 1px solid #f3ece5; color: #3d3630; vertical-align: middle; }
    .cycle-table tr:hover td { background: #fdf9f5; }
    .right { text-align: right; }
    .order { font-weight: 600; color: #8b2e2e; white-space: nowrap; }
    .order .sub { font-weight: 400; font-size: 11.5px; color: #9a8c7e; }
    .amount { font-weight: 700; white-space: nowrap; }
    .commission { color: #8b2e2e; font-weight: 600; white-space: nowrap; }
    .vendor { color: #166534; font-weight: 600; white-space: nowrap; }

    .steps { display: inline-flex; align-items: center; gap: 4px; }
    .step { width: 30px; height: 30px; border-radius: 50%; display: inline-grid; place-items: center; background: #f0ebe5; color: #b8aa9b; position: relative; }
    .step:not(:last-child)::after { content: ''; width: 4px; }
    .step mat-icon { font-size: 16px; width: 16px; height: 16px; }
    .step.done { background: linear-gradient(135deg, #8b2e2e, #d9744f); color: #fff; }
    .etape-label { font-size: 11.5px; color: #8a7a66; margin-top: 4px; }

    .badge { display: inline-block; padding: 4px 11px; border-radius: 999px; font-size: 12px; font-weight: 600; white-space: nowrap; }
    .badge-done { background: #dcfce7; color: #166534; }
    .badge-soon { background: #dbeafe; color: #1e40af; }
    .badge-wait { background: #fef3c7; color: #92400e; }
  `]
})
export class AdminFinancesOverviewComponent implements OnInit {
  overview = { total_revenue: 0, total_commissions: 0, total_payouts: 0, total_orders: 0, net_revenue: 0 };
  cycle: CycleEntry[] = [];
  loadingCycle = false;
  period = '30d';

  constructor(
    private adminService: AdminService,
    private toastService: ToastService
  ) {}

  ngOnInit(): void {
    this.loadAll();
  }

  loadAll(): void {
    this.loadOverview();
    this.loadCycle();
  }

  loadOverview(): void {
    this.adminService.getFinancesOverview(this.period).subscribe({
      next: (res: any) => {
        const d = res?.data || {};
        this.overview = {
          total_revenue: parseFloat(d.total_revenue) || 0,
          total_commissions: parseFloat(d.total_commissions) || 0,
          total_payouts: parseFloat(d.total_payouts) || 0,
          total_orders: parseInt(d.total_orders) || 0,
          net_revenue: parseFloat(d.net_revenue) || 0
        };
      },
      error: (err: any) => {
        console.error('Erreur chargement finances:', err);
        this.toastService.error('Erreur lors du chargement des finances');
      }
    });
  }

  loadCycle(): void {
    this.loadingCycle = true;
    this.adminService.getFinancesCycle(50).subscribe({
      next: (res: any) => {
        this.cycle = res?.data?.cycle || [];
        this.loadingCycle = false;
      },
      error: (err: any) => {
        console.error('Erreur chargement cycle:', err);
        this.cycle = [];
        this.loadingCycle = false;
      }
    });
  }

  isDelivered(c: CycleEntry): boolean {
    return !!c.delivered_at || c.status === 'delivered';
  }

  getEtapeLabel(etape: string): string {
    const labels: Record<string, string> = {
      paye: 'Payée — argent chez la plateforme',
      preparation: 'En préparation chez le vendeur',
      expedie: 'Expédiée — en livraison',
      livre: 'Livrée — attente confirmation client',
      reception_confirmee: 'Réception confirmée par le client',
      verse_vendeur: 'Vendeur crédité (90 %) — commission encaissée (10 %)'
    };
    return labels[etape] || etape;
  }
}
