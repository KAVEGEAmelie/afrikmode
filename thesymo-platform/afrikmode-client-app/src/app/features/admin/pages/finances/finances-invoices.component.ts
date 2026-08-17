// Finances Invoices Component — données réelles
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AdminService } from '../../../../core/services/admin.service';

@Component({
  selector: 'app-finances-invoices',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule],
  template: `
    <div class="admin-page">
      <div class="page-header">
        <div>
          <h1 class="page-title">
            <mat-icon>receipt</mat-icon>
            Factures
          </h1>
          <p class="page-subtitle">Factures des commandes payées de la plateforme</p>
        </div>
        <button mat-raised-button color="primary" (click)="loadInvoices()">
          <mat-icon>refresh</mat-icon>
          Actualiser
        </button>
      </div>

      <div class="stats-grid">
        <mat-card class="stat-card">
          <mat-icon class="stat-icon purple">receipt</mat-icon>
          <div class="stat-details">
            <div class="stat-value">{{ totalCount }}</div>
            <div class="stat-label">Factures générées</div>
          </div>
        </mat-card>
        <mat-card class="stat-card">
          <mat-icon class="stat-icon green">paid</mat-icon>
          <div class="stat-details">
            <div class="stat-value">{{ totalAmount | number:'1.0-0' }} FCFA</div>
            <div class="stat-label">Montant total facturé</div>
          </div>
        </mat-card>
      </div>

      <mat-card class="content-card">
        <h2><mat-icon>list_alt</mat-icon> Liste des factures</h2>
        @if (loading) {
          <div class="loading"><mat-spinner diameter="42"></mat-spinner></div>
        } @else if (!invoices.length) {
          <div class="empty">
            <mat-icon>receipt_long</mat-icon>
            <p>Aucune facture pour l'instant</p>
            <small>Les factures sont générées à partir des commandes payées</small>
          </div>
        } @else {
          <table class="data-table">
            <thead>
              <tr>
                <th>N° Facture</th>
                <th>Commande</th>
                <th>Client</th>
                <th>Boutique</th>
                <th>Date</th>
                <th class="right">Montant</th>
                <th>Statut</th>
              </tr>
            </thead>
            <tbody>
              @for (inv of invoices; track inv.id) {
                <tr>
                  <td class="invoice-number">{{ inv.invoice_number }}</td>
                  <td>{{ inv.order_number }}</td>
                  <td>{{ inv.customer_email || '—' }}</td>
                  <td>{{ inv.store_name || '—' }}</td>
                  <td>{{ inv.created_at | date:'dd/MM/yyyy' }}</td>
                  <td class="right amount">{{ inv.total_amount | number:'1.0-0' }} FCFA</td>
                  <td><span class="status-chip" [class]="'st-' + inv.status">{{ statusLabel(inv.status) }}</span></td>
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
    .page-title mat-icon { font-size: 36px; width: 36px; height: 36px; color: #8b5cf6; }
    .page-subtitle { margin: 0; color: #64748b; font-size: 16px; }
    .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 16px; margin-bottom: 24px; }
    .stat-card { padding: 24px; display: flex; align-items: center; gap: 16px; border-radius: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
    .stat-icon { font-size: 44px; width: 44px; height: 44px; }
    .stat-icon.purple { color: #8b5cf6; }
    .stat-icon.green { color: #10b981; }
    .stat-details .stat-value { font-size: 24px; font-weight: 700; color: #1e293b; }
    .stat-details .stat-label { font-size: 13px; color: #64748b; }
    .content-card { padding: 24px; border-radius: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
    .content-card h2 { display: flex; align-items: center; gap: 8px; font-size: 18px; margin: 0 0 16px 0; color: #1e293b; }
    .content-card h2 mat-icon { color: #8b5cf6; }
    .loading, .empty { padding: 48px; text-align: center; color: #94a3b8; }
    .empty mat-icon { font-size: 56px; width: 56px; height: 56px; opacity: .5; margin-bottom: 12px; }
    .data-table { width: 100%; border-collapse: collapse; }
    .data-table th { text-align: left; padding: 10px 12px; font-size: 12px; text-transform: uppercase; color: #64748b; border-bottom: 2px solid #e2e8f0; }
    .data-table td { padding: 12px; border-bottom: 1px solid #f1f5f9; font-size: 14px; color: #334155; }
    .right { text-align: right; }
    .invoice-number { font-weight: 600; color: #1e293b; }
    .amount { font-weight: 600; color: #8b5cf6; }
    .status-chip { padding: 4px 12px; border-radius: 12px; font-size: 12px; background: #f1f5f9; color: #475569; }
    .status-chip.st-delivered { background: #d1fae5; color: #065f46; }
    .status-chip.st-shipped, .status-chip.st-in_transit, .status-chip.st-out_for_delivery { background: #dbeafe; color: #1e40af; }
    .status-chip.st-pending, .status-chip.st-confirmed, .status-chip.st-processing { background: #fef3c7; color: #92400e; }
  `]
})
export class FinancesInvoicesComponent implements OnInit {
  loading = true;
  invoices: any[] = [];
  totalCount = 0;
  totalAmount = 0;

  constructor(private adminService: AdminService) {}

  ngOnInit(): void {
    this.loadInvoices();
  }

  loadInvoices(): void {
    this.loading = true;
    this.adminService.getInvoices({ limit: 100 }).subscribe({
      next: (res: any) => {
        this.invoices = (res?.data || []).map((i: any) => ({
          ...i,
          total_amount: parseFloat(i.total_amount) || 0
        }));
        this.totalCount = res?.pagination?.total || this.invoices.length;
        this.totalAmount = this.invoices.reduce((sum, i) => sum + i.total_amount, 0);
        this.loading = false;
      },
      error: (err) => {
        console.error('Erreur chargement factures:', err);
        this.loading = false;
      }
    });
  }

  statusLabel(status: string): string {
    const labels: { [key: string]: string } = {
      'pending': 'En attente',
      'confirmed': 'Confirmée',
      'processing': 'En préparation',
      'shipped': 'Expédiée',
      'in_transit': 'En transit',
      'out_for_delivery': 'En livraison',
      'delivered': 'Livrée'
    };
    return labels[status] || status;
  }
}
