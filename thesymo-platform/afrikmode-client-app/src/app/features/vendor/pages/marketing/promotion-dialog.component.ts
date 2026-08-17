import { Component, OnInit, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatChipsModule } from '@angular/material/chips';
import { MatTooltipModule } from '@angular/material/tooltip';

export interface PromotionData {
  id?: string;
  name: string;
  type: 'percentage' | 'fixed' | 'shipping' | 'bundle' | 'flash';
  value?: number;
  discount?: number; // Alias pour value (pour compatibilité)
  code?: string;
  description?: string;
  status: 'active' | 'scheduled' | 'expired' | 'paused';
  start_date: string;
  end_date: string;
  usage_limit?: number;
  min_purchase?: number;
  products?: string[];
  categories?: string[];
}

@Component({
  selector: 'app-promotion-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatCheckboxModule,
    MatChipsModule,
    MatTooltipModule
  ],
  template: `
    <div class="promo-dialog">
      <!-- En-tête -->
      <div class="dialog-header">
        <div class="header-icon">
          <mat-icon>{{ getDialogIcon() }}</mat-icon>
        </div>
        <div class="header-text">
          <h2>{{ data.promotion ? 'Modifier la promotion' : getDialogTitle() }}</h2>
          <span>{{ getTypeLabel() }}</span>
        </div>
        <button mat-icon-button class="close-btn" (click)="onCancel()">
          <mat-icon>close</mat-icon>
        </button>
      </div>

      <div class="dialog-body">
        <form [formGroup]="promotionForm" class="promotion-form">
          <mat-form-field appearance="outline">
            <mat-label>Nom de la promotion</mat-label>
            <input matInput formControlName="name" placeholder="Ex: Soldes de Janvier">
            <mat-icon matPrefix>label</mat-icon>
            @if (promotionForm.get('name')?.hasError('required') && promotionForm.get('name')?.touched) {
              <mat-error>Le nom est obligatoire</mat-error>
            }
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Code promo (optionnel)</mat-label>
            <input matInput formControlName="code" placeholder="Ex: SOLDE20">
            <mat-icon matPrefix>confirmation_number</mat-icon>
            <button mat-icon-button matSuffix (click)="generateCode()" type="button" matTooltip="Générer un code">
              <mat-icon>refresh</mat-icon>
            </button>
            <mat-hint>Le code que vos clients saisiront au moment de payer</mat-hint>
          </mat-form-field>

          @if (data.type !== 'shipping') {
            <mat-form-field appearance="outline">
              <mat-label>{{ data.type === 'fixed' ? 'Montant de réduction (FCFA)' : 'Pourcentage de réduction' }}</mat-label>
              <input matInput type="number" formControlName="value"
                     [placeholder]="data.type === 'fixed' ? 'Ex: 5000' : 'Ex: 20'"
                     min="1"
                     [attr.max]="data.type === 'fixed' ? null : 100">
              <mat-icon matPrefix>{{ data.type === 'fixed' ? 'money_off' : 'percent' }}</mat-icon>
              @if (promotionForm.get('value')?.hasError('required') && promotionForm.get('value')?.touched) {
                <mat-error>La valeur est obligatoire</mat-error>
              }
              @if (promotionForm.get('value')?.hasError('min') || promotionForm.get('value')?.hasError('max')) {
                <mat-error>
                  @if (data.type === 'fixed') {
                    Le montant doit être supérieur à 0
                  } @else {
                    Le pourcentage doit être entre 1% et 100%
                  }
                </mat-error>
              }
            </mat-form-field>
          }

          <div class="form-row">
            <mat-form-field appearance="outline">
              <mat-label>Date de début</mat-label>
              <input matInput [matDatepicker]="startPicker" formControlName="start_date">
              <mat-datepicker-toggle matSuffix [for]="startPicker"></mat-datepicker-toggle>
              <mat-datepicker #startPicker></mat-datepicker>
              <mat-icon matPrefix>calendar_today</mat-icon>
              @if (promotionForm.get('start_date')?.hasError('required') && promotionForm.get('start_date')?.touched) {
                <mat-error>La date de début est obligatoire</mat-error>
              }
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Date de fin</mat-label>
              <input matInput [matDatepicker]="endPicker" formControlName="end_date">
              <mat-datepicker-toggle matSuffix [for]="endPicker"></mat-datepicker-toggle>
              <mat-datepicker #endPicker></mat-datepicker>
              <mat-icon matPrefix>event</mat-icon>
              @if (promotionForm.get('end_date')?.hasError('required') && promotionForm.get('end_date')?.touched) {
                <mat-error>La date de fin est obligatoire</mat-error>
              }
            </mat-form-field>
          </div>

          <div class="form-row">
            <mat-form-field appearance="outline">
              <mat-label>Limite d'utilisation</mat-label>
              <input matInput type="number" formControlName="usage_limit" placeholder="Ex: 100" min="1">
              <mat-icon matPrefix>people</mat-icon>
              <mat-hint>Vide = illimité</mat-hint>
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Achat minimum (FCFA)</mat-label>
              <input matInput type="number" formControlName="min_purchase" placeholder="Ex: 10000" min="0">
              <mat-icon matPrefix>shopping_cart</mat-icon>
              <mat-hint>0 = pas de minimum</mat-hint>
            </mat-form-field>
          </div>

          @if (data.type === 'flash') {
            <div class="alert-info">
              <mat-icon>info</mat-icon>
              <span>La vente flash sera activée immédiatement après la création</span>
            </div>
          }

          <!-- Récapitulatif -->
          <div class="recap-box">
            <div class="recap-row">
              <span>Réduction</span>
              <strong class="positive">{{ getDiscountLabel() }}</strong>
            </div>
            @if (promotionForm.value.code) {
              <div class="recap-row">
                <span>Code promo</span>
                <strong class="code">{{ promotionForm.value.code | uppercase }}</strong>
              </div>
            }
            <div class="recap-row">
              <span>Période</span>
              <strong>{{ getPeriodLabel() }}</strong>
            </div>
            <div class="recap-row total">
              <span>Utilisations max</span>
              <strong>{{ promotionForm.value.usage_limit || 'Illimitées' }}</strong>
            </div>
          </div>
        </form>
      </div>

      <!-- Actions -->
      <div class="dialog-footer">
        <button mat-stroked-button (click)="onCancel()" type="button">Annuler</button>
        <button mat-raised-button class="confirm-btn" (click)="onSubmit()" [disabled]="!promotionForm.valid" type="button">
          <mat-icon>check</mat-icon>
          {{ data.promotion ? 'Enregistrer' : 'Créer la promotion' }}
        </button>
      </div>
    </div>
  `,
  styles: [`
    .promo-dialog {
      width: 100%;
      max-width: 600px;
      background: white;
      border-radius: 16px;
      overflow: hidden;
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
      flex-shrink: 0;
    }

    .dialog-header .header-icon mat-icon { color: #fff; }

    .dialog-header .header-text {
      flex: 1;
      min-width: 0;
    }

    .dialog-header h2 {
      margin: 0;
      font-size: 1.15rem;
      font-weight: 700;
      color: #fff;
    }

    .dialog-header .header-text span {
      font-size: 0.85rem;
      opacity: 0.85;
    }

    .dialog-header .close-btn {
      color: #fff;
      flex-shrink: 0;
    }

    .dialog-body {
      padding: 20px;
      max-height: 60vh;
      overflow-y: auto;
    }

    .promotion-form {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }

    .form-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
    }

    mat-form-field {
      width: 100%;
    }

    .alert-info {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 12px 16px;
      background: #E3F2FD;
      border-radius: 8px;
      color: #1976D2;
      border-left: 4px solid #1976D2;
      margin-bottom: 8px;
    }

    .alert-info mat-icon { color: #1976D2; }

    .recap-box {
      background: #f8f9fa;
      border: 1px solid #e9ecef;
      border-radius: 10px;
      padding: 14px 16px;
      margin-top: 4px;
    }

    .recap-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 4px 0;
      color: #555;
      font-size: 0.9rem;
    }

    .recap-row strong { color: #222; }

    .recap-row .positive { color: #2e7d32; }

    .recap-row .code {
      background: #8b2e2e;
      color: #fff;
      padding: 2px 12px;
      border-radius: 6px;
      letter-spacing: 1px;
      font-size: 0.85rem;
    }

    .recap-row.total {
      border-top: 1px dashed #d5d9dd;
      margin-top: 6px;
      padding-top: 10px;
    }

    .dialog-footer {
      display: flex;
      justify-content: flex-end;
      gap: 10px;
      padding: 14px 20px;
      border-top: 1px solid #eee;
    }

    .confirm-btn {
      background: #8b2e2e !important;
      color: #fff !important;
    }

    .confirm-btn:disabled {
      background: #d1d5db !important;
      color: #9ca3af !important;
    }

    @media (max-width: 600px) {
      .promo-dialog {
        max-width: 100%;
      }

      .form-row {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class PromotionDialogComponent implements OnInit {
  promotionForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    public dialogRef: MatDialogRef<PromotionDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: {
      promotion?: PromotionData;
      type: 'percentage' | 'fixed' | 'shipping' | 'bundle' | 'flash';
    }
  ) {
    // Construire les validateurs pour la valeur selon le type
    const valueValidators = [];
    if (this.data.type !== 'shipping') {
      valueValidators.push(Validators.required, Validators.min(1));
      if (this.data.type !== 'fixed') {
        valueValidators.push(Validators.max(100));
      }
    }

    this.promotionForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(3)]],
      code: [''],
      value: [null, valueValidators],
      start_date: ['', Validators.required],
      end_date: ['', Validators.required],
      usage_limit: [null, [Validators.min(1)]],
      min_purchase: [0, [Validators.min(0)]]
    });
  }

  ngOnInit() {
    if (this.data.promotion) {
      this.promotionForm.patchValue(this.data.promotion);
    }

    if (this.data.type === 'shipping') {
      this.promotionForm.patchValue({ value: 0 });
    }

    if (this.data.type === 'flash') {
      // Pour les ventes flash, commencer maintenant
      const now = new Date();
      const tomorrow = new Date(now);
      tomorrow.setDate(tomorrow.getDate() + 1);
      
      this.promotionForm.patchValue({
        start_date: now,
        end_date: tomorrow
      });
    }
  }

  getDialogTitle(): string {
    const titles: { [key: string]: string } = {
      'percentage': 'Créer un code de réduction',
      'fixed': 'Créer une réduction fixe',
      'shipping': 'Créer une livraison gratuite',
      'bundle': 'Créer un pack de produits',
      'flash': 'Créer une vente flash'
    };
    return titles[this.data.type] || 'Créer une promotion';
  }

  getDialogIcon(): string {
    const icons: { [key: string]: string } = {
      'percentage': 'percent',
      'fixed': 'money_off',
      'shipping': 'local_shipping',
      'bundle': 'inventory_2',
      'flash': 'flash_on'
    };
    return icons[this.data.type] || 'local_offer';
  }

  getTypeLabel(): string {
    const labels: { [key: string]: string } = {
      'percentage': 'Réduction en pourcentage',
      'fixed': 'Réduction en montant fixe',
      'shipping': 'Livraison gratuite',
      'bundle': 'Pack de produits',
      'flash': 'Vente flash'
    };
    return labels[this.data.type] || 'Promotion';
  }

  getDiscountLabel(): string {
    if (this.data.type === 'shipping') return 'Livraison offerte';
    const value = this.promotionForm.value.value;
    if (!value) return '—';
    if (this.data.type === 'fixed') return `-${Number(value).toLocaleString('fr-FR')} FCFA`;
    return `-${value}%`;
  }

  getPeriodLabel(): string {
    const fmt = (d: any) => d ? new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' }) : '?';
    const { start_date, end_date } = this.promotionForm.value;
    if (!start_date && !end_date) return '—';
    return `${fmt(start_date)} → ${fmt(end_date)}`;
  }

  generateCode(): void {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code = '';
    for (let i = 0; i < 8; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    this.promotionForm.patchValue({ code });
  }

  onSubmit(): void {
    if (this.promotionForm.valid) {
      const formValue = this.promotionForm.value;

      // Gérer les dates correctement
      let startDate = formValue.start_date;
      let endDate = formValue.end_date;

      // Convertir en ISO string seulement si ce sont des objets Date
      if (startDate instanceof Date) {
        startDate = startDate.toISOString();
      }
      if (endDate instanceof Date) {
        endDate = endDate.toISOString();
      }

      const promotion: PromotionData = {
        ...formValue,
        type: this.data.type,
        status: this.data.type === 'flash' ? 'active' : 'scheduled',
        start_date: startDate,
        end_date: endDate
      };

      if (this.data.promotion) {
        promotion.id = this.data.promotion.id;
      }      this.dialogRef.close(promotion);
    } else {
      // Marquer tous les champs comme touchés pour afficher les erreurs
      Object.keys(this.promotionForm.controls).forEach(key => {
        this.promotionForm.get(key)?.markAsTouched();
      });    }
  }

  onCancel(): void {
    this.dialogRef.close();
  }
}

