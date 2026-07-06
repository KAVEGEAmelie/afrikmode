import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';

export interface AddTrackingData {
  orderId: string;
  orderNumber: string;
  currentStatus: string;
}

// Liste des transporteurs disponibles au Togo et en Afrique
const AVAILABLE_CARRIERS = [
  { value: 'asky', name: 'ASKY Airlines', country: 'Togo' },
  { value: 'ecobank', name: 'Ecobank Rapid Transfer', country: 'Togo' },
  { value: 'togo_express', name: 'Togo Express', country: 'Togo' },
  { value: 'dhl', name: 'DHL Express', country: 'International' },
  { value: 'fedex', name: 'FedEx', country: 'International' },
  { value: 'ups', name: 'UPS', country: 'International' },
  { value: 'aramex', name: 'Aramex', country: 'International' },
  { value: 'poste_togo', name: 'La Poste du Togo', country: 'Togo' },
  { value: 'custom', name: '🔧 Transporteur personnalisé', country: '' }
];

@Component({
  selector: 'app-add-tracking-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule
  ],
  template: `
    <div class="add-tracking-dialog">
      <h2 mat-dialog-title>
        <mat-icon>local_shipping</mat-icon>
        Ajouter un Suivi
      </h2>

      <mat-dialog-content>
        <p class="order-ref">Commande : <strong>{{ data.orderNumber }}</strong></p>

        <form [formGroup]="trackingForm">
          <!-- Statut -->
          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Statut de la commande</mat-label>
            <input matInput formControlName="status" readonly [value]="getStatusLabel(trackingForm.get('status')?.value)">
            <mat-icon matPrefix>flag</mat-icon>
          </mat-form-field>

          <!-- Transporteur -->
          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Transporteur</mat-label>
            <mat-select formControlName="carrier" (selectionChange)="onCarrierChange()">
              <mat-option value="asky">ASKY Airlines (Togo)</mat-option>
              <mat-option value="ecobank">Ecobank Rapid Transfer (Togo)</mat-option>
              <mat-option value="togo_express">Togo Express (Togo)</mat-option>
              <mat-option value="dhl">DHL Express (International)</mat-option>
              <mat-option value="fedex">FedEx (International)</mat-option>
              <mat-option value="ups">UPS (International)</mat-option>
              <mat-option value="aramex">Aramex (International)</mat-option>
              <mat-option value="poste_togo">La Poste du Togo (Togo)</mat-option>
              <mat-option value="custom">🔧 Transporteur personnalisé</mat-option>
            </mat-select>
            <mat-icon matPrefix>local_shipping</mat-icon>
          </mat-form-field>

          <!-- Champs transporteur personnalisé -->
          <div *ngIf="isCustomCarrier" class="custom-carrier-section">
            <h4>
              <mat-icon>edit</mat-icon>
              Informations du transporteur personnalisé
            </h4>
            
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Nom du transporteur</mat-label>
              <input matInput formControlName="customCarrierName" placeholder="Ex: Transport Rapide Lomé">
              <mat-icon matPrefix>business</mat-icon>
              <mat-error *ngIf="trackingForm.get('customCarrierName')?.hasError('required')">Le nom du transporteur est requis</mat-error>
            </mat-form-field>

            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Téléphone du transporteur</mat-label>
              <input matInput formControlName="customCarrierPhone" placeholder="Ex: +228 XX XX XX XX">
              <mat-icon matPrefix>phone</mat-icon>
              <mat-error *ngIf="trackingForm.get('customCarrierPhone')?.hasError('required')">Le téléphone est requis</mat-error>
            </mat-form-field>

            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Email du transporteur (optionnel)</mat-label>
              <input matInput formControlName="customCarrierEmail" type="email" placeholder="contact@transporteur.tg">
              <mat-icon matPrefix>email</mat-icon>
              <mat-error *ngIf="trackingForm.get('customCarrierEmail')?.hasError('email')">Email invalide</mat-error>
            </mat-form-field>
          </div>

          <!-- Numéro de suivi (auto-généré, lecture seule) -->
          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Numéro de suivi</mat-label>
            <input matInput formControlName="trackingNumber" readonly>
            <mat-icon matPrefix>tag</mat-icon>
            <mat-icon matSuffix class="success-icon">check_circle</mat-icon>
            <mat-hint>Généré automatiquement</mat-hint>
          </mat-form-field>

          <!-- Notes (optionnel) -->
          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Notes (optionnel)</mat-label>
            <textarea 
              matInput 
              formControlName="notes"
              rows="3"
              placeholder="Informations complémentaires..."></textarea>
            <mat-icon matPrefix>note</mat-icon>
          </mat-form-field>
        </form>

        <div *ngIf="errorMessage" class="error-message">
          <mat-icon>error</mat-icon>
          {{ errorMessage }}
        </div>
      </mat-dialog-content>

      <mat-dialog-actions align="end">
        <button mat-button (click)="cancel()">Annuler</button>
        <button 
          mat-raised-button 
          color="primary" 
          [disabled]="!trackingForm.valid || isSubmitting"
          (click)="submit()">
          <mat-icon>save</mat-icon>
          {{ isSubmitting ? 'Enregistrement...' : 'Enregistrer' }}
        </button>
      </mat-dialog-actions>
    </div>
  `,
  styles: [`
    .add-tracking-dialog {
      min-width: 550px;
      max-width: 650px;
    }

    h2[mat-dialog-title] {
      display: flex;
      align-items: center;
      gap: 8px;
      color: #333;
      margin: 0 0 16px 0;
    }

    mat-dialog-content {
      padding: 0 24px;
      max-height: 75vh;
      overflow-y: auto;
    }

    .order-ref {
      margin: 0 0 20px 0;
      padding: 12px;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      border-radius: 8px;
      font-size: 14px;
      box-shadow: 0 2px 8px rgba(102, 126, 234, 0.3);
    }

    .order-ref strong {
      color: #fff;
      font-weight: 600;
    }

    form {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .full-width {
      width: 100%;
    }

    .carrier-country {
      color: #999;
      font-size: 11px;
      margin-left: 8px;
    }

    .custom-carrier-section {
      background: #f8f9fa;
      padding: 20px;
      border-radius: 8px;
      border-left: 4px solid #667eea;
      margin: 8px 0;

      h4 {
        display: flex;
        align-items: center;
        gap: 8px;
        margin: 0 0 16px 0;
        font-size: 1rem;
        color: #667eea;
        font-weight: 600;

        mat-icon {
          font-size: 20px;
          width: 20px;
          height: 20px;
        }
      }
    }

    .success-icon {
      color: #28a745;
      animation: pulse 2s infinite;
    }

    @keyframes pulse {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.5; }
    }

    mat-form-field {
      margin-bottom: 8px;
    }

    .error-message {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 12px;
      background: #ffebee;
      color: #c62828;
      border-radius: 4px;
      margin-top: 16px;
      font-size: 14px;
    }

    .error-message mat-icon {
      font-size: 20px;
      width: 20px;
      height: 20px;
    }

    mat-dialog-actions {
      padding: 16px 24px;
      gap: 8px;
    }

    mat-dialog-actions button mat-icon {
      margin-right: 8px;
    }
  `]
})
export class AddTrackingDialogComponent {
  trackingForm: FormGroup;
  isSubmitting = false;
  errorMessage = '';
  carriers = AVAILABLE_CARRIERS;
  isCustomCarrier = false;

  constructor(
    private fb: FormBuilder,
    public dialogRef: MatDialogRef<AddTrackingDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: AddTrackingData
  ) {
    this.trackingForm = this.fb.group({
      status: [data.currentStatus || 'processing', Validators.required],
      carrier: ['', Validators.required],
      trackingNumber: [{ value: this.generateTrackingNumber(), disabled: true }, Validators.required],
      notes: [''],
      // Champs transporteur personnalisé
      customCarrierName: [''],
      customCarrierPhone: [''],
      customCarrierEmail: ['']
    });
  }

  /**
   * Génère un numéro de suivi automatique
   * Format: AFM-YYYYMMDD-XXXX (AfrikMode-Date-Aléatoire)
   */
  generateTrackingNumber(): string {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const random = Math.floor(1000 + Math.random() * 9000); // 4 chiffres aléatoires
    
    return `AFM-${year}${month}${day}-${random}`;
  }

  /**
   * Obtenir le libellé du statut
   */
  getStatusLabel(status: string): string {
    const labels: { [key: string]: string } = {
      'pending': 'En attente',
      'confirmed': 'Confirmée',
      'processing': 'En préparation',
      'shipped': 'Expédiée',
      'delivered': 'Livrée',
      'cancelled': 'Annulée'
    };
    return labels[status] || status;
  }

  /**
   * Gère le changement de transporteur
   */
  onCarrierChange(): void {
    const carrierValue = this.trackingForm.get('carrier')?.value;
    this.isCustomCarrier = carrierValue === 'custom';

    if (this.isCustomCarrier) {
      // Activer les validateurs pour transporteur personnalisé
      this.trackingForm.get('customCarrierName')?.setValidators([Validators.required]);
      this.trackingForm.get('customCarrierPhone')?.setValidators([Validators.required]);
      this.trackingForm.get('customCarrierEmail')?.setValidators([Validators.email]);
    } else {
      // Désactiver les validateurs et vider les champs
      this.trackingForm.get('customCarrierName')?.clearValidators();
      this.trackingForm.get('customCarrierPhone')?.clearValidators();
      this.trackingForm.get('customCarrierEmail')?.clearValidators();
      this.trackingForm.patchValue({
        customCarrierName: '',
        customCarrierPhone: '',
        customCarrierEmail: ''
      });
    }

    // Mettre à jour la validation
    this.trackingForm.get('customCarrierName')?.updateValueAndValidity();
    this.trackingForm.get('customCarrierPhone')?.updateValueAndValidity();
    this.trackingForm.get('customCarrierEmail')?.updateValueAndValidity();
  }

  cancel(): void {
    this.dialogRef.close();
  }

  submit(): void {
    if (this.trackingForm.valid) {
      this.isSubmitting = true;
      this.errorMessage = '';
      
      const formValue = this.trackingForm.getRawValue(); // getRawValue() pour inclure les champs disabled
      
      const result: any = {
        orderId: this.data.orderId,
        status: formValue.status,
        carrier: formValue.carrier,
        trackingNumber: formValue.trackingNumber,
        notes: formValue.notes
      };

      // Ajouter les infos du transporteur personnalisé si applicable
      if (this.isCustomCarrier) {
        result.customCarrier = {
          name: formValue.customCarrierName,
          phone: formValue.customCarrierPhone,
          email: formValue.customCarrierEmail || null
        };
      } else {
        // Trouver le nom du transporteur
        const selectedCarrier = this.carriers.find(c => c.value === formValue.carrier);
        result.carrierName = selectedCarrier?.name || formValue.carrier;
      }

      this.dialogRef.close(result);
    }
  }
}
