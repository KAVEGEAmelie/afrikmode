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
    <h2 mat-dialog-title>
      <mat-icon>local_shipping</mat-icon>
      Expédier la commande {{ data.orderNumber }}
    </h2>

    <mat-dialog-content>
      <form [formGroup]="shippingForm" class="shipping-form">
        <mat-form-field appearance="outline">
          <mat-label>Numéro de suivi *</mat-label>
          <input matInput 
                 formControlName="trackingNumber" 
                 placeholder="Ex: DHL123456789"
                 required>
          <mat-icon matPrefix>qr_code</mat-icon>
          <mat-hint>Généré automatiquement (modifiable)</mat-hint>
          <mat-error *ngIf="shippingForm.get('trackingNumber')?.hasError('required')">
            Le numéro de suivi est obligatoire
          </mat-error>
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Transporteur *</mat-label>
          <input matInput 
                 formControlName="carrier" 
                 placeholder="Ex: DHL, Livreur personnel, etc."
                 list="carriers"
                 required>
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
          <mat-error *ngIf="shippingForm.get('carrier')?.hasError('required')">
            Le transporteur est obligatoire
          </mat-error>
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Date d'expédition *</mat-label>
          <input matInput 
                 [matDatepicker]="picker"
                 formControlName="shippingDate"
                 required>
          <mat-datepicker-toggle matIconSuffix [for]="picker"></mat-datepicker-toggle>
          <mat-datepicker #picker></mat-datepicker>
          <mat-error *ngIf="shippingForm.get('shippingDate')?.hasError('required')">
            La date d'expédition est obligatoire
          </mat-error>
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>URL de suivi (optionnel)</mat-label>
          <input matInput 
                 formControlName="trackingUrl" 
                 placeholder="https://...">
          <mat-icon matPrefix>link</mat-icon>
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Date de livraison estimée</mat-label>
          <input matInput 
                 [matDatepicker]="deliveryPicker"
                 formControlName="estimatedDelivery">
          <mat-datepicker-toggle matIconSuffix [for]="deliveryPicker"></mat-datepicker-toggle>
          <mat-datepicker #deliveryPicker></mat-datepicker>
        </mat-form-field>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Notes (optionnel)</mat-label>
          <textarea matInput 
                    formControlName="notes"
                    rows="3"
                    placeholder="Instructions spéciales, informations supplémentaires..."></textarea>
          <mat-icon matPrefix>notes</mat-icon>
        </mat-form-field>
      </form>
    </mat-dialog-content>

    <mat-dialog-actions align="end">
      <button mat-button (click)="onCancel()">
        <mat-icon>close</mat-icon>
        Annuler
      </button>
      <button mat-raised-button 
              color="primary" 
              [disabled]="!shippingForm.valid"
              (click)="onSubmit()">
        <mat-icon>local_shipping</mat-icon>
        Confirmer l'expédition
      </button>
    </mat-dialog-actions>
  `,
  styles: [`
    h2 {
      display: flex;
      align-items: center;
      gap: 10px;
      color: #1976d2;
      margin: 0 0 20px 0;
    }

    mat-dialog-content {
      min-width: 450px;
      padding: 20px;
      overflow: visible !important;
    }

    ::ng-deep .mat-datepicker-popup {
      z-index: 9999 !important;
    }

    ::ng-deep .cdk-overlay-container {
      z-index: 9999 !important;
    }

    .shipping-form {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    mat-form-field {
      width: 100%;
    }

    .full-width {
      width: 100%;
    }

    mat-dialog-actions {
      padding: 16px;
      gap: 12px;
    }

    button mat-icon {
      margin-right: 8px;
    }

    mat-error {
      font-size: 12px;
      margin-top: 4px;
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
      trackingNumber: [autoTracking, Validators.required],
      carrier: ['', Validators.required],
      shippingDate: [new Date(), Validators.required],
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
    if (this.shippingForm.valid) {
      this.dialogRef.close(this.shippingForm.value);
    }
  }
}
