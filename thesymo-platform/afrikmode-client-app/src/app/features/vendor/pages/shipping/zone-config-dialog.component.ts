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

interface DialogData {
  zone?: any;
}

@Component({
  selector: 'app-zone-config-dialog',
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
    MatCheckboxModule
  ],
  template: `
    <div class="zone-config-dialog">
      <div class="dialog-header">
        <h2 mat-dialog-title>
          <mat-icon>location_on</mat-icon>
          {{ data.zone ? 'Modifier la zone' : 'Nouvelle zone de livraison' }}
        </h2>
        <button mat-icon-button (click)="onCancel()">
          <mat-icon>close</mat-icon>
        </button>
      </div>

      <mat-dialog-content>
        <div class="zone-form">
          <mat-form-field appearance="outline" class="name-field">
            <mat-label>Nom de la zone</mat-label>
            <input 
              matInput 
              required
              [(ngModel)]="zoneName"
              placeholder="Ex: Lomé Centre">
          </mat-form-field>

          <mat-form-field appearance="outline" class="regions-field">
            <mat-label>Régions couvertes</mat-label>
            <mat-select [(ngModel)]="selectedRegions" multiple required>
              @for (region of availableRegions; track region) {
                <mat-option [value]="region">{{ region }}</mat-option>
              }
            </mat-select>
          </mat-form-field>

          <div class="delivery-settings">
            <h4>Paramètres de livraison</h4>
            
            <mat-form-field appearance="outline" class="time-field">
              <mat-label>Délai de livraison (jours)</mat-label>
              <input 
                matInput 
                type="number" 
                min="1"
                [(ngModel)]="deliveryTime"
                placeholder="3">
            </mat-form-field>

            <mat-form-field appearance="outline" class="cost-field">
              <mat-label>Coût de livraison (FCFA)</mat-label>
              <input 
                matInput 
                type="number" 
                min="0"
                [(ngModel)]="baseCost"
                placeholder="500">
            </mat-form-field>

            <mat-form-field appearance="outline" class="threshold-field">
              <mat-label>Seuil livraison gratuite (FCFA)</mat-label>
              <input 
                matInput 
                type="number" 
                min="0"
                [(ngModel)]="freeShippingThreshold"
                placeholder="50000">
            </mat-form-field>
          </div>

          <div class="zone-hint">
            <mat-icon>info</mat-icon>
            Les clients de cette zone paieront {{ baseCost | currency:'XOF':'symbol':'1.0-0':'fr' }} de livraison,
            gratuite dès {{ freeShippingThreshold | currency:'XOF':'symbol':'1.0-0':'fr' }} d'achat.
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
          [disabled]="!zoneName || !selectedRegions.length">
          <mat-icon>save</mat-icon>
          {{ data.zone ? 'Modifier' : 'Créer' }}
        </button>
      </mat-dialog-actions>
    </div>
  `,
  styles: [`
    .zone-config-dialog {
      max-width: 800px;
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

    .zone-form {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }

    .name-field,
    .regions-field {
      width: 100%;
    }

    .delivery-settings {
      background: #f9fafb;
      border-radius: 8px;
      padding: 1rem;
    }

    .delivery-settings h4 {
      margin: 0 0 1rem 0;
      color: #374151;
      font-size: 1rem;
    }

    .delivery-settings {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1rem;
    }

    .zone-hint {
      display: flex;
      align-items: flex-start;
      gap: 0.5rem;
      background: #fef3f2;
      border-left: 4px solid #8B2E2E;
      border-radius: 8px;
      padding: 0.75rem 1rem;
      color: #6b1f1f;
      font-size: 0.9rem;
      line-height: 1.4;
    }

    .zone-hint mat-icon {
      font-size: 20px;
      width: 20px;
      height: 20px;
      flex-shrink: 0;
    }

    mat-dialog-actions {
      justify-content: flex-end;
      gap: 0.5rem;
    }

    @media (max-width: 768px) {
      .delivery-settings {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class ZoneConfigDialogComponent {
  zoneName: string = '';
  selectedRegions: string[] = [];
  deliveryTime: number = 3;
  baseCost: number = 500;
  freeShippingThreshold: number = 50000;

  availableRegions = [
    'Lomé Centre',
    'Lomé Banlieue',
    'Kara Centre',
    'Kara Banlieue',
    'Sokodé Centre',
    'Sokodé Banlieue',
    'Atakpamé',
    'Kpalimé',
    'Aného',
    'Tsévié'
  ];

  constructor(
    public dialogRef: MatDialogRef<ZoneConfigDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData
  ) {
    if (data.zone) {
      this.zoneName = data.zone.name;
      this.selectedRegions = data.zone.regions;
      this.deliveryTime = data.zone.deliveryTime;
      this.baseCost = data.zone.cost;
      this.freeShippingThreshold = data.zone.freeShippingThreshold;
    }
  }

  onCancel(): void {
    this.dialogRef.close();
  }

  onConfirm(): void {
    if (this.zoneName && this.selectedRegions.length > 0) {
      this.dialogRef.close({
        name: this.zoneName,
        regions: this.selectedRegions,
        deliveryTime: this.deliveryTime,
        cost: this.baseCost,
        freeShippingThreshold: this.freeShippingThreshold
      });
    }
  }
}











