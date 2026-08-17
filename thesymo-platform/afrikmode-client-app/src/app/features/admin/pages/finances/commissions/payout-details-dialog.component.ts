import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

export interface PayoutDetailsData {
  vendorName: string;
  vendorEmail: string;
  amount: number;
  fee: number;
  netAmount: number;
  method: string;
  accountDetails: string;
  requestedAt: string;
}

@Component({
  selector: 'app-payout-details-dialog',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule, MatIconModule],
  template: `
    <div class="payout-details-dialog">
      <div class="dialog-header">
        <div class="icon-container">
          <mat-icon>receipt_long</mat-icon>
        </div>
        <h2 mat-dialog-title>Détails du versement</h2>
      </div>

      <mat-dialog-content>
        <div class="detail-row">
          <span class="label">Vendeur</span>
          <span class="value">{{ data.vendorName }}</span>
        </div>
        <div class="detail-row" *ngIf="data.vendorEmail">
          <span class="label">Email</span>
          <span class="value">{{ data.vendorEmail }}</span>
        </div>
        <div class="detail-row">
          <span class="label">Montant demandé</span>
          <span class="value">{{ data.amount | number:'1.0-0' }} FCFA</span>
        </div>
        <div class="detail-row">
          <span class="label">Frais</span>
          <span class="value">{{ data.fee | number:'1.0-0' }} FCFA</span>
        </div>
        <div class="detail-row highlight">
          <span class="label">Net à verser</span>
          <span class="value">{{ data.netAmount | number:'1.0-0' }} FCFA</span>
        </div>
        <div class="detail-row">
          <span class="label">Méthode</span>
          <span class="value">{{ data.method }}</span>
        </div>
        <div class="detail-row" *ngIf="data.accountDetails">
          <span class="label">Compte</span>
          <span class="value">{{ data.accountDetails }}</span>
        </div>
        <div class="detail-row" *ngIf="data.requestedAt">
          <span class="label">Date demande</span>
          <span class="value">{{ data.requestedAt | date:'dd/MM/yyyy HH:mm' }}</span>
        </div>
      </mat-dialog-content>

      <mat-dialog-actions align="end">
        <button mat-raised-button color="primary" (click)="close()">
          <mat-icon>close</mat-icon>
          Fermer
        </button>
      </mat-dialog-actions>
    </div>
  `,
  styles: [`
    .payout-details-dialog {
      min-width: 380px;
    }

    .dialog-header {
      display: flex;
      align-items: center;
      gap: 16px;
      margin-bottom: 16px;
      padding: 16px;
      border-radius: 14px;
      background: linear-gradient(120deg, #8B2E2E 0%, #A63A2B 60%, #D9744F 100%);

      h2 {
        margin: 0;
        font-size: 20px;
        font-weight: 600;
        color: #fff;
      }
    }

    .icon-container {
      width: 48px;
      height: 48px;
      border-radius: 12px;
      background: rgba(255, 255, 255, 0.18);
      display: flex;
      align-items: center;
      justify-content: center;

      mat-icon {
        color: white;
      }
    }

    .detail-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 16px;
      padding: 10px 0;
      border-bottom: 1px dashed #eee;

      .label {
        color: #777;
        font-size: 14px;
      }

      .value {
        font-weight: 500;
        color: #333;
        text-align: right;
      }

      &.highlight .value {
        color: #2e7d32;
        font-weight: 700;
        font-size: 16px;
      }
    }

    mat-dialog-actions {
      padding-top: 16px;
      margin: 0;
    }
  `]
})
export class PayoutDetailsDialogComponent {
  constructor(
    private dialogRef: MatDialogRef<PayoutDetailsDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: PayoutDetailsData
  ) {}

  close(): void {
    this.dialogRef.close();
  }
}
