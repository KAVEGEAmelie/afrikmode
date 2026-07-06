import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';

interface DialogData {
  order: any;
}

@Component({
  selector: 'app-tracking-dialog',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatInputModule,
    MatFormFieldModule,
    MatSelectModule
  ],
  template: `
    <div class="tracking-dialog">
      <div class="dialog-header">
        <h2 mat-dialog-title>
          <mat-icon>local_shipping</mat-icon>
          Ajouter un Suivi
        </h2>
        <button mat-icon-button (click)="onCancel()">
          <mat-icon>close</mat-icon>
        </button>
      </div>

      <mat-dialog-content>
        <div class="order-info">
          <p><strong>Commande:</strong> {{ data.order.reference }}</p>
          <p><strong>Client:</strong> {{ data.order.customer.name }}</p>
        </div>

        <form #trackingForm="ngForm">
          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Transporteur</mat-label>
            <mat-select [(ngModel)]="carrier" name="carrier" required>
              <mat-option value="DHL">DHL</mat-option>
              <mat-option value="FedEx">FedEx</mat-option>
              <mat-option value="UPS">UPS</mat-option>
              <mat-option value="Chronopost">Chronopost</mat-option>
              <mat-option value="Colissimo">Colissimo</mat-option>
              <mat-option value="La Poste">La Poste</mat-option>
              <mat-option value="TNT">TNT</mat-option>
              <mat-option value="Mondial Relay">Mondial Relay</mat-option>
              <mat-option value="Autre">Autre</mat-option>
            </mat-select>
            <mat-icon matPrefix>business</mat-icon>
          </mat-form-field>

          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Numéro de suivi</mat-label>
            <input matInput 
                   [(ngModel)]="trackingNumber" 
                   name="trackingNumber"
                   placeholder="Ex: 1Z999AA10123456784"
                   required>
            <mat-icon matPrefix>tag</mat-icon>
          </mat-form-field>

          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Notes (optionnel)</mat-label>
            <textarea matInput 
                      [(ngModel)]="notes" 
                      name="notes"
                      rows="3"
                      placeholder="Informations supplémentaires..."></textarea>
            <mat-icon matPrefix>note</mat-icon>
          </mat-form-field>
        </form>

        @if (errorMessage) {
          <div class="error-message">
            <mat-icon>error</mat-icon>
            {{ errorMessage }}
          </div>
        }
      </mat-dialog-content>

      <mat-dialog-actions align="end">
        <button mat-button (click)="onCancel()">Annuler</button>
        <button mat-raised-button color="primary" 
                [disabled]="!carrier || !trackingNumber || isSubmitting"
                (click)="onSubmit()">
          @if (isSubmitting) {
            <mat-icon class="spinner">refresh</mat-icon>
          }
          Enregistrer
        </button>
      </mat-dialog-actions>
    </div>
  `,
  styles: [`
    .tracking-dialog {
      min-width: 500px;
    }

    .dialog-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 16px 24px;
      border-bottom: 1px solid #e0e0e0;

      h2 {
        display: flex;
        align-items: center;
        gap: 12px;
        margin: 0;
        font-size: 20px;
        font-weight: 500;
      }
    }

    mat-dialog-content {
      padding: 24px;
      min-height: 300px;
    }

    .order-info {
      background: #f5f5f5;
      padding: 16px;
      border-radius: 8px;
      margin-bottom: 24px;

      p {
        margin: 4px 0;
        color: #424242;

        strong {
          color: #212121;
        }
      }
    }

    form {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .full-width {
      width: 100%;
    }

    mat-icon[matPrefix] {
      margin-right: 8px;
      color: #757575;
    }

    .error-message {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 12px;
      background: #ffebee;
      border-left: 4px solid #f44336;
      color: #c62828;
      border-radius: 4px;
      margin-top: 16px;

      mat-icon {
        font-size: 20px;
        width: 20px;
        height: 20px;
      }
    }

    mat-dialog-actions {
      padding: 16px 24px;
      border-top: 1px solid #e0e0e0;
      gap: 12px;

      button[disabled] {
        opacity: 0.6;
      }

      .spinner {
        animation: spin 1s linear infinite;
      }
    }

    @keyframes spin {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }
  `]
})
export class TrackingDialogComponent {
  carrier: string = '';
  trackingNumber: string = '';
  notes: string = '';
  isSubmitting: boolean = false;
  errorMessage: string = '';

  constructor(
    public dialogRef: MatDialogRef<TrackingDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData
  ) {
    // Pré-remplir si des infos existent déjà
    if (data.order.carrier) {
      this.carrier = data.order.carrier;
    }
    if (data.order.tracking_number) {
      this.trackingNumber = data.order.tracking_number;
    }
    if (data.order.notes) {
      this.notes = data.order.notes;
    }
  }

  onCancel(): void {
    this.dialogRef.close();
  }

  onSubmit(): void {
    if (!this.carrier || !this.trackingNumber) {
      this.errorMessage = 'Veuillez remplir tous les champs obligatoires';
      return;
    }

    this.isSubmitting = true;
    this.errorMessage = '';

    // Retourner les données au composant parent
    this.dialogRef.close({
      carrier: this.carrier,
      trackingNumber: this.trackingNumber,
      notes: this.notes
    });
  }
}
