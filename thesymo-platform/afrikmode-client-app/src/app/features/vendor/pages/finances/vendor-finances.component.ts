import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatTabsModule } from '@angular/material/tabs';
import { MatTableModule } from '@angular/material/table';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { BaseChartDirective, provideCharts, withDefaultRegisterables } from 'ng2-charts';
import { ChartConfiguration, ChartData } from 'chart.js';
import { VendorService } from '../../../../core/services/vendor.service';
import { ToastService } from '../../../../core/services/toast.service';
import { PayoutRequestDialogComponent } from './payout-request-dialog.component';

interface Transaction {
  id: string;
  type: 'sale' | 'commission' | 'payout' | 'refund';
  reference: string;
  description: string;
  amount: number;
  status: 'pending' | 'completed' | 'failed' | 'cancelled';
  date: string;
}

interface PayoutRequest {
  id: string;
  amount: number;
  net_amount: number;
  method: string;
  account_details: string;
  status: 'pending' | 'processing' | 'approved' | 'completed' | 'rejected' | 'cancelled' | 'failed';
  requested_at: string;
  processed_at?: string;
  rejection_reason?: string;
}

@Component({
  selector: 'app-vendor-finances',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatTooltipModule,
    MatTabsModule,
    MatTableModule,
    MatDialogModule,
    BaseChartDirective
  ],
  providers: [provideCharts(withDefaultRegisterables())],
  template: `
    <div class="vendor-finances">
      <!-- Header avec gradient -->
      <div class="page-header">
        <div class="header-content">
          <h1>
            <mat-icon>account_balance_wallet</mat-icon>
            Gestion Financière
          </h1>
          <p>Suivez vos revenus, commissions et demandez vos paiements</p>
        </div>
        <div class="header-actions">
          <button mat-raised-button class="export-btn" (click)="exportTransactions()">
            <mat-icon>download</mat-icon>
            Exporter
          </button>
          <button mat-raised-button color="primary" (click)="requestPayout()">
            <mat-icon>request_quote</mat-icon>
            Demande de retrait
          </button>
        </div>
      </div>

      <!-- Statistiques financières -->
      <div class="stats-grid">
        <div class="stat-card balance">
          <div class="stat-icon">
            <mat-icon>account_balance</mat-icon>
          </div>
          <div class="stat-content">
            <p class="stat-label">Solde Disponible</p>
            <h3>{{ availableBalance | number:'1.0-0' }} FCFA</h3>
            <span class="stat-subtitle">Prêt à retirer maintenant</span>
          </div>
        </div>

        <div class="stat-card pending-balance">
          <div class="stat-icon">
            <mat-icon>hourglass_empty</mat-icon>
          </div>
          <div class="stat-content">
            <p class="stat-label">Solde en Attente</p>
            <h3>{{ pendingBalance | number:'1.0-0' }} FCFA</h3>
            <span class="stat-subtitle">Disponible après 7 jours</span>
          </div>
        </div>

        <div class="stat-card revenue">
          <div class="stat-icon">
            <mat-icon>trending_up</mat-icon>
          </div>
          <div class="stat-content">
            <p class="stat-label">Revenus du Mois</p>
            <h3>{{ monthlyRevenue | number:'1.0-0' }} FCFA</h3>
            <span class="stat-subtitle">Ventes du mois en cours</span>
          </div>
        </div>

        <div class="stat-card commission">
          <div class="stat-icon">
            <mat-icon>percent</mat-icon>
          </div>
          <div class="stat-content">
            <p class="stat-label">Commissions Payées</p>
            <h3>{{ totalCommissions | number:'1.0-0' }} FCFA</h3>
            <span class="stat-subtitle">{{ commissionRate }}% par vente</span>
          </div>
        </div>

        <div class="stat-card pending">
          <div class="stat-icon">
            <mat-icon>schedule</mat-icon>
          </div>
          <div class="stat-content">
            <p class="stat-label">Ventes en Traitement</p>
            <h3>{{ pendingAmount | number:'1.0-0' }} FCFA</h3>
            <span class="stat-subtitle">Commandes en cours</span>
          </div>
        </div>

        <div class="stat-card paid">
          <div class="stat-icon">
            <mat-icon>check_circle</mat-icon>
          </div>
          <div class="stat-content">
            <p class="stat-label">Retraits Totaux</p>
            <h3>{{ totalPayouts | number:'1.0-0' }} FCFA</h3>
            <span class="stat-subtitle">{{ payoutCount }} paiements</span>
          </div>
        </div>

        <div class="stat-card refunds">
          <div class="stat-icon">
            <mat-icon>money_off</mat-icon>
          </div>
          <div class="stat-content">
            <p class="stat-label">Remboursements</p>
            <h3>{{ totalRefunds | number:'1.0-0' }} FCFA</h3>
            <span class="stat-subtitle">{{ refundCount }} remboursements</span>
          </div>
        </div>
      </div>

      <!-- Graphique des revenus -->
      <div class="chart-section">
        <mat-card class="revenue-chart-card">
          <mat-card-header>
            <mat-card-title>
              <mat-icon>show_chart</mat-icon>
              Évolution des Revenus
            </mat-card-title>
            <mat-card-subtitle>6 derniers mois</mat-card-subtitle>
          </mat-card-header>
          <mat-card-content>
            <div class="chart-container">
              @if (revenueChartData) {
                <div class="chart-canvas-wrap">
                  <canvas baseChart type="bar" [data]="revenueChartData" [options]="revenueChartOptions"></canvas>
                </div>
              } @else {
                <div class="chart-placeholder">
                  <mat-icon>insights</mat-icon>
                  <p>Aucune donnée de revenus sur les 6 derniers mois</p>
                </div>
              }
            </div>
          </mat-card-content>
        </mat-card>

        <mat-card class="breakdown-card">
          <mat-card-header>
            <mat-card-title>
              <mat-icon>pie_chart</mat-icon>
              Répartition des Revenus
            </mat-card-title>
            <mat-card-subtitle>Ce mois</mat-card-subtitle>
          </mat-card-header>
          <mat-card-content>
            <div class="breakdown-list">
              <div class="breakdown-item">
                <div class="breakdown-info">
                  <div class="breakdown-icon products">
                    <mat-icon>shopping_bag</mat-icon>
                  </div>
                  <div>
                    <div class="breakdown-label">Ventes Produits (brut)</div>
                    <div class="breakdown-value">{{ totalRevenue | number:'1.0-0' }} FCFA</div>
                  </div>
                </div>
                <div class="breakdown-percentage">100%</div>
              </div>

              <div class="breakdown-item">
                <div class="breakdown-info">
                  <div class="breakdown-icon commissions">
                    <mat-icon>percent</mat-icon>
                  </div>
                  <div>
                    <div class="breakdown-label">Commission plateforme</div>
                    <div class="breakdown-value">-{{ totalCommissions | number:'1.0-0' }} FCFA</div>
                  </div>
                </div>
                <div class="breakdown-percentage">{{ commissionRate }}%</div>
              </div>

              <div class="breakdown-item">
                <div class="breakdown-info">
                  <div class="breakdown-icon shipping">
                    <mat-icon>account_balance_wallet</mat-icon>
                  </div>
                  <div>
                    <div class="breakdown-label">Revenu net vendeur</div>
                    <div class="breakdown-value">+{{ netRevenue | number:'1.0-0' }} FCFA</div>
                  </div>
                </div>
                <div class="breakdown-percentage">{{ 100 - commissionRate }}%</div>
              </div>
            </div>
          </mat-card-content>
        </mat-card>
      </div>

      <!-- Onglets des transactions -->
      <mat-card class="transactions-card">
        <mat-card-header>
          <mat-card-title>
            <mat-icon>receipt_long</mat-icon>
            Historique des Transactions
          </mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <mat-tab-group>
            <!-- Toutes les transactions -->
            <mat-tab label="Toutes">
              <div class="tab-content">
                <div class="filters-bar">
                  <input 
                    type="text" 
                    placeholder="Rechercher une transaction..." 
                    [(ngModel)]="searchTerm"
                    (input)="filterTransactions()">
                  
                  <select [(ngModel)]="typeFilter" (change)="filterTransactions()">
                    <option value="">Tous les types</option>
                    <option value="sale">Ventes</option>
                    <option value="commission">Commissions</option>
                    <option value="payout">Retraits</option>
                    <option value="refund">Remboursements</option>
                  </select>

                  <select [(ngModel)]="statusFilter" (change)="filterTransactions()">
                    <option value="">Tous les statuts</option>
                    <option value="completed">Terminé</option>
                    <option value="pending">En attente</option>
                    <option value="failed">Échoué</option>
                  </select>
                </div>

                <div class="transactions-list">
                  @for (transaction of filteredTransactions; track transaction.id) {
                    <div class="transaction-item">
                      <div class="transaction-icon" [class]="'type-' + transaction.type">
                        <mat-icon>{{ getTransactionIcon(transaction.type) }}</mat-icon>
                      </div>
                      
                      <div class="transaction-details">
                        <div class="transaction-desc">{{ transaction.description }}</div>
                        <div class="transaction-ref">{{ transaction.reference }}</div>
                        <div class="transaction-date">{{ formatDate(transaction.date) }}</div>
                      </div>

                      <div class="transaction-status">
                        <mat-chip [class]="'status-' + transaction.status">
                          {{ getStatusLabel(transaction.status) }}
                        </mat-chip>
                      </div>

                      <div class="transaction-amount" [class]="transaction.type === 'commission' || transaction.type === 'refund' ? 'negative' : 'positive'">
                        {{ transaction.type === 'commission' || transaction.type === 'refund' ? '-' : '+' }}{{ transaction.amount | number:'1.0-0' }} FCFA
                      </div>

                      <button mat-icon-button (click)="viewTransactionDetails(transaction)">
                        <mat-icon>chevron_right</mat-icon>
                      </button>
                    </div>
                  }
                </div>

                @if (filteredTransactions.length === 0) {
                  <div class="empty-state">
                    <mat-icon>receipt_long</mat-icon>
                    <p>Aucune transaction trouvée</p>
                  </div>
                }
              </div>
            </mat-tab>

            <!-- Demandes de paiement -->
            <mat-tab label="Mes Retraits">
              <div class="tab-content">
                <div class="payouts-list">
                  @for (payout of payoutRequests; track payout.id) {
                    <div class="payout-item">
                      <div class="payout-icon">
                        <mat-icon>request_quote</mat-icon>
                      </div>
                      
                      <div class="payout-details">
                        <div class="payout-amount">{{ payout.amount | number:'1.0-0' }} FCFA</div>
                        <div class="payout-net">Net {{ payout.status === 'completed' ? 'versé' : 'à recevoir' }} : {{ payout.net_amount | number:'1.0-0' }} FCFA</div>
                        <div class="payout-method">{{ payout.method }}</div>
                        <div class="payout-account">{{ payout.account_details }}</div>
                        <div class="payout-date">Demandé le {{ formatDate(payout.requested_at) }}</div>
                        @if (payout.status === 'completed' && payout.processed_at) {
                          <div class="payout-date processed">✓ Versé le {{ formatDate(payout.processed_at) }}</div>
                        }
                        @if (payout.status === 'rejected' && payout.rejection_reason) {
                          <div class="payout-reason">Motif du rejet : {{ payout.rejection_reason }}</div>
                        }
                      </div>

                      <mat-chip [class]="'payout-' + payout.status">
                        {{ getPayoutStatusLabel(payout.status) }}
                      </mat-chip>

                      @if (payout.status === 'pending') {
                        <button mat-raised-button class="cancel-btn" (click)="cancelPayoutRequest(payout)">
                          <mat-icon>cancel</mat-icon>
                          Annuler
                        </button>
                      }
                    </div>
                  }
                </div>

                @if (payoutRequests.length === 0) {
                  <div class="empty-state">
                    <mat-icon>account_balance_wallet</mat-icon>
                    <p>Aucune demande de retrait</p>
                    <button mat-raised-button color="primary" (click)="requestPayout()">
                      <mat-icon>add</mat-icon>
                      Demande de retrait
                    </button>
                  </div>
                }
              </div>
            </mat-tab>
          </mat-tab-group>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .vendor-finances {
      background: #f8fafc;
      min-height: 100vh;
    }

    .page-header {
      background: linear-gradient(135deg, #8B2E2E 0%, #6B1F1F 100%);
      color: white;
      padding: 2rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 1rem;
      flex-wrap: wrap;
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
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
      font-size: 1rem;
    }

    .header-actions {
      display: flex;
      gap: 1rem;
    }

    .export-btn {
      background: rgba(255, 255, 255, 0.2) !important;
      color: white !important;
      border: 1px solid rgba(255, 255, 255, 0.3);
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 1.5rem;
      padding: 2rem;
    }

    .stat-card {
      background: white;
      padding: 1.5rem;
      border-radius: 16px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
      display: flex;
      align-items: center;
      gap: 1rem;
      transition: all 0.3s ease;
      border-left: 4px solid transparent;
    }

    .stat-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 8px 20px rgba(0, 0, 0, 0.15);
    }

    .stat-card.balance { border-left-color: #8B2E2E; }
    .stat-card.revenue { border-left-color: #10b981; }
    .stat-card.commission { border-left-color: #f59e0b; }
    .stat-card.pending { border-left-color: #3b82f6; }
    .stat-card.paid { border-left-color: #8b5cf6; }
    .stat-card.refunds { border-left-color: #ef4444; }

    .stat-icon {
      width: 60px;
      height: 60px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.5rem;
    }

    .stat-card.balance .stat-icon { background: linear-gradient(135deg, #8B2E2E, #6B1F1F); color: white; }
    .stat-card.revenue .stat-icon { background: linear-gradient(135deg, #10b981, #059669); color: white; }
    .stat-card.commission .stat-icon { background: linear-gradient(135deg, #f59e0b, #d97706); color: white; }
    .stat-card.pending .stat-icon { background: linear-gradient(135deg, #3b82f6, #2563eb); color: white; }
    .stat-card.paid .stat-icon { background: linear-gradient(135deg, #8b5cf6, #7c3aed); color: white; }
    .stat-card.refunds .stat-icon { background: linear-gradient(135deg, #ef4444, #dc2626); color: white; }

    .stat-content {
      flex: 1;
    }

    .stat-label {
      margin: 0;
      color: #6b7280;
      font-size: 0.85rem;
      font-weight: 500;
    }

    .stat-content h3 {
      font-size: 1.75rem;
      margin: 0.25rem 0;
      color: #1f2937;
      font-weight: 700;
    }

    .stat-subtitle {
      font-size: 0.75rem;
      color: #9ca3af;
    }

    .stat-growth {
      display: inline-flex;
      align-items: center;
      gap: 0.25rem;
      font-size: 0.8rem;
      font-weight: 600;
      padding: 0.25rem 0.5rem;
      border-radius: 12px;
    }

    .stat-growth.positive {
      background: #d1fae5;
      color: #065f46;
    }

    .stat-growth.negative {
      background: #fee2e2;
      color: #991b1b;
    }

    .stat-growth mat-icon {
      font-size: 1rem;
      width: 1rem;
      height: 1rem;
    }

    .chart-section {
      padding: 0 2rem 2rem 2rem;
      display: grid;
      grid-template-columns: 2fr 1fr;
      gap: 1.5rem;
    }

    .revenue-chart-card,
    .breakdown-card {
      border-radius: 16px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    }

    .chart-container {
      height: 300px;
      display: block;
      position: relative;
    }

    .chart-canvas-wrap {
      position: relative;
      width: 100%;
      height: 300px;
    }

    .chart-canvas-wrap canvas {
      width: 100% !important;
      height: 100% !important;
    }

    .chart-placeholder {
      height: 100%;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
      color: #9ca3af;
    }

    .chart-placeholder mat-icon {
      font-size: 4rem;
      width: 4rem;
      height: 4rem;
      opacity: 0.5;
    }

    .breakdown-list {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .breakdown-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 1rem;
      background: #f9fafb;
      border-radius: 12px;
      transition: background 0.3s ease;
    }

    .breakdown-item:hover {
      background: #f3f4f6;
    }

    .breakdown-info {
      display: flex;
      align-items: center;
      gap: 1rem;
    }

    .breakdown-icon {
      width: 48px;
      height: 48px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
    }

    .breakdown-icon.products { background: linear-gradient(135deg, #8B2E2E, #D9744F); }
    .breakdown-icon.commissions { background: linear-gradient(135deg, #f59e0b, #d97706); }
    .breakdown-icon.shipping { background: linear-gradient(135deg, #3b82f6, #2563eb); }
    .breakdown-icon.refunds { background: linear-gradient(135deg, #ef4444, #dc2626); }

    .breakdown-label {
      font-size: 0.9rem;
      color: #6b7280;
    }

    .breakdown-value {
      font-size: 1.1rem;
      font-weight: 700;
      color: #1f2937;
    }

    .breakdown-percentage {
      font-size: 1.2rem;
      font-weight: 700;
      color: #8B2E2E;
    }

    .transactions-card {
      margin: 0 2rem 2rem 2rem;
      border-radius: 16px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    }

    .tab-content {
      padding: 1.5rem 0;
    }

    .filters-bar {
      display: flex;
      gap: 1rem;
      padding: 0 1rem 1.5rem 1rem;
      border-bottom: 1px solid #e5e7eb;
    }

    .filters-bar input {
      flex: 1;
      padding: 0.75rem 1rem;
      border: 2px solid #e5e7eb;
      border-radius: 12px;
      font-size: 0.9rem;
    }

    .filters-bar input:focus {
      outline: none;
      border-color: #8B2E2E;
    }

    .filters-bar select {
      padding: 0.75rem 1rem;
      border: 2px solid #e5e7eb;
      border-radius: 12px;
      background: white;
      font-size: 0.9rem;
      cursor: pointer;
    }

    .transactions-list,
    .payouts-list {
      display: flex;
      flex-direction: column;
    }

    .transaction-item,
    .payout-item {
      display: flex;
      align-items: center;
      gap: 1rem;
      padding: 1.25rem 1rem;
      border-bottom: 1px solid #f3f4f6;
      transition: background 0.3s ease;
    }

    .transaction-item:hover,
    .payout-item:hover {
      background: #f9fafb;
    }

    .transaction-icon,
    .payout-icon {
      width: 48px;
      height: 48px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
    }

    .transaction-icon.type-sale { background: linear-gradient(135deg, #10b981, #059669); }
    .transaction-icon.type-commission { background: linear-gradient(135deg, #f59e0b, #d97706); }
    .transaction-icon.type-payout { background: linear-gradient(135deg, #8b5cf6, #7c3aed); }
    .transaction-icon.type-refund { background: linear-gradient(135deg, #ef4444, #dc2626); }
    .payout-icon { background: linear-gradient(135deg, #8B2E2E, #D9744F); }

    .transaction-details,
    .payout-details {
      flex: 1;
    }

    .transaction-desc,
    .payout-amount {
      font-weight: 600;
      color: #1f2937;
    }

    .transaction-ref,
    .payout-method {
      font-size: 0.85rem;
      color: #6b7280;
      margin-top: 0.25rem;
    }

    .transaction-date,
    .payout-account,
    .payout-date {
      font-size: 0.75rem;
      color: #9ca3af;
      margin-top: 0.25rem;
    }

    .payout-net {
      font-size: 0.85rem;
      color: #059669;
      font-weight: 500;
      margin-top: 0.15rem;
    }

    .payout-date.processed {
      color: #059669;
      font-weight: 500;
    }

    .payout-reason {
      font-size: 0.8rem;
      color: #b91c1c;
      margin-top: 0.25rem;
      font-style: italic;
    }

    .transaction-status mat-chip,
    mat-chip {
      font-size: 0.8rem;
      padding: 0.4rem 0.8rem;
      border-radius: 16px;
    }

    mat-chip.status-completed,
    mat-chip.payout-completed {
      background: #d1fae5;
      color: #065f46;
    }

    mat-chip.status-pending,
    mat-chip.payout-pending {
      background: #fef3c7;
      color: #92400e;
    }

    mat-chip.status-failed,
    mat-chip.payout-rejected,
    mat-chip.payout-failed {
      background: #fee2e2;
      color: #991b1b;
    }

    mat-chip.payout-cancelled {
      background: #f1f5f9;
      color: #64748b;
    }

    mat-chip.payout-approved {
      background: #e0e7ff;
      color: #3730a3;
    }

    mat-chip.payout-processing {
      background: #dbeafe;
      color: #1e40af;
    }

    .transaction-amount {
      font-size: 1.1rem;
      font-weight: 700;
      min-width: 150px;
      text-align: right;
    }

    .transaction-amount.positive {
      color: #10b981;
    }

    .transaction-amount.negative {
      color: #ef4444;
    }

    .cancel-btn {
      background: #fee2e2 !important;
      color: #991b1b !important;
    }

    .empty-state {
      text-align: center;
      padding: 4rem 2rem;
      color: #9ca3af;
    }

    .empty-state mat-icon {
      font-size: 5rem;
      width: 5rem;
      height: 5rem;
      opacity: 0.5;
      margin-bottom: 1rem;
    }

    .empty-state p {
      margin: 0 0 1.5rem 0;
      font-size: 1.1rem;
    }

    @media (max-width: 1024px) {
      .chart-section {
        grid-template-columns: 1fr;
      }
    }

    @media (max-width: 768px) {
      .page-header {
        flex-direction: column;
      }

      .stats-grid {
        grid-template-columns: 1fr;
      }

      .filters-bar {
        flex-direction: column;
      }

      .transaction-item {
        flex-wrap: wrap;
      }

      .transaction-amount {
        min-width: auto;
        width: 100%;
        text-align: left;
      }
    }
  `]
})
export class VendorFinancesComponent implements OnInit {
  // Statistiques
  availableBalance = 0;
  pendingBalance = 0;
  monthlyRevenue = 0;
  totalCommissions = 0;
  totalRevenue = 0;
  netRevenue = 0;
  pendingAmount = 0;
  totalPayouts = 0;
  payoutCount = 0;
  totalRefunds = 0;
  refundCount = 0;
  commissionRate = 10;
  isLoading = false;

  // Filtres
  searchTerm = '';
  typeFilter = '';
  statusFilter = '';

  // Données
  transactions: Transaction[] = [];
  filteredTransactions: Transaction[] = [];
  payoutRequests: PayoutRequest[] = [];
  errorMessage: string | null = null;

  // Graphique évolution des revenus (6 mois)
  revenueChartData: ChartData<'bar'> | null = null;
  revenueChartOptions: ChartConfiguration<'bar'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { position: 'bottom' } },
    scales: { y: { beginAtZero: true, title: { display: true, text: 'FCFA' } } }
  };

  constructor(
    private vendorService: VendorService,
    private dialog: MatDialog,
    private toastService: ToastService
  ) {}

  ngOnInit(): void {
    this.loadFinances();
    this.loadTransactions();
    this.loadPayoutRequests();
  }

  loadFinances(): void {
    this.isLoading = true;
    
    // Charger d'abord le balance pour avoir pending_balance et available_balance
    this.vendorService.getBalance().subscribe({
      next: (res: any) => {
        const b = res?.data || res || {};
        this.availableBalance = parseFloat(b.available_balance ?? b.availableBalance ?? 0) || 0;
        this.pendingBalance = parseFloat(b.pending_balance ?? b.pendingBalance ?? 0) || 0;
        this.totalPayouts = parseFloat(b.total_withdrawn ?? 0) || 0;
        
        // Ensuite charger les autres finances
        this.vendorService.getFinances().subscribe({
          next: (res2: any) => {
            const d = res2?.data || res2 || {};
            // Revenus du mois courant calculés depuis la tendance (30 derniers jours)
            const now = new Date();
            const trend: any[] = d.revenue_trend || [];
            this.monthlyRevenue = trend
              .filter(t => {
                const dt = new Date(t.date);
                return dt.getMonth() === now.getMonth() && dt.getFullYear() === now.getFullYear();
              })
              .reduce((sum, t) => sum + (parseFloat(t.revenue) || 0), 0);
            this.totalCommissions = parseFloat(d.total_commission ?? 0) || 0;
            this.commissionRate = parseFloat(d.commission_rate ?? 10) || 10;
            this.totalRevenue = parseFloat(d.total_revenue ?? 0) || 0;
            this.netRevenue = parseFloat(d.net_revenue ?? 0) || 0;
            this.pendingAmount = this.pendingBalance;
            this.buildRevenueChart(d.monthly_revenue_trend || [], d.monthly_payouts || []);
            this.isLoading = false;
          },
          error: (error: any) => {            this.isLoading = false;
          }
        });
      },
      error: (error: any) => {        this.errorMessage = 'Erreur lors du chargement des données financières. Veuillez réessayer.';
        this.isLoading = false;
      }
    });
  }

  // Supprimé loadMockFinances() - utiliser uniquement l'API

  /**
   * Construit le graphique 6 mois : revenus bruts, commissions, retraits
   */
  private buildRevenueChart(monthlyRevenue: any[], monthlyPayouts: any[]): void {
    const months = Array.from(new Set([
      ...monthlyRevenue.map((m: any) => m.month),
      ...monthlyPayouts.map((m: any) => m.month)
    ])).sort() as string[];

    if (months.length === 0) {
      this.revenueChartData = null;
      return;
    }

    const names = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc'];
    const labels = months.map(m => {
      const [y, mo] = m.split('-');
      return `${names[parseInt(mo, 10) - 1]} ${y}`;
    });

    const revMap = new Map(monthlyRevenue.map((m: any) => [m.month, parseFloat(m.revenue || 0)]));
    const payMap = new Map(monthlyPayouts.map((m: any) => [m.month, parseFloat(m.total || 0)]));
    const rate = this.commissionRate / 100;

    this.revenueChartData = {
      labels,
      datasets: [
        {
          label: 'Revenus (brut)',
          data: months.map(m => Number(revMap.get(m) ?? 0)),
          backgroundColor: 'rgba(16, 185, 129, 0.75)',
          borderRadius: 6,
          maxBarThickness: 70
        },
        {
          label: 'Commissions',
          data: months.map(m => Math.round(Number(revMap.get(m) ?? 0) * rate)),
          backgroundColor: 'rgba(245, 158, 11, 0.75)',
          borderRadius: 6,
          maxBarThickness: 70
        },
        {
          label: 'Retraits',
          data: months.map(m => Number(payMap.get(m) ?? 0)),
          backgroundColor: 'rgba(139, 46, 46, 0.75)',
          borderRadius: 6,
          maxBarThickness: 70
        }
      ]
    };
  }

  loadTransactions(): void {
    this.vendorService.getTransactions().subscribe({
      next: (res: any) => {
        const d = res?.data || res || {};
        const list = d.transactions || d.history || [];
        this.transactions = list.map((t: any) => ({
          id: t.id,
          type: t.type === 'earning' ? 'sale' : (t.type || 'sale'),
          reference: t.reference || t.id || '',
          description: t.description || '',
          amount: parseFloat(t.amount) || 0,
          status: ['delivered', 'completed', 'paid'].includes(t.status) ? 'completed'
            : t.status === 'cancelled' ? 'cancelled'
            : t.status === 'failed' ? 'failed'
            : 'pending',
          date: t.date || t.created_at
        }));
        this.filteredTransactions = [...this.transactions];
        this.filterTransactions();
      },
      error: (error: any) => {        // Ne pas charger de données mockées en production
        this.transactions = [];
        this.filteredTransactions = [];
        this.errorMessage = 'Erreur lors du chargement des transactions. Veuillez réessayer.';
      }
    });
  }

  // Supprimé loadMockTransactions() - utiliser uniquement l'API

  loadPayoutRequests(): void {
    this.vendorService.getPayouts().subscribe({
      next: (res: any) => {
        const d = res?.data || res || {};
        const list = d.payouts || [];
        this.payoutRequests = list.map((p: any) => {
          const details = typeof p.payment_details === 'string'
            ? JSON.parse(p.payment_details || '{}')
            : (p.payment_details || {});
          return {
            id: p.id,
            amount: parseFloat(p.amount) || 0,
            net_amount: parseFloat(p.net_amount) || parseFloat(p.amount) || 0,
            method: this.formatPayoutMethod(p.payment_method, details),
            account_details: details.mobile_number || details.account_number || details.paypal_email || '',
            status: p.status,
            requested_at: p.requested_at || p.created_at,
            processed_at: p.processed_at || p.completed_at,
            rejection_reason: p.rejection_reason
          };
        });
        this.payoutCount = this.payoutRequests.filter(p => p.status === 'completed').length;
      },
      error: (error: any) => {        this.payoutRequests = [];
      }
    });
  }

  formatPayoutMethod(method: string, details: any): string {
    if (method === 'mobile_money') {
      const op = (details?.mobile_operator || '').toLowerCase().replace(/\s+/g, '_');
      const operators: { [key: string]: string } = {
        'tmoney': '📱 TMoney',
        'flooz': '📱 Flooz',
        'orange_money': '📱 Orange Money',
        'mtn_momo': '📱 MTN Money'
      };
      return operators[op] || `📱 ${details?.mobile_operator || 'Mobile Money'}`;
    }
    if (method === 'bank_account') return `🏦 ${details?.bank_name || 'Virement bancaire'}`;
    if (method === 'paypal') return 'PayPal';
    return method || '';
  }

  filterTransactions(): void {
    this.filteredTransactions = this.transactions.filter(transaction => {
      const matchesSearch = !this.searchTerm || 
        transaction.description.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
        transaction.reference.toLowerCase().includes(this.searchTerm.toLowerCase());
      
      const matchesType = !this.typeFilter || transaction.type === this.typeFilter;
      const matchesStatus = !this.statusFilter || transaction.status === this.statusFilter;
      
      return matchesSearch && matchesType && matchesStatus;
    });
  }

  getTransactionIcon(type: string): string {
    const icons: { [key: string]: string } = {
      'sale': 'shopping_bag',
      'commission': 'percent',
      'payout': 'account_balance_wallet',
      'refund': 'money_off'
    };
    return icons[type] || 'help';
  }

  getStatusLabel(status: string): string {
    const labels: { [key: string]: string } = {
      'pending': 'En attente',
      'completed': 'Terminé',
      'failed': 'Échoué',
      'cancelled': 'Annulé'
    };
    return labels[status] || status;
  }

  getPayoutStatusLabel(status: string): string {
    const labels: { [key: string]: string } = {
      'pending': 'En attente',
      'processing': 'En traitement',
      'approved': 'Approuvé',
      'completed': 'Versé ✓',
      'rejected': 'Rejeté',
      'cancelled': 'Annulé',
      'failed': 'Échoué'
    };
    return labels[status] || status;
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', { 
      day: 'numeric', 
      month: 'short', 
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  exportTransactions(): void {    alert('Fonctionnalité d\'export à venir !');
  }

  requestPayout(): void {
    if (this.availableBalance <= 0) {
      this.toastService.error('Solde disponible insuffisant pour effectuer un retrait.');
      return;
    }

    const dialogRef = this.dialog.open(PayoutRequestDialogComponent, {
      width: '560px',
      maxWidth: '95vw',
      data: { availableBalance: this.availableBalance }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (!result) return;
      if (result.error) {
        this.toastService.error('❌ ' + result.error);
        return;
      }
      if (result.success) {
        const net = result.payout?.net_amount ? parseFloat(result.payout.net_amount) : null;
        this.toastService.success(
          `✅ Demande de retrait envoyée !${net ? ` Vous recevrez ${net.toLocaleString('fr-FR')} FCFA` : ''} Traitement sous 24-48h.`
        );
        this.loadFinances();
        this.loadPayoutRequests();
      }
    });
  }

  viewTransactionDetails(transaction: Transaction): void {    alert(`Détails : ${transaction.description}\nMontant : ${transaction.amount} FCFA`);
  }

  cancelPayoutRequest(payout: PayoutRequest): void {
    if (confirm(`Annuler la demande de retrait de ${payout.amount} FCFA ?`)) {
      this.vendorService.cancelPayout(payout.id).subscribe({
        next: () => {
          this.toastService.success('Demande de retrait annulée. Le montant est de nouveau disponible.');
          this.loadFinances();
          this.loadPayoutRequests();
        },
        error: (error: any) => {
          this.toastService.error(error?.error?.error?.message || error?.error?.message || 'Erreur lors de l\'annulation de la demande');
        }
      });
    }
  }
}
