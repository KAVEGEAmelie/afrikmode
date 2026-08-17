import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

export interface PayoutConfirmData {
  mode: 'approve' | 'manual';
  vendorName: string;
  vendorEmail?: string;
  amount: number;
  fee: number;
  netAmount: number;
  method: string;
  accountDetails: string;
  errorMessage?: string;
}

@Component({
  selector: 'app-payout-confirm-dialog',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule, MatIconModule],
  template: `
    <div class="payout-confirm">
      <div class="dialog-header" [class.warning]="data.mode === 'manual'">
        <div class="header-icon">
          <mat-icon>{{ data.mode === 'manual' ? 'sync_problem' : 'send' }}</mat-icon>
        </div>
        <div class="header-text">
          <h2>{{ data.mode === 'manual' ? 'Transfert automatique échoué' : 'Approuver le versement' }}</h2>
          <p>{{ data.mode === 'manual' ? 'Le transfert FedaPay n\\'a pas pu être effectué' : 'Vérifiez les informations avant de confirmer' }}</p>
        </div>
      </div>

      <mat-dialog-content>
        <div class="error-box" *ngIf="data.mode === 'manual' && data.errorMessage">
          <mat-icon>error_outline</mat-icon>
          <span>{{ data.errorMessage }}</span>
        </div>

        <div class="recap-box">
          <div class="recap-row">
            <span class="label">Vendeur</span>
            <span class="value">{{ data.vendorName }}</span>
          </div>
          <div class="recap-row">
            <span class="label">Méthode</span>
            <span class="value">{{ data.method }}</span>
          </div>
          <div class="recap-row" *ngIf="data.accountDetails">
            <span class="label">Compte</span>
            <span class="value mono">{{ data.accountDetails }}</span>
          </div>
          <div class="recap-row">
            <span class="label">Montant demandé</span>
            <span class="value">{{ data.amount | number:'1.0-0' }} FCFA</span>
          </div>
          <div class="recap-row">
            <span class="label">Frais de retrait</span>
            <span class="value">− {{ data.fee | number:'1.0-0' }} FCFA</span>
          </div>
          <div class="recap-row net">
            <span class="label">Net à verser</span>
            <span class="value">{{ data.netAmount | number:'1.0-0' }} FCFA</span>
          </div>
        </div>

        <div class="info-note" *ngIf="data.mode === 'approve'">
          <mat-icon>bolt</mat-icon>
          <span>Le transfert mobile money sera envoyé automatiquement via <strong>FedaPay</strong>.</span>
        </div>

        <div class="info-note manual" *ngIf="data.mode === 'manual'">
          <mat-icon>handshake</mat-icon>
          <span>En <strong>versement manuel</strong>, la demande sera marquée « Versée » et vous envoyez l'argent vous-même au vendeur.</span>
        </div>
      </mat-dialog-content>

      <mat-dialog-actions align="end">
        <button mat-stroked-button (click)="dialogRef.close(false)">Annuler</button>
        <button mat-flat-button color="primary" class="confirm-btn"
                [class.warn]="data.mode === 'manual'"
                (click)="dialogRef.close(true)">
          <mat-icon>{{ data.mode === 'manual' ? 'handshake' : 'send' }}</mat-icon>
          {{ data.mode === 'manual' ? 'Approuver en manuel' : 'Approuver et verser' }}
        </button>
      </mat-dialog-actions>
    </div>
  `,
  styles: [`
    .payout-confirm {
      width: 440px;
      max-width: 92vw;
      padding: 8px 4px 4px;
    }

    .dialog-header {
      display: flex;
      align-items: center;
      gap: 14px;
      padding: 16px;
      margin: 0 4px 16px;
      border-radius: 14px;
      background: linear-gradient(120deg, #8B2E2E 0%, #A63A2B 60%, #D9744F 100%);

      .header-icon {
        width: 46px;
        height: 46px;
        border-radius: 12px;
        display: flex;
        align-items: center;
        justify-content: center;
        background: rgba(255, 255, 255, 0.18);
        flex-shrink: 0;

        mat-icon { color: #fff; }
      }

      &.warning {
        background: linear-gradient(120deg, #92400e 0%, #d97706 60%, #f59e0b 100%);
      }

      .header-text {
        h2 {
          margin: 0;
          font-size: 17px;
          font-weight: 700;
          color: #fff;
          line-height: 1.3;
        }
        p {
          margin: 2px 0 0;
          font-size: 12.5px;
          color: rgba(255, 255, 255, 0.85);
        }
      }
    }

    mat-dialog-content {
      padding: 0 8px !important;
      margin: 0;
    }

    .error-box {
      display: flex;
      align-items: flex-start;
      gap: 10px;
      background: #fef2f2;
      border: 1px solid #fecaca;
      color: #b91c1c;
      border-radius: 10px;
      padding: 10px 12px;
      font-size: 13px;
      line-height: 1.45;
      margin-bottom: 12px;

      mat-icon {
        font-size: 18px;
        width: 18px;
        height: 18px;
        flex-shrink: 0;
        margin-top: 1px;
      }
    }

    .recap-box {
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      padding: 4px 14px;

      .recap-row {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 16px;
        padding: 9px 0;

        & + .recap-row {
          border-top: 1px solid #eef2f7;
        }

        .label {
          font-size: 13px;
          color: #64748b;
        }

        .value {
          font-size: 13.5px;
          font-weight: 600;
          color: #1e293b;
          text-align: right;

          &.mono { letter-spacing: 0.3px; }
        }

        &.net {
          .label { font-weight: 600; color: #1e293b; }
          .value {
            font-size: 16px;
            font-weight: 800;
            color: #059669;
          }
        }
      }
    }

    .info-note {
      display: flex;
      align-items: flex-start;
      gap: 10px;
      margin-top: 12px;
      background: #FBF1EC;
      border-radius: 10px;
      padding: 10px 12px;
      font-size: 12.5px;
      color: #8B2E2E;
      line-height: 1.45;

      mat-icon {
        font-size: 18px;
        width: 18px;
        height: 18px;
        flex-shrink: 0;
        margin-top: 1px;
      }

      &.manual {
        background: #fffbeb;
        color: #92400e;
      }
    }

    mat-dialog-actions {
      padding: 16px 8px 8px !important;
      margin: 0;
      gap: 8px;

      .confirm-btn {
        border-radius: 8px;

        mat-icon {
          font-size: 18px;
          width: 18px;
          height: 18px;
          margin-right: 4px;
        }
      }
    }
  `]
})
export class PayoutConfirmDialogComponent {
  constructor(
    public dialogRef: MatDialogRef<PayoutConfirmDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: PayoutConfirmData
  ) {}
}
