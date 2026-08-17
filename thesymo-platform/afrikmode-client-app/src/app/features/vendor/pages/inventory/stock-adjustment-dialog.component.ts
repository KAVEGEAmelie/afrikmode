import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';

export interface StockAdjustmentData {
  item: any;
}

export interface StockAdjustmentResult {
  quantity: number;
  reason: string;
  reference: string;
}

@Component({
  selector: 'app-stock-adjustment-dialog',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule
  ],
  template: `
    <div class="stock-dialog">
      <!-- En-tête -->
      <div class="dialog-header">
        <div class="header-icon">
          <mat-icon>inventory_2</mat-icon>
        </div>
        <div class="header-text">
          <h2>Ajustement de stock</h2>
          <span>{{ data.item.productName }}</span>
        </div>
        <button mat-icon-button class="close-btn" (click)="onCancel()">
          <mat-icon>close</mat-icon>
        </button>
      </div>

      <div class="dialog-body">
        <!-- Produit -->
        <div class="product-row">
          <img [src]="data.item.productImage" [alt]="data.item.productName">
          <div class="product-meta">
            <span class="sku">SKU : {{ data.item.sku }}</span>
            <span class="stock-chip">Stock actuel : {{ data.item.currentStock }} unités</span>
          </div>
        </div>

        <!-- Type d'opération -->
        <div class="mode-toggle">
          <button type="button" class="mode-btn add" [class.selected]="mode === 'add'" (click)="setMode('add')">
            <mat-icon>add_circle</mat-icon>
            Ajouter
          </button>
          <button type="button" class="mode-btn remove" [class.selected]="mode === 'remove'" (click)="setMode('remove')">
            <mat-icon>remove_circle</mat-icon>
            Retirer
          </button>
        </div>

        <!-- Quantité -->
        <div class="quantity-row">
          <button type="button" class="qty-btn" (click)="decrement()" [disabled]="quantity <= 1">
            <mat-icon>remove</mat-icon>
          </button>
          <input class="qty-input" type="number" min="1" [(ngModel)]="quantity">
          <button type="button" class="qty-btn" (click)="increment()">
            <mat-icon>add</mat-icon>
          </button>
        </div>

        <!-- Raison -->
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Raison de l'ajustement</mat-label>
          <mat-select [(ngModel)]="reason">
            <mat-option value="restock">Réapprovisionnement</mat-option>
            <mat-option value="inventory_correction">Correction d'inventaire</mat-option>
            <mat-option value="damaged_goods">Marchandises endommagées</mat-option>
            <mat-option value="return">Retour client</mat-option>
            <mat-option value="other">Autre</mat-option>
          </mat-select>
        </mat-form-field>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Référence (optionnel)</mat-label>
          <input matInput [(ngModel)]="reference" placeholder="Ex : Facture fournisseur n°123">
        </mat-form-field>

        <!-- Récapitulatif -->
        <div class="recap-box">
          <div class="recap-row">
            <span>Stock actuel</span>
            <strong>{{ data.item.currentStock }}</strong>
          </div>
          <div class="recap-row">
            <span>Ajustement</span>
            <strong [class.positive]="mode === 'add'" [class.negative]="mode === 'remove'">
              {{ mode === 'add' ? '+' : '−' }}{{ quantity || 0 }}
            </strong>
          </div>
          <div class="recap-row total">
            <span>Nouveau stock</span>
            <strong [class.negative]="getNewStock() < 0">{{ getNewStock() }}</strong>
          </div>
          <div class="error-note" *ngIf="getNewStock() < 0">
            <mat-icon>warning</mat-icon>
            Le stock ne peut pas être négatif
          </div>
        </div>
      </div>

      <!-- Actions -->
      <div class="dialog-footer">
        <button mat-stroked-button (click)="onCancel()">Annuler</button>
        <button mat-raised-button class="confirm-btn" (click)="onSave()" [disabled]="!isValid()">
          <mat-icon>check</mat-icon>
          Confirmer l'ajustement
        </button>
      </div>
    </div>
  `,
  styles: [`
    .stock-dialog {
      width: 100%;
      max-width: 480px;
    }

    .dialog-header {
      display: flex;
      align-items: center;
      gap: 14px;
      padding: 18px 20px;
      background: linear-gradient(135deg, #8b2e2e, #6b1f1f);
      color: #fff;
    }

    .dialog-header .header-icon {
      width: 42px;
      height: 42px;
      border-radius: 10px;
      background: rgba(255, 255, 255, 0.15);
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .dialog-header .header-icon mat-icon { color: #fff; }

    .dialog-header .header-text {
      flex: 1;
      min-width: 0;
    }

    .dialog-header .header-text h2 {
      margin: 0;
      font-size: 1.1rem;
      font-weight: 700;
      color: #fff;
    }

    .dialog-header .header-text span {
      font-size: 0.82rem;
      opacity: 0.85;
      display: block;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .dialog-header .close-btn { color: rgba(255, 255, 255, 0.85); }

    .dialog-body {
      padding: 20px;
      display: flex;
      flex-direction: column;
      gap: 14px;
    }

    .product-row {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
    }

    .product-row img {
      width: 52px;
      height: 52px;
      border-radius: 10px;
      object-fit: cover;
      background: #e2e8f0;
    }

    .product-row .product-meta {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }

    .product-row .sku { color: #64748b; font-size: 0.82rem; }

    .product-row .stock-chip {
      font-size: 0.85rem;
      font-weight: 600;
      color: #1e293b;
    }

    .mode-toggle {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;
    }

    .mode-btn {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      padding: 12px;
      border-radius: 10px;
      border: 2px solid #e2e8f0;
      background: #fff;
      color: #475569;
      font-weight: 600;
      font-size: 0.92rem;
      cursor: pointer;
      transition: all 0.15s;
    }

    .mode-btn mat-icon { font-size: 20px; width: 20px; height: 20px; }

    .mode-btn.add.selected {
      border-color: #16a34a;
      background: #f0fdf4;
      color: #15803d;
    }

    .mode-btn.remove.selected {
      border-color: #dc2626;
      background: #fef2f2;
      color: #b91c1c;
    }

    .quantity-row {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 12px;
    }

    .qty-btn {
      width: 44px;
      height: 44px;
      border-radius: 10px;
      border: 1px solid #cbd5e1;
      background: #fff;
      color: #475569;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .qty-btn:hover:not(:disabled) { background: #f1f5f9; }
    .qty-btn:disabled { opacity: 0.4; cursor: not-allowed; }

    .qty-input {
      width: 90px;
      height: 44px;
      text-align: center;
      font-size: 1.2rem;
      font-weight: 700;
      color: #1e293b;
      border: 1px solid #cbd5e1;
      border-radius: 10px;
      outline: none;
    }

    .qty-input:focus { border-color: #8b2e2e; }

    .full-width { width: 100%; }

    .recap-box {
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      padding: 14px 16px;
    }

    .recap-row {
      display: flex;
      justify-content: space-between;
      padding: 6px 0;
      font-size: 0.92rem;
      color: #475569;
    }

    .recap-row strong { color: #1e293b; }

    .recap-row.total {
      border-top: 1px dashed #cbd5e1;
      margin-top: 6px;
      padding-top: 10px;
      font-size: 1rem;
    }

    .recap-row.total strong { font-size: 1.15rem; color: #15803d; }
    .recap-row.total strong.negative { color: #b91c1c; }

    .positive { color: #15803d !important; }
    .negative { color: #b91c1c !important; }

    .error-note {
      display: flex;
      align-items: center;
      gap: 6px;
      margin-top: 8px;
      color: #b91c1c;
      font-size: 0.82rem;
      font-weight: 600;
    }

    .error-note mat-icon { font-size: 18px; width: 18px; height: 18px; }

    .dialog-footer {
      display: flex;
      justify-content: flex-end;
      gap: 10px;
      padding: 14px 20px;
      border-top: 1px solid #e2e8f0;
      background: #fafafa;
    }

    .confirm-btn {
      background: #8b2e2e;
      color: #fff;
    }

    .confirm-btn:disabled { background: #e2e8f0; color: #94a3b8; }
  `]
})
export class StockAdjustmentDialogComponent {
  mode: 'add' | 'remove' = 'add';
  quantity = 1;
  reason = 'restock';
  reference = '';

  constructor(
    public dialogRef: MatDialogRef<StockAdjustmentDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: StockAdjustmentData
  ) {}

  setMode(mode: 'add' | 'remove'): void {
    this.mode = mode;
  }

  increment(): void {
    this.quantity = (this.quantity || 0) + 1;
  }

  decrement(): void {
    if (this.quantity > 1) this.quantity--;
  }

  getSignedQuantity(): number {
    const qty = Math.abs(this.quantity || 0);
    return this.mode === 'add' ? qty : -qty;
  }

  getNewStock(): number {
    return this.data.item.currentStock + this.getSignedQuantity();
  }

  isValid(): boolean {
    return (this.quantity || 0) > 0 && this.getNewStock() >= 0 && !!this.reason;
  }

  onSave(): void {
    if (!this.isValid()) return;
    const result: StockAdjustmentResult = {
      quantity: this.getSignedQuantity(),
      reason: this.reason,
      reference: this.reference
    };
    this.dialogRef.close(result);
  }

  onCancel(): void {
    this.dialogRef.close();
  }
}