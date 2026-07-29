import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatTableModule } from '@angular/material/table';

interface DialogData {
  carrier?: any;
}

@Component({
  selector: 'app-carrier-config-dialog',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatInputModule,
    MatSelectModule,
    MatCardModule,
    MatChipsModule,
    MatCheckboxModule,
    MatTableModule
  ],
  template: `
    <div class="carrier-config-dialog">
      <div class="dialog-header">
        <h2 mat-dialog-title>
          <mat-icon>local_shipping</mat-icon>
          {{ data.carrier ? 'Modifier le transporteur' : 'Nouveau transporteur' }}
        </h2>
        <button mat-icon-button (click)="onCancel()">
          <mat-icon>close</mat-icon>
        </button>
      </div>

      <mat-dialog-content>
        <div class="carrier-form">
          <div class="basic-info">
            <h4>Informations du transporteur</h4>

            <mat-form-field appearance="outline" class="full-field">
              <mat-label>Type</mat-label>
              <mat-select [(ngModel)]="carrierType">
                <mat-option value="personal">Livreur personnel</mat-option>
                <mat-option value="company">Entreprise de livraison</mat-option>
              </mat-select>
              <mat-icon matPrefix>{{ carrierType === 'personal' ? 'person' : 'business' }}</mat-icon>
            </mat-form-field>

            <mat-form-field appearance="outline" class="full-field">
              <mat-label>{{ carrierType === 'personal' ? 'Nom du livreur' : 'Nom de l\'entreprise' }}</mat-label>
              <input
                matInput
                [(ngModel)]="carrierName"
                [placeholder]="carrierType === 'personal' ? 'Ex: Kodjo AGBEKO' : 'Ex: DHL Express, Express Togo'">
              <mat-icon matPrefix>badge</mat-icon>
            </mat-form-field>

            <div class="two-cols">
              <mat-form-field appearance="outline">
                <mat-label>Téléphone</mat-label>
                <input matInput [(ngModel)]="carrierPhone" placeholder="+228 90 00 00 00">
                <mat-icon matPrefix>call</mat-icon>
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Numéro WhatsApp</mat-label>
                <input matInput [(ngModel)]="carrierWhatsapp" placeholder="+228 90 00 00 00">
                <mat-icon matPrefix>chat</mat-icon>
                <mat-hint>Recevra les infos de livraison du client</mat-hint>
              </mat-form-field>
            </div>

            <mat-form-field appearance="outline" class="full-field">
              <mat-label>Email (optionnel)</mat-label>
              <input matInput type="email" [(ngModel)]="carrierEmail" placeholder="livreur@example.com">
              <mat-icon matPrefix>mail</mat-icon>
            </mat-form-field>

            <mat-form-field appearance="outline" class="full-field">
              <mat-label>Adresse (optionnel)</mat-label>
              <input matInput [(ngModel)]="carrierAddress" placeholder="Ex: Quartier Bè, Lomé">
              <mat-icon matPrefix>place</mat-icon>
            </mat-form-field>

            <mat-form-field appearance="outline" class="full-field" *ngIf="carrierType === 'company'">
              <mat-label>URL de suivi (optionnel)</mat-label>
              <input matInput [(ngModel)]="carrierTrackingUrl" placeholder="https://www.dhl.com/tracking">
              <mat-icon matPrefix>link</mat-icon>
            </mat-form-field>

            <mat-form-field appearance="outline" class="full-field">
              <mat-label>Notes (optionnel)</mat-label>
              <textarea matInput rows="2" [(ngModel)]="carrierNotes" placeholder="Zones couvertes, horaires, tarifs habituels..."></textarea>
            </mat-form-field>

            <mat-checkbox [(ngModel)]="isActive">
              Transporteur actif
            </mat-checkbox>
          </div>
        </div>
      </mat-dialog-content>

      <mat-dialog-actions>
        <button mat-button (click)="onCancel()">
          Annuler
        </button>
        <button 
          mat-raised-button 
          color="primary" 
          (click)="onConfirm()"
          [disabled]="!canSave()">
          <mat-icon>save</mat-icon>
          {{ data.carrier ? 'Modifier' : 'Créer' }}
        </button>
      </mat-dialog-actions>
    </div>
  `,
  styles: [`
    .carrier-config-dialog {
      max-width: 900px;
    }

    .dialog-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1rem;
    }

    .dialog-header h2 {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      margin: 0;
      color: #8B2E2E;
    }

    .carrier-form {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }

    .basic-info {
      background: #f9fafb;
      border-radius: 8px;
      padding: 1rem;
    }

    .basic-info h4 {
      margin: 0 0 1rem 0;
      color: #374151;
    }

    .full-field {
      width: 100%;
      margin-bottom: 0.5rem;
    }

    .two-cols {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1rem;
      margin-bottom: 0.5rem;

      @media (max-width: 600px) {
        grid-template-columns: 1fr;
      }
    }

    .services-section h4 {
      margin: 0 0 1rem 0;
      color: #374151;
    }

    .services-header {
      margin-bottom: 1rem;
    }

    .services-list {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .service-card {
      border-left: 4px solid #8B2E2E;
    }

    .service-form {
      display: grid;
      grid-template-columns: 1fr 1fr 1fr;
      gap: 1rem;
      align-items: end;
    }

    .service-name,
    .service-description {
      grid-column: 1 / -1;
    }

    .preview-section h4 {
      margin: 1rem 0 0.5rem 0;
      color: #374151;
    }

    .preview-card {
      background: #fef3f2;
      border-radius: 8px;
      padding: 1rem;
      border-left: 4px solid #8B2E2E;
    }

    .carrier-preview {
      display: flex;
      align-items: center;
      gap: 1rem;
    }

    .carrier-logo {
      width: 60px;
      height: 60px;
      border-radius: 8px;
      overflow: hidden;
      background: #e5e7eb;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .carrier-logo img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .carrier-logo mat-icon {
      font-size: 2rem;
      color: #6b7280;
    }

    .carrier-info h5 {
      margin: 0 0 0.25rem 0;
      color: #1f2937;
    }

    .carrier-info p {
      margin: 0 0 0.5rem 0;
      color: #6b7280;
      font-size: 0.9rem;
    }

    .rating {
      display: flex;
      gap: 0.25rem;
    }

    .rating mat-icon {
      font-size: 1rem;
    }

    .rating mat-icon.filled {
      color: #ffc107;
    }

    .rating mat-icon.empty {
      color: #d1d5db;
    }

    mat-dialog-actions {
      justify-content: flex-end;
      gap: 0.5rem;
    }

    @media (max-width: 768px) {
      .service-form {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class CarrierConfigDialogComponent {
  carrierType: 'company' | 'personal' = 'personal';
  carrierName: string = '';
  carrierPhone: string = '';
  carrierWhatsapp: string = '';
  carrierEmail: string = '';
  carrierAddress: string = '';
  carrierTrackingUrl: string = '';
  carrierNotes: string = '';
  isActive: boolean = true;

  constructor(
    public dialogRef: MatDialogRef<CarrierConfigDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData
  ) {
    if (data.carrier) {
      this.carrierType = data.carrier.type || 'company';
      this.carrierName = data.carrier.name || '';
      this.carrierPhone = data.carrier.phone || '';
      this.carrierWhatsapp = data.carrier.whatsapp || '';
      this.carrierEmail = data.carrier.email || '';
      this.carrierAddress = data.carrier.address || '';
      this.carrierTrackingUrl = data.carrier.tracking_url || '';
      this.carrierNotes = data.carrier.notes || '';
      this.isActive = data.carrier.is_active !== false;
    }
  }

  canSave(): boolean {
    if (!this.carrierName.trim()) return false;
    if (this.carrierType === 'personal' && !this.carrierPhone.trim() && !this.carrierWhatsapp.trim()) return false;
    return true;
  }

  onCancel(): void {
    this.dialogRef.close();
  }

  onConfirm(): void {
    if (!this.canSave()) return;
    this.dialogRef.close({
      name: this.carrierName.trim(),
      type: this.carrierType,
      phone: this.carrierPhone.trim() || null,
      whatsapp: this.carrierWhatsapp.trim() || null,
      email: this.carrierEmail.trim() || null,
      address: this.carrierAddress.trim() || null,
      tracking_url: this.carrierTrackingUrl.trim() || null,
      notes: this.carrierNotes.trim() || null,
      is_active: this.isActive
    });
  }
}











