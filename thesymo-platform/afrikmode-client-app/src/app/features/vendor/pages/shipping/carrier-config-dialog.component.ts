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
    <div class="carrier-dialog">
      <div class="carrier-header">
        <button class="carrier-close" (click)="onCancel()" aria-label="Fermer" type="button">
          <mat-icon>close</mat-icon>
        </button>
        <div class="carrier-icon-chip">
          <mat-icon>{{ carrierType === 'personal' ? 'sports_motorsports' : 'local_shipping' }}</mat-icon>
        </div>
        <div class="carrier-header-text">
          <h2>{{ data.carrier ? 'Modifier le livreur' : 'Nouveau livreur' }}</h2>
          <span class="carrier-subtitle">
            {{ carrierType === 'personal' ? 'Livreur personnel' : 'Entreprise de livraison' }}
          </span>
        </div>
      </div>

      <mat-dialog-content class="carrier-content">
        <div class="carrier-info-note">
          <mat-icon>chat</mat-icon>
          Lors de l'expédition, vous pourrez envoyer les informations du client
          au livreur par WhatsApp, SMS ou email. Les champs marqués d'une étoile (*) sont obligatoires.
        </div>

        <form class="carrier-form">
          <div class="form-section-label">
            <mat-icon>category</mat-icon>
            Type de livreur
          </div>

            <mat-form-field appearance="outline" subscriptSizing="dynamic" class="full-field">
              <mat-label>Type</mat-label>
              <mat-select [(ngModel)]="carrierType" name="carrierType">
                <mat-option value="personal">🏍️ Livreur personnel</mat-option>
                <mat-option value="company">🚚 Entreprise de livraison</mat-option>
              </mat-select>
              <mat-icon matPrefix>{{ carrierType === 'personal' ? 'person' : 'business' }}</mat-icon>
            </mat-form-field>

          <div class="form-section-label">
            <mat-icon>badge</mat-icon>
            Identité
          </div>

            <mat-form-field appearance="outline" subscriptSizing="dynamic" class="full-field">
              <mat-label>{{ nameLabel }}</mat-label>
              <input
                matInput
                required
                [(ngModel)]="carrierName"
                name="carrierName"
                [placeholder]="namePlaceholder">
              <mat-icon matPrefix>badge</mat-icon>
              <mat-hint>{{ nameHint }}</mat-hint>
            </mat-form-field>

          <div class="form-section-label">
            <mat-icon>contact_phone</mat-icon>
            Contact
          </div>

            <mat-form-field appearance="outline" subscriptSizing="dynamic" class="full-field">
              <mat-label>Numéro de téléphone</mat-label>
              <input matInput [required]="carrierType === 'personal'" [(ngModel)]="carrierPhone" name="carrierPhone" placeholder="+228 90 00 00 00">
              <mat-icon matPrefix>call</mat-icon>
              <mat-hint>{{ carrierType === 'personal' ? 'Obligatoire — utilisé pour les appels, SMS et WhatsApp' : 'Utilisé pour les appels, SMS et WhatsApp' }}</mat-hint>
            </mat-form-field>

            <mat-form-field appearance="outline" subscriptSizing="dynamic" class="full-field">
              <mat-label>Email (optionnel)</mat-label>
              <input matInput type="email" [(ngModel)]="carrierEmail" name="carrierEmail" placeholder="livreur&#64;example.com">
              <mat-icon matPrefix>mail</mat-icon>
            </mat-form-field>

            <mat-form-field appearance="outline" subscriptSizing="dynamic" class="full-field">
              <mat-label>Adresse (optionnel)</mat-label>
              <input matInput [(ngModel)]="carrierAddress" name="carrierAddress" placeholder="Ex: Quartier Bè, Lomé">
              <mat-icon matPrefix>place</mat-icon>
            </mat-form-field>

            @if (carrierType === 'company') {
              <mat-form-field appearance="outline" subscriptSizing="dynamic" class="full-field">
                <mat-label>URL de suivi (optionnel)</mat-label>
                <input matInput [(ngModel)]="carrierTrackingUrl" name="carrierTrackingUrl" placeholder="https://www.dhl.com/tracking">
                <mat-icon matPrefix>link</mat-icon>
              </mat-form-field>
            }

          <div class="form-section-label">
            <mat-icon>tune</mat-icon>
            Options
          </div>

            <mat-form-field appearance="outline" subscriptSizing="dynamic" class="full-field">
              <mat-label>Notes (optionnel)</mat-label>
              <textarea matInput rows="2" [(ngModel)]="carrierNotes" name="carrierNotes"
                        placeholder="Zones couvertes, horaires, tarifs habituels..."></textarea>
              <mat-icon matPrefix>sticky_note_2</mat-icon>
            </mat-form-field>

            <mat-checkbox [(ngModel)]="isActive" name="isActive" class="active-check">
              Livreur actif (proposé lors des expéditions)
            </mat-checkbox>
        </form>
      </mat-dialog-content>

      <mat-dialog-actions class="carrier-actions" align="end">
        <button mat-button class="cancel-btn" (click)="onCancel()">
          Annuler
        </button>
        <button class="confirm-btn" (click)="onConfirm()" [disabled]="!canSave()" type="button">
          <mat-icon>save</mat-icon>
          {{ data.carrier ? 'Enregistrer les modifications' : 'Créer le livreur' }}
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

    .carrier-dialog {
      display: flex;
      flex-direction: column;
      max-height: 88vh;
      width: 100%;
      overflow: hidden;
    }

    .carrier-header {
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

    .carrier-header::after {
      content: '';
      position: absolute;
      right: -60px;
      top: -80px;
      width: 220px;
      height: 220px;
      background: radial-gradient(circle, rgba(255, 215, 160, 0.25) 0%, rgba(255, 215, 160, 0) 70%);
      z-index: -1;
    }

    .carrier-close {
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

    .carrier-close:hover {
      background: rgba(255, 255, 255, 0.3);
      transform: rotate(90deg);
    }

    .carrier-close mat-icon {
      font-size: 19px;
      width: 19px;
      height: 19px;
    }

    .carrier-icon-chip {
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

    .carrier-icon-chip mat-icon {
      font-size: 28px;
      width: 28px;
      height: 28px;
      color: #ffd7a0;
    }

    .carrier-header-text h2 {
      margin: 0;
      font-size: 1.2rem;
      font-weight: 700;
      letter-spacing: 0.2px;
    }

    .carrier-subtitle {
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

    .carrier-content {
      padding: 18px 24px !important;
      overflow-y: auto;
      flex: 1;
      background: linear-gradient(180deg, #fdfaf7 0%, #ffffff 30%);
    }

    .carrier-info-note {
      display: flex;
      align-items: flex-start;
      gap: 10px;
      background: #e9f9ef;
      border: 1px solid #b7e4c7;
      border-radius: 12px;
      padding: 10px 14px;
      font-size: 0.83rem;
      color: #1b5e33;
      margin-bottom: 18px;
    }

    .carrier-info-note mat-icon {
      font-size: 1.15rem;
      width: 1.15rem;
      height: 1.15rem;
      color: #25d366;
      flex-shrink: 0;
    }

    .carrier-form {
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

    :host ::ng-deep .mat-mdc-form-field-icon-prefix .wa-icon {
      color: #25d366;
    }

    .active-check {
      margin-top: 4px;
    }

    .carrier-actions {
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
export class CarrierConfigDialogComponent {
  carrierType: 'company' | 'personal' = 'personal';
  carrierName: string = '';
  carrierPhone: string = '';
  carrierEmail: string = '';
  carrierAddress: string = '';
  carrierTrackingUrl: string = '';
  carrierNotes: string = '';
  isActive: boolean = true;

  get nameLabel(): string {
    return this.carrierType === 'personal' ? 'Nom complet du livreur' : "Nom de l'entreprise";
  }

  get namePlaceholder(): string {
    return this.carrierType === 'personal' ? 'Ex: Kodjo AGBEKO' : 'Ex: DHL Express, Express Togo';
  }

  get nameHint(): string {
    return this.carrierType === 'personal'
      ? 'Nom et prénom de votre livreur'
      : 'Raison sociale de la société de livraison';
  }

  constructor(
    public dialogRef: MatDialogRef<CarrierConfigDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData
  ) {
    if (data.carrier) {
      this.carrierType = data.carrier.type || 'company';
      this.carrierName = data.carrier.name || '';
      this.carrierPhone = data.carrier.phone || data.carrier.whatsapp || '';
      this.carrierEmail = data.carrier.email || '';
      this.carrierAddress = data.carrier.address || '';
      this.carrierTrackingUrl = data.carrier.tracking_url || '';
      this.carrierNotes = data.carrier.notes || '';
      this.isActive = data.carrier.is_active !== false;
    }
  }

  canSave(): boolean {
    if (!this.carrierName.trim()) return false;
    if (this.carrierType === 'personal' && !this.carrierPhone.trim()) return false;
    return true;
  }

  onCancel(): void {
    this.dialogRef.close();
  }

  onConfirm(): void {
    if (!this.canSave()) return;
    const phone = this.carrierPhone.trim() || null;
    this.dialogRef.close({
      name: this.carrierName.trim(),
      type: this.carrierType,
      phone,
      whatsapp: phone,
      email: this.carrierEmail.trim() || null,
      address: this.carrierAddress.trim() || null,
      tracking_url: this.carrierTrackingUrl.trim() || null,
      notes: this.carrierNotes.trim() || null,
      is_active: this.isActive
    });
  }
}











