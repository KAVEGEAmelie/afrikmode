import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-shipping-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatSelectModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatIconModule
  ],
  template: `
    <div class="ship-dialog">
      <div class="ship-header">
        <button class="ship-close" (click)="onCancel()" aria-label="Fermer" type="button">
          <mat-icon>close</mat-icon>
        </button>
        <div class="ship-icon-chip">
          <mat-icon>local_shipping</mat-icon>
        </div>
        <div class="ship-header-text">
          <h2>Expédier la commande</h2>
          <span class="ship-order-number">{{ data.orderNumber }}</span>
        </div>
      </div>

      <mat-dialog-content class="ship-content">
        <div class="ship-info-note">
          <mat-icon>notifications_active</mat-icon>
          Le client sera notifié automatiquement avec le numéro de suivi.
        </div>

        <form [formGroup]="shippingForm" class="shipping-form">
          <div class="form-section-label">
            <mat-icon>qr_code_2</mat-icon>
            Suivi du colis
          </div>
          <mat-form-field appearance="outline" subscriptSizing="dynamic">
            <mat-label>Numéro de suivi</mat-label>
            <input matInput 
                   formControlName="trackingNumber" 
                   placeholder="Ex: DHL123456789">
            <mat-icon matPrefix>qr_code</mat-icon>
            <mat-hint>Généré automatiquement (modifiable)</mat-hint>
          </mat-form-field>

          <mat-form-field appearance="outline" subscriptSizing="dynamic">
            <mat-label>Transporteur</mat-label>
            <input matInput 
                   formControlName="carrier" 
                   placeholder="Ex: DHL, Livreur personnel, etc."
                   list="carriers">
            <datalist id="carriers">
              <option value="DHL">
              <option value="FedEx">
              <option value="UPS">
              <option value="Chronopost">
              <option value="La Poste">
              <option value="Colissimo">
              <option value="TNT">
              <option value="Transporteur local">
              <option value="Livreur personnel">
              <option value="Coursier Lomé">
              <option value="Express Togo">
            </datalist>
            <mat-icon matPrefix>airport_shuttle</mat-icon>
            <mat-hint>Tapez ou choisissez dans la liste</mat-hint>
          </mat-form-field>

          <div class="form-section-label">
            <mat-icon>event</mat-icon>
            Dates
          </div>

          <div class="form-row">
            <mat-form-field appearance="outline" subscriptSizing="dynamic">
              <mat-label>Date d'expédition</mat-label>
              <input matInput 
                     [matDatepicker]="picker"
                     formControlName="shippingDate">
              <mat-datepicker-toggle matIconSuffix [for]="picker"></mat-datepicker-toggle>
              <mat-datepicker #picker></mat-datepicker>
            </mat-form-field>

            <mat-form-field appearance="outline" subscriptSizing="dynamic">
              <mat-label>Livraison estimée</mat-label>
              <input matInput 
                     [matDatepicker]="deliveryPicker"
                     formControlName="estimatedDelivery">
              <mat-datepicker-toggle matIconSuffix [for]="deliveryPicker"></mat-datepicker-toggle>
              <mat-datepicker #deliveryPicker></mat-datepicker>
            </mat-form-field>
          </div>

          <div class="form-section-label">
            <mat-icon>tune</mat-icon>
            Options
          </div>

          <mat-form-field appearance="outline" subscriptSizing="dynamic">
            <mat-label>URL de suivi (optionnel)</mat-label>
            <input matInput 
                   formControlName="trackingUrl" 
                   placeholder="https://...">
            <mat-icon matPrefix>link</mat-icon>
          </mat-form-field>

          <mat-form-field appearance="outline" subscriptSizing="dynamic">
            <mat-label>Notes (optionnel)</mat-label>
            <textarea matInput 
                      formControlName="notes"
                      rows="2"
                      placeholder="Instructions spéciales, informations supplémentaires..."></textarea>
          </mat-form-field>
        </form>
      </mat-dialog-content>

      <mat-dialog-actions class="ship-actions" align="end">
        <button mat-button class="cancel-btn" (click)="onCancel()">
          Annuler
        </button>
        <button class="confirm-btn" (click)="onSubmit()" type="button">
          <mat-icon>local_shipping</mat-icon>
          Confirmer l'expédition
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

    .ship-dialog {
      display: flex;
      flex-direction: column;
      max-height: 88vh;
      width: 100%;
      overflow: hidden;
    }

    .ship-header {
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

    .ship-header::after {
      content: '';
      position: absolute;
      right: -60px;
      top: -80px;
      width: 220px;
      height: 220px;
      background: radial-gradient(circle, rgba(255, 215, 160, 0.25) 0%, rgba(255, 215, 160, 0) 70%);
      z-index: -1;
    }

    .ship-close {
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

    .ship-close:hover {
      background: rgba(255, 255, 255, 0.3);
      transform: rotate(90deg);
    }

    .ship-close mat-icon {
      font-size: 19px;
      width: 19px;
      height: 19px;
    }

    .ship-icon-chip {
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

    .ship-icon-chip mat-icon {
      font-size: 28px;
      width: 28px;
      height: 28px;
      color: #ffd7a0;
    }

    .ship-header-text h2 {
      margin: 0;
      font-size: 1.2rem;
      font-weight: 700;
      letter-spacing: 0.2px;
    }

    .ship-order-number {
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

    .ship-content {
      padding: 18px 24px !important;
      overflow-y: auto;
      flex: 1;
      background: linear-gradient(180deg, #fdfaf7 0%, #ffffff 30%);
    }

    .ship-info-note {
      display: flex;
      align-items: center;
      gap: 10px;
      background: linear-gradient(135deg, #fff4e8 0%, #fdeadd 100%);
      border: 1px solid #f2d5bd;
      border-radius: 12px;
      padding: 10px 14px;
      font-size: 0.83rem;
      color: #7a3428;
      margin-bottom: 18px;
    }

    .ship-info-note mat-icon {
      font-size: 1.15rem;
      width: 1.15rem;
      height: 1.15rem;
      color: #d9744f;
      flex-shrink: 0;
    }

    .shipping-form {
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

    .form-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;

      @media (max-width: 480px) {
        grid-template-columns: 1fr;
      }
    }

    mat-form-field {
      width: 100%;
    }

    :host ::ng-deep .mat-mdc-form-field-icon-prefix mat-icon {
      color: #b0a294;
    }

    .ship-actions {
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

    .confirm-btn:hover {
      transform: translateY(-2px);
      box-shadow: 0 12px 24px rgba(139, 46, 46, 0.4);
    }

    .confirm-btn mat-icon {
      font-size: 1.15rem;
      width: 1.15rem;
      height: 1.15rem;
    }
  `]
})
export class ShippingDialogComponent {
  shippingForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    public dialogRef: MatDialogRef<ShippingDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { orderNumber: string; orderId: string }
  ) {
    // Générer automatiquement un numéro de suivi pour le Togo
    const autoTracking = this.generateTogoTrackingNumber();
    
    this.shippingForm = this.fb.group({
      trackingNumber: [autoTracking],
      carrier: ['Transporteur local'],
      shippingDate: [new Date()],
      trackingUrl: [''],
      estimatedDelivery: [''],
      notes: ['']
    });
  }

  generateTogoTrackingNumber(): string {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    return `TG-${year}${month}${day}-${random}`;
  }

  onCancel(): void {
    this.dialogRef.close();
  }

  onSubmit(): void {
    // Valeurs par défaut si champs laissés vides (facilite la démo)
    const value = { ...this.shippingForm.value };
    if (!value.trackingNumber) value.trackingNumber = this.generateTogoTrackingNumber();
    if (!value.carrier) value.carrier = 'Transporteur local';
    if (!value.shippingDate) value.shippingDate = new Date();
    this.dialogRef.close(value);
  }
}
