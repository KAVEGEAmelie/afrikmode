import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { VendorService } from '../../../../core/services/vendor.service';

interface PaymentMethod {
  id: string;
  method_type: string;
  account_name?: string;
  account_number?: string;
  bank_name?: string;
  mobile_number?: string;
  mobile_operator?: string;
}

interface DialogData {
  availableBalance: number;
}

@Component({
  selector: 'app-payout-request-dialog',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatInputModule,
    MatSelectModule,
    MatProgressSpinnerModule
  ],
  template: `
    <div class="payout-dialog">
      <div class="payout-header">
        <button class="payout-close" (click)="onCancel()" aria-label="Fermer" type="button">
          <mat-icon>close</mat-icon>
        </button>
        <div class="payout-icon-chip">
          <mat-icon>account_balance_wallet</mat-icon>
        </div>
        <div class="payout-header-text">
          <h2>Demande de retrait</h2>
          <span class="payout-subtitle">
            Solde disponible : {{ data.availableBalance | number:'1.0-0' }} FCFA
          </span>
        </div>
      </div>

      <mat-dialog-content class="payout-content">

        <form class="payout-form">
          <div class="form-section-label">
            <mat-icon>payments</mat-icon>
            Montant
          </div>

          <mat-form-field appearance="outline" subscriptSizing="dynamic" class="full-field">
            <mat-label>Montant à retirer (FCFA)</mat-label>
            <input matInput type="number" [(ngModel)]="amount" name="amount"
                   [max]="data.availableBalance" min="1" placeholder="Ex: 5000">
            <mat-icon matPrefix>payments</mat-icon>
            <button matSuffix type="button" class="max-btn" (click)="setMaxAmount()">
              Tout retirer
            </button>
            @if (amount > data.availableBalance) {
              <mat-hint class="error-hint">Montant supérieur au solde disponible</mat-hint>
            }
          </mat-form-field>

          @if (amount > 0 && amount <= data.availableBalance) {
            <div class="fee-summary">
              <div class="fee-row">
                <span>Montant demandé</span>
                <strong>{{ amount | number:'1.0-0' }} FCFA</strong>
              </div>
              <div class="fee-row fee">
                <span>Frais de traitement (2%, min 100 F, max 10%)</span>
                <strong>-{{ estimatedFee | number:'1.0-0' }} FCFA</strong>
              </div>
              <div class="fee-row net">
                <span>Vous recevrez</span>
                <strong>{{ amount - estimatedFee | number:'1.0-0' }} FCFA</strong>
              </div>
            </div>
          }

          <div class="form-section-label">
            <mat-icon>account_balance</mat-icon>
            Méthode de paiement
          </div>

          @if (loadingMethods) {
            <div class="loading-methods">
              <mat-spinner diameter="24"></mat-spinner>
              <span>Chargement de vos méthodes...</span>
            </div>
          } @else {
            <mat-form-field appearance="outline" subscriptSizing="dynamic" class="full-field">
              <mat-label>Recevoir sur</mat-label>
              <mat-select [(ngModel)]="selectedMethodId" name="selectedMethodId">
                @for (m of paymentMethods; track m.id) {
                  <mat-option [value]="m.id">{{ methodLabel(m) }}</mat-option>
                }
                <mat-option value="__new__">➕ Ajouter une nouvelle méthode</mat-option>
              </mat-select>
              <mat-icon matPrefix>account_balance</mat-icon>
            </mat-form-field>
          }

          @if (selectedMethodId === '__new__') {
            <div class="new-method-box">
              <mat-form-field appearance="outline" subscriptSizing="dynamic" class="full-field">
                <mat-label>Type</mat-label>
                <mat-select [(ngModel)]="newMethodType" name="newMethodType">
                  <mat-option value="mobile_money">📱 Mobile Money</mat-option>
                  <mat-option value="bank_account">🏦 Compte bancaire</mat-option>
                </mat-select>
              </mat-form-field>

              @if (newMethodType === 'mobile_money') {
                <div class="two-cols">
                  <mat-form-field appearance="outline" subscriptSizing="dynamic">
                    <mat-label>Opérateur</mat-label>
                    <mat-select [(ngModel)]="newMobileOperator" name="newMobileOperator">
                      <mat-option value="tmoney">TMoney (Togocom)</mat-option>
                      <mat-option value="flooz">Flooz (Moov)</mat-option>
                      <mat-option value="orange_money">Orange Money</mat-option>
                      <mat-option value="mtn_momo">MTN MoMo</mat-option>
                    </mat-select>
                  </mat-form-field>

                  <mat-form-field appearance="outline" subscriptSizing="dynamic">
                    <mat-label>Numéro de téléphone</mat-label>
                    <input matInput [(ngModel)]="newMobileNumber" name="newMobileNumber" placeholder="+228 90 00 00 00">
                    <mat-icon matPrefix>smartphone</mat-icon>
                  </mat-form-field>
                </div>
              } @else {
                <mat-form-field appearance="outline" subscriptSizing="dynamic" class="full-field">
                  <mat-label>Nom de la banque</mat-label>
                  <input matInput [(ngModel)]="newBankName" name="newBankName" placeholder="Ex: Ecobank, Orabank">
                  <mat-icon matPrefix>account_balance</mat-icon>
                </mat-form-field>
                <div class="two-cols">
                  <mat-form-field appearance="outline" subscriptSizing="dynamic">
                    <mat-label>Titulaire du compte</mat-label>
                    <input matInput [(ngModel)]="newAccountName" name="newAccountName" placeholder="Nom complet">
                  </mat-form-field>
                  <mat-form-field appearance="outline" subscriptSizing="dynamic">
                    <mat-label>Numéro de compte / IBAN</mat-label>
                    <input matInput [(ngModel)]="newAccountNumber" name="newAccountNumber" placeholder="TG00 0000...">
                  </mat-form-field>
                </div>
              }
            </div>
          }

          <div class="form-section-label">
            <mat-icon>sticky_note_2</mat-icon>
            Notes (optionnel)
          </div>

          <mat-form-field appearance="outline" subscriptSizing="dynamic" class="full-field">
            <mat-label>Message pour l'administrateur</mat-label>
            <textarea matInput rows="2" [(ngModel)]="notes" name="notes"
                      placeholder="Ex: Merci de traiter rapidement"></textarea>
          </mat-form-field>

          <div class="payout-info-note">
            <mat-icon>schedule</mat-icon>
            Votre demande sera examinée par l'équipe AfrikMode et traitée sous 24 à 48h ouvrées.
          </div>
        </form>
      </mat-dialog-content>

      <mat-dialog-actions class="payout-actions" align="end">
        <button mat-button class="cancel-btn" (click)="onCancel()" [disabled]="isSubmitting">
          Annuler
        </button>
        <button class="confirm-btn" (click)="onConfirm()" [disabled]="!canSubmit() || isSubmitting" type="button">
          @if (isSubmitting) {
            <mat-spinner diameter="18"></mat-spinner>
          } @else {
            <mat-icon>send</mat-icon>
          }
          {{ isSubmitting ? 'Envoi en cours...' : 'Envoyer la demande' }}
        </button>
      </mat-dialog-actions>
    </div>
  `,
  styles: [`
    :host ::ng-deep .mat-mdc-dialog-surface {
      border-radius: 20px !important;
      overflow: hidden !important;
      box-shadow: 0 24px 64px rgba(31, 22, 18, 0.35) !important;
    }

    .payout-dialog {
      display: flex;
      flex-direction: column;
      max-height: 88vh;
      width: 100%;
      overflow: hidden;
    }

    .payout-header {
      position: relative;
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 22px 24px;
      background: linear-gradient(130deg, #8b2e2e 0%, #6b1f1f 60%, #4e1919 100%);
      color: #fff;
      flex-shrink: 0;
      overflow: hidden;
      isolation: isolate;
    }

    .payout-header::after {
      content: '';
      position: absolute;
      right: -60px;
      top: -80px;
      width: 220px;
      height: 220px;
      background: radial-gradient(circle, rgba(255, 215, 160, 0.25) 0%, rgba(255, 215, 160, 0) 70%);
      z-index: -1;
    }

    .payout-close {
      position: absolute;
      top: 12px;
      right: 12px;
      width: 34px;
      height: 34px;
      border: none;
      border-radius: 50%;
      background: rgba(255, 255, 255, 0.15);
      color: #fff;
      display: grid;
      place-items: center;
      cursor: pointer;
      transition: background 0.2s ease, transform 0.2s ease;
    }

    .payout-close:hover {
      background: rgba(255, 255, 255, 0.3);
      transform: rotate(90deg);
    }

    .payout-close mat-icon {
      font-size: 19px;
      width: 19px;
      height: 19px;
    }

    .payout-icon-chip {
      width: 54px;
      height: 54px;
      border-radius: 16px;
      background: rgba(255, 255, 255, 0.14);
      border: 1px solid rgba(255, 215, 160, 0.45);
      display: grid;
      place-items: center;
      flex-shrink: 0;
      box-shadow: 0 6px 16px rgba(0, 0, 0, 0.25);
    }

    .payout-icon-chip mat-icon {
      font-size: 28px;
      width: 28px;
      height: 28px;
      color: #ffd7a0;
    }

    .payout-header-text h2 {
      margin: 0;
      font-size: 1.2rem;
      font-weight: 700;
      letter-spacing: 0.2px;
    }

    .payout-subtitle {
      display: inline-block;
      margin-top: 4px;
      font-size: 0.8rem;
      font-weight: 600;
      letter-spacing: 0.6px;
      background: rgba(255, 255, 255, 0.16);
      border: 1px solid rgba(255, 255, 255, 0.25);
      border-radius: 999px;
      padding: 2px 12px;
    }

    .payout-content {
      padding: 18px 24px !important;
      overflow-y: auto;
      flex: 1;
      background: linear-gradient(180deg, #fdfaf7 0%, #ffffff 30%);
    }

    .payout-form {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .form-section-label {
      display: flex;
      align-items: center;
      gap: 7px;
      font-size: 0.76rem;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.8px;
      color: #8b2e2e;
      margin: 4px 0 -6px;
    }

    .form-section-label mat-icon {
      font-size: 1rem;
      width: 1rem;
      height: 1rem;
      color: #d9a24f;
    }

    .full-field {
      width: 100%;
    }

    .two-cols {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
    }

    @media (max-width: 480px) {
      .two-cols {
        grid-template-columns: 1fr;
      }
    }

    mat-form-field {
      width: 100%;
    }

    :host ::ng-deep .mat-mdc-form-field-icon-prefix mat-icon {
      color: #b0a294;
    }

    .max-btn {
      border: none;
      background: rgba(139, 46, 46, 0.08);
      color: #8b2e2e;
      font-size: 0.75rem;
      font-weight: 700;
      border-radius: 999px;
      padding: 4px 12px;
      margin-right: 8px;
      cursor: pointer;
      font-family: inherit;
      transition: background 0.2s ease;
    }

    .max-btn:hover {
      background: rgba(139, 46, 46, 0.16);
    }

    .error-hint {
      color: #c62828 !important;
    }

    .fee-summary {
      background: #fdf6ec;
      border: 1px solid #f0dcbb;
      border-radius: 12px;
      padding: 12px 16px;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .fee-row {
      display: flex;
      justify-content: space-between;
      font-size: 0.85rem;
      color: #6d5c49;
    }

    .fee-row.fee strong {
      color: #b3541e;
    }

    .fee-row.net {
      border-top: 1px dashed #e0cba4;
      padding-top: 6px;
      font-weight: 700;
      color: #1b5e33;
    }

    .fee-row.net strong {
      color: #1b5e33;
      font-size: 1rem;
    }

    .loading-methods {
      display: flex;
      align-items: center;
      gap: 10px;
      color: #8a7a66;
      font-size: 0.85rem;
      padding: 8px 0;
    }

    .new-method-box {
      background: #faf5ef;
      border: 1px dashed #d9c4a5;
      border-radius: 12px;
      padding: 14px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .payout-info-note {
      display: flex;
      align-items: flex-start;
      gap: 10px;
      background: #eef4fb;
      border: 1px solid #c3d9f2;
      border-radius: 12px;
      padding: 10px 14px;
      font-size: 0.83rem;
      color: #1d4e89;
    }

    .payout-info-note mat-icon {
      font-size: 1.15rem;
      width: 1.15rem;
      height: 1.15rem;
      color: #1d4e89;
      flex-shrink: 0;
    }

    .payout-actions {
      flex-shrink: 0;
      display: flex;
      justify-content: flex-end;
      align-items: center;
      gap: 12px;
      padding: 14px 24px !important;
      border-top: 1px solid #eee3d9;
      background: #fdfaf7;
      margin: 0;
      min-height: auto;
    }

    .cancel-btn {
      color: #8a7a66;
      font-weight: 600;
    }

    .confirm-btn {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 0 22px;
      height: 44px;
      border: none;
      border-radius: 999px;
      background: linear-gradient(135deg, #8b2e2e 0%, #d9744f 100%);
      color: #fff;
      font-size: 0.92rem;
      font-weight: 700;
      font-family: inherit;
      letter-spacing: 0.3px;
      cursor: pointer;
      box-shadow: 0 8px 18px rgba(139, 46, 46, 0.3);
      transition: transform 0.2s ease, box-shadow 0.2s ease;
    }

    .confirm-btn:hover:not(:disabled) {
      transform: translateY(-2px);
      box-shadow: 0 12px 24px rgba(139, 46, 46, 0.4);
    }

    .confirm-btn:disabled {
      opacity: 0.5;
      cursor: not-allowed;
      box-shadow: none;
    }

    .confirm-btn mat-icon {
      font-size: 1.15rem;
      width: 1.15rem;
      height: 1.15rem;
    }
  `]
})
export class PayoutRequestDialogComponent implements OnInit {
  amount = 0;
  notes = '';
  paymentMethods: PaymentMethod[] = [];
  selectedMethodId: string = '';
  loadingMethods = true;
  isSubmitting = false;

  // Nouvelle méthode
  newMethodType: 'mobile_money' | 'bank_account' = 'mobile_money';
  newMobileOperator = 'tmoney';
  newMobileNumber = '';
  newBankName = '';
  newAccountName = '';
  newAccountNumber = '';

  constructor(
    public dialogRef: MatDialogRef<PayoutRequestDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData,
    private vendorService: VendorService
  ) {}

  ngOnInit(): void {
    this.vendorService.getPaymentMethods().subscribe({
      next: (res: any) => {
        const d = res?.data || res || {};
        this.paymentMethods = d.payment_methods || [];
        this.selectedMethodId = this.paymentMethods.length > 0 ? this.paymentMethods[0].id : '__new__';
        this.loadingMethods = false;
      },
      error: () => {
        this.paymentMethods = [];
        this.selectedMethodId = '__new__';
        this.loadingMethods = false;
      }
    });
  }

  get estimatedFee(): number {
    if (!this.amount || this.amount <= 0) return 0;
    return Math.min(Math.max(this.amount * 0.02, 100), this.amount * 0.10);
  }

  methodLabel(m: PaymentMethod): string {
    if (m.method_type === 'mobile_money') {
      const ops: any = { tmoney: 'TMoney', flooz: 'Flooz', orange_money: 'Orange Money', mtn_momo: 'MTN MoMo' };
      return `📱 ${ops[m.mobile_operator || ''] || 'Mobile Money'} — ${m.mobile_number}`;
    }
    if (m.method_type === 'bank_account') {
      return `🏦 ${m.bank_name || 'Banque'} — ${m.account_number}`;
    }
    return m.method_type;
  }

  setMaxAmount(): void {
    this.amount = Math.floor(this.data.availableBalance);
  }

  canSubmit(): boolean {
    if (!this.amount || this.amount <= 0 || this.amount > this.data.availableBalance) return false;
    if (!this.selectedMethodId) return false;
    if (this.selectedMethodId === '__new__') {
      if (this.newMethodType === 'mobile_money') {
        return !!this.newMobileNumber.trim() && !!this.newMobileOperator;
      }
      return !!this.newBankName.trim() && !!this.newAccountName.trim() && !!this.newAccountNumber.trim();
    }
    return true;
  }

  onCancel(): void {
    this.dialogRef.close();
  }

  onConfirm(): void {
    if (!this.canSubmit() || this.isSubmitting) return;
    this.isSubmitting = true;

    if (this.selectedMethodId === '__new__') {
      // Créer d'abord la méthode de paiement, puis la demande
      const payload: any = { method_type: this.newMethodType, is_default: this.paymentMethods.length === 0 };
      if (this.newMethodType === 'mobile_money') {
        payload.mobile_number = this.newMobileNumber.trim();
        payload.mobile_operator = this.newMobileOperator;
      } else {
        payload.bank_name = this.newBankName.trim();
        payload.account_name = this.newAccountName.trim();
        payload.account_number = this.newAccountNumber.trim();
      }
      this.vendorService.addPaymentMethod(payload).subscribe({
        next: (res: any) => {
          const method = res?.data?.payment_method || res?.payment_method;
          this.submitPayout(method.id);
        },
        error: (err: any) => {
          this.isSubmitting = false;
          this.dialogRef.close({ error: err?.error?.message || 'Erreur lors de l\'ajout de la méthode de paiement' });
        }
      });
    } else {
      this.submitPayout(this.selectedMethodId);
    }
  }

  private submitPayout(paymentMethodId: string): void {
    this.vendorService.requestPayout({
      amount: this.amount,
      payment_method_id: paymentMethodId,
      request_notes: this.notes.trim() || undefined
    }).subscribe({
      next: (res: any) => {
        this.isSubmitting = false;
        this.dialogRef.close({ success: true, payout: res?.data?.payout });
      },
      error: (err: any) => {
        this.isSubmitting = false;
        this.dialogRef.close({ error: err?.error?.message || 'Erreur lors de la demande de retrait' });
      }
    });
  }
}
