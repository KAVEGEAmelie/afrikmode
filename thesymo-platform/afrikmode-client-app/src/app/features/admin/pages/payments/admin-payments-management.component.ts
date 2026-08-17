// Admin Payments Management Component — données réelles de la plateforme
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ActivatedRoute } from '@angular/router';
import { AdminService } from '../../../../core/services/admin.service';
import { ToastService } from '../../../../core/services/toast.service';

interface Transaction {
  id: string;
  transaction_id: string;
  amount: number;
  currency: string;
  payment_method: string;
  status: string;
  created_at: string;
  order_number: string;
  first_name: string;
  last_name: string;
  email: string;
  vendor_name: string | null;
}

@Component({
  selector: 'app-admin-payments-management',
  standalone: true,
  imports: [CommonModule, FormsModule, MatCardModule, MatButtonModule, MatIconModule, MatProgressSpinnerModule, MatTooltipModule],
  template: `
    <div class="admin-page">
      <div class="page-header">
        <div>
          <h1 class="page-title">
            <mat-icon>payment</mat-icon>
            Gestion des Paiements
          </h1>
          <p class="page-subtitle">Toutes les transactions de la plateforme</p>
        </div>
        <button mat-raised-button color="primary" (click)="load()">
          <mat-icon>refresh</mat-icon>
          Actualiser
        </button>
      </div>

      <div class="stats-grid">
        <mat-card class="stat-card">
          <mat-icon class="stat-icon success">check_circle</mat-icon>
          <div class="stat-details">
            <div class="stat-value">{{ stats.completed }}</div>
            <div class="stat-label">Paiements complétés</div>
          </div>
        </mat-card>

        <mat-card class="stat-card">
          <mat-icon class="stat-icon warning">pending</mat-icon>
          <div class="stat-details">
            <div class="stat-value">{{ stats.pending }}</div>
            <div class="stat-label">En attente</div>
          </div>
        </mat-card>

        <mat-card class="stat-card">
          <mat-icon class="stat-icon error">error</mat-icon>
          <div class="stat-details">
            <div class="stat-value">{{ stats.failed }}</div>
            <div class="stat-label">Échecs</div>
          </div>
        </mat-card>

        <mat-card class="stat-card">
          <mat-icon class="stat-icon primary">account_balance</mat-icon>
          <div class="stat-details">
            <div class="stat-value">{{ stats.totalVolume | number:'1.0-0' }} FCFA</div>
            <div class="stat-label">Total encaissé</div>
          </div>
        </mat-card>
      </div>

      <mat-card class="content-card">
        <div class="table-toolbar">
          <div class="search-box">
            <mat-icon>search</mat-icon>
            <input type="text" placeholder="Rechercher (référence, commande, email...)"
                   [(ngModel)]="search" (input)="onSearchChange()">
          </div>
          <select [(ngModel)]="statusFilter" (change)="load()">
            <option value="">Tous les statuts</option>
            <option value="completed">Complété</option>
            <option value="pending">En attente</option>
            <option value="failed">Échoué</option>
            <option value="refunded">Remboursé</option>
          </select>
        </div>

        @if (loading) {
          <div class="loading"><mat-spinner diameter="42"></mat-spinner><p>Chargement des transactions…</p></div>
        } @else if (!transactions.length) {
          <div class="empty">
            <mat-icon>receipt_long</mat-icon>
            <p>Aucune transaction trouvée</p>
          </div>
        } @else {
          <div class="tx-table-wrap">
            <table class="tx-table">
              <thead>
                <tr>
                  <th>Référence</th>
                  <th>Commande</th>
                  <th>Client</th>
                  <th>Boutique</th>
                  <th>Méthode</th>
                  <th class="right">Montant</th>
                  <th>Statut</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                @for (tx of transactions; track tx.id) {
                  <tr>
                    <td class="ref" [matTooltip]="tx.transaction_id">{{ tx.transaction_id | slice:0:18 }}…</td>
                    <td class="order">{{ tx.order_number }}</td>
                    <td>
                      <div class="customer">{{ tx.first_name }} {{ tx.last_name }}</div>
                      <div class="email">{{ tx.email }}</div>
                    </td>
                    <td>{{ tx.vendor_name || '—' }}</td>
                    <td>
                      <span class="method">
                        <mat-icon>{{ getMethodIcon(tx.payment_method) }}</mat-icon>
                        {{ getMethodLabel(tx.payment_method) }}
                      </span>
                    </td>
                    <td class="right amount">{{ tx.amount | number:'1.0-0' }} FCFA</td>
                    <td><span class="badge" [ngClass]="'badge-' + tx.status">{{ getStatusLabel(tx.status) }}</span></td>
                    <td class="date">{{ tx.created_at | date:'dd/MM/yyyy HH:mm' }}</td>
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

    .stats-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); gap: 20px; margin-bottom: 24px; }
    .stat-card { padding: 22px; display: flex; align-items: center; gap: 16px; border-radius: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.08); }
    .stat-icon { font-size: 42px; width: 42px; height: 42px; }
    .stat-icon.success { color: #10b981; }
    .stat-icon.warning { color: #f59e0b; }
    .stat-icon.error { color: #ef4444; }
    .stat-icon.primary { color: #8b2e2e; }
    .stat-details .stat-value { font-size: 24px; font-weight: 700; color: #1e293b; }
    .stat-details .stat-label { font-size: 13px; color: #64748b; }

    .content-card { padding: 20px; border-radius: 12px; box-shadow: 0 2px 8px rgba(0,0,0,0.08); }

    .table-toolbar { display: flex; gap: 12px; margin-bottom: 16px; flex-wrap: wrap; }
    .search-box { flex: 1; min-width: 240px; display: flex; align-items: center; gap: 8px; background: #f4f1ee; border: 1px solid #e8e0d8; border-radius: 10px; padding: 8px 12px; }
    .search-box mat-icon { color: #9a8c7e; font-size: 20px; width: 20px; height: 20px; }
    .search-box input { border: none; background: transparent; outline: none; flex: 1; font-size: 14px; }
    .table-toolbar select { border: 1px solid #e8e0d8; border-radius: 10px; padding: 8px 12px; background: #fff; font-size: 14px; color: #4a4038; }

    .loading, .empty { display: flex; flex-direction: column; align-items: center; gap: 12px; padding: 48px; color: #8a7a66; }
    .empty mat-icon { font-size: 46px; width: 46px; height: 46px; opacity: 0.5; }

    .tx-table-wrap { overflow-x: auto; }
    .tx-table { width: 100%; border-collapse: collapse; font-size: 13.5px; }
    .tx-table th { text-align: left; padding: 10px 12px; background: #faf6f2; color: #6b5d4f; font-weight: 600; font-size: 12px; text-transform: uppercase; letter-spacing: 0.4px; border-bottom: 2px solid #efe6dd; white-space: nowrap; }
    .tx-table td { padding: 12px; border-bottom: 1px solid #f3ece5; color: #3d3630; vertical-align: middle; }
    .tx-table tr:hover td { background: #fdf9f5; }
    .right { text-align: right; }
    .ref { font-family: monospace; font-size: 12px; color: #8a7a66; }
    .order { font-weight: 600; color: #8b2e2e; white-space: nowrap; }
    .customer { font-weight: 500; }
    .email { font-size: 12px; color: #9a8c7e; }
    .method { display: inline-flex; align-items: center; gap: 5px; }
    .method mat-icon { font-size: 17px; width: 17px; height: 17px; color: #d9744f; }
    .amount { font-weight: 700; white-space: nowrap; }
    .date { white-space: nowrap; color: #8a7a66; }

    .badge { display: inline-block; padding: 4px 11px; border-radius: 999px; font-size: 12px; font-weight: 600; }
    .badge-completed { background: #dcfce7; color: #166534; }
    .badge-pending { background: #fef3c7; color: #92400e; }
    .badge-failed { background: #fee2e2; color: #991b1b; }
    .badge-refunded { background: #f3f4f6; color: #374151; }
  `]
})
export class AdminPaymentsManagementComponent implements OnInit {
  transactions: Transaction[] = [];
  loading = false;
  search = '';
  statusFilter = '';
  stats = { completed: 0, pending: 0, failed: 0, totalVolume: 0 };
  private searchTimer: any;

  constructor(
    private route: ActivatedRoute,
    private adminService: AdminService,
    private toastService: ToastService
  ) {}

  ngOnInit(): void {
    // Filtre pré-appliqué selon la route (ex: /admin/payments/pending)
    this.route.data.subscribe(data => {
      this.statusFilter = data['presetStatus'] || '';
      this.load();
    });
    this.loadStats();
  }

  load(): void {
    this.loading = true;
    this.adminService.getTransactions({
      page: 1,
      limit: 100,
      status: this.statusFilter || undefined,
      search: this.search || undefined
    }).subscribe({
      next: (res: any) => {
        this.transactions = (res?.data?.transactions || []).map((t: any) => ({
          ...t,
          amount: parseFloat(t.amount) || 0
        }));
        this.loading = false;
      },
      error: (err: any) => {
        console.error('Erreur chargement transactions:', err);
        this.toastService.error('Erreur lors du chargement des transactions');
        this.transactions = [];
        this.loading = false;
      }
    });
  }

  loadStats(): void {
    this.adminService.getTransactionStats().subscribe({
      next: (res: any) => {
        const d = res?.data || {};
        const byStatus: any = {};
        (d.status_breakdown || []).forEach((s: any) => { byStatus[s.status] = parseInt(s.count) || 0; });
        this.stats = {
          completed: byStatus['completed'] || 0,
          pending: byStatus['pending'] || 0,
          failed: byStatus['failed'] || 0,
          totalVolume: parseFloat(d.total_volume) || 0
        };
      },
      error: () => { /* silencieux : les cartes restent à 0 */ }
    });
  }

  onSearchChange(): void {
    clearTimeout(this.searchTimer);
    this.searchTimer = setTimeout(() => this.load(), 400);
  }

  getStatusLabel(status: string): string {
    const labels: Record<string, string> = {
      completed: 'Complété',
      pending: 'En attente',
      failed: 'Échoué',
      refunded: 'Remboursé'
    };
    return labels[status] || status;
  }

  getMethodLabel(method: string): string {
    const labels: Record<string, string> = {
      mobile_money: 'Mobile Money',
      card: 'Carte bancaire',
      cash_on_delivery: 'Paiement à la livraison',
      bank_transfer: 'Virement'
    };
    return labels[method] || method;
  }

  getMethodIcon(method: string): string {
    const icons: Record<string, string> = {
      mobile_money: 'smartphone',
      card: 'credit_card',
      cash_on_delivery: 'local_atm',
      bank_transfer: 'account_balance'
    };
    return icons[method] || 'payment';
  }
}
