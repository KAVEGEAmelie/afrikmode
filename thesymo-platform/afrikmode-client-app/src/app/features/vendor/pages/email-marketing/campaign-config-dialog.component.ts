import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatDialogModule, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatRadioModule } from '@angular/material/radio';

interface DialogData {
  campaign?: any;
}

@Component({
  selector: 'app-campaign-config-dialog',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatInputModule,
    MatSelectModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatRadioModule
  ],
  template: `
    <div class="campaign-dialog">
      <!-- Header -->
      <div class="dialog-header">
        <div class="header-icon">
          <mat-icon>{{ getTypeIcon() }}</mat-icon>
        </div>
        <div class="header-text">
          <h2>{{ data.campaign ? 'Modifier la campagne' : 'Nouvelle campagne' }}</h2>
          <span class="header-subtitle">{{ getTypeLabel() }} · envoyée à tous vos clients</span>
        </div>
        <button mat-icon-button class="close-btn" (click)="onCancel()">
          <mat-icon>close</mat-icon>
        </button>
      </div>

      <!-- Body -->
      <div class="dialog-body">
        <div class="row-2">
          <mat-form-field appearance="outline">
            <mat-label>Nom de la campagne</mat-label>
            <input matInput [(ngModel)]="campaignName" placeholder="Ex: Nouveautés d'août">
            <mat-hint>Visible uniquement par vous</mat-hint>
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Type de campagne</mat-label>
            <mat-select [(ngModel)]="campaignType">
              @for (type of campaignTypes; track type.value) {
                <mat-option [value]="type.value">{{ type.label }}</mat-option>
              }
            </mat-select>
          </mat-form-field>
        </div>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Objet de l'email</mat-label>
          <input matInput [(ngModel)]="emailSubject" placeholder="Ex: Découvrez nos nouveautés !">
        </mat-form-field>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Message</mat-label>
          <textarea matInput [(ngModel)]="emailContent" rows="6"
            placeholder="Ex: De nouveaux articles viennent d'arriver dans notre boutique..."></textarea>
        </mat-form-field>

        <div class="personalize-hint">
          <mat-icon>auto_awesome</mat-icon>
          <span>Pas besoin d'écrire « Bonjour » : chaque email commence automatiquement par <strong>« Bonjour + le prénom du client »</strong>.</span>
        </div>

        <!-- Aperçu -->
        @if (emailContent) {
          <div class="preview-box">
            <div class="preview-label">
              <mat-icon>visibility</mat-icon>
              Aperçu — exemple avec une cliente nommée Awa
            </div>
            <div class="preview-mail">
              <div class="preview-header">Votre boutique <span>sur AfrikMode</span></div>
              <div class="preview-subject">{{ getSubjectPreview() }}</div>
              <div class="preview-content">
                <p class="preview-greeting">Bonjour Awa,</p>
                <div [innerHTML]="getPreview(emailContent)"></div>
              </div>
            </div>
          </div>
        }

        <!-- Envoi -->
        <div class="send-section">
          <span class="section-label">Quand envoyer ?</span>
          <mat-radio-group [(ngModel)]="sendOption" class="send-options">
            <mat-radio-button value="draft">
              <div class="option-text">
                <strong>Brouillon</strong>
                <small>Sauvegarder pour plus tard</small>
              </div>
            </mat-radio-button>
            <mat-radio-button value="now">
              <div class="option-text">
                <strong>Maintenant</strong>
                <small>Envoi immédiat à vos clients</small>
              </div>
            </mat-radio-button>
            <mat-radio-button value="scheduled">
              <div class="option-text">
                <strong>Programmer</strong>
                <small>Choisir une date et une heure</small>
              </div>
            </mat-radio-button>
          </mat-radio-group>

          @if (sendOption === 'scheduled') {
            <div class="row-2 scheduling">
              <mat-form-field appearance="outline">
                <mat-label>Date d'envoi</mat-label>
                <input matInput [matDatepicker]="picker" [min]="today" [(ngModel)]="scheduledDate">
                <mat-datepicker-toggle matSuffix [for]="picker"></mat-datepicker-toggle>
                <mat-datepicker #picker></mat-datepicker>
              </mat-form-field>
              <mat-form-field appearance="outline">
                <mat-label>Heure d'envoi</mat-label>
                <input matInput type="time" [(ngModel)]="scheduledTime">
              </mat-form-field>
            </div>
          }
        </div>

        <!-- Récapitulatif -->
        <div class="recap-box">
          <div class="recap-row">
            <span class="recap-label">Type</span>
            <span class="recap-value">{{ getTypeLabel() }}</span>
          </div>
          <div class="recap-row">
            <span class="recap-label">Destinataires</span>
            <span class="recap-value">Tous les clients de votre boutique</span>
          </div>
          <div class="recap-row">
            <span class="recap-label">Envoi</span>
            <span class="recap-value">{{ getSendLabel() }}</span>
          </div>
        </div>
      </div>

      <!-- Footer -->
      <div class="dialog-footer">
        <button mat-button class="cancel-btn" (click)="onCancel()">Annuler</button>
        <button mat-raised-button class="confirm-btn" (click)="onConfirm()" [disabled]="!isValid()">
          <mat-icon>{{ sendOption === 'now' ? 'send' : 'save' }}</mat-icon>
          {{ getConfirmButtonText() }}
        </button>
      </div>
    </div>
  `,
  styles: [`
    .campaign-dialog {
      width: 640px;
      max-width: 100%;
      display: flex;
      flex-direction: column;
      max-height: 90vh;
      overflow: hidden;
    }

    /* ===== Header ===== */
    .dialog-header {
      display: flex;
      align-items: center;
      gap: 1rem;
      padding: 1.25rem 1.5rem;
      background: linear-gradient(135deg, #8b2e2e, #6b1f1f);
      color: #fff;
      flex-shrink: 0;
    }

    .header-icon {
      width: 48px;
      height: 48px;
      border-radius: 12px;
      background: rgba(255, 255, 255, 0.15);
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    .header-icon mat-icon {
      color: #fff;
      font-size: 26px;
      width: 26px;
      height: 26px;
    }

    .header-text {
      flex: 1;
      min-width: 0;
    }

    .header-text h2 {
      margin: 0;
      font-size: 1.25rem;
      font-weight: 700;
      color: #fff;
    }

    .header-subtitle {
      font-size: 0.85rem;
      opacity: 0.85;
    }

    .close-btn {
      color: rgba(255, 255, 255, 0.85) !important;
      flex-shrink: 0;
    }

    /* ===== Body ===== */
    .dialog-body {
      padding: 1.5rem;
      overflow-y: auto;
      flex: 1;
    }

    .full-width {
      width: 100%;
    }

    .row-2 {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1rem;
    }

    mat-form-field {
      width: 100%;
      margin-bottom: 0.35rem;
    }

    /* ===== Astuce personnalisation ===== */
    .personalize-hint {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      background: #fffbeb;
      border: 1px solid #fde68a;
      border-radius: 10px;
      padding: 0.6rem 0.9rem;
      margin-bottom: 1.25rem;
      font-size: 0.85rem;
      color: #92400e;
      flex-wrap: wrap;
    }

    .personalize-hint mat-icon {
      color: #d97706;
      font-size: 20px;
      width: 20px;
      height: 20px;
      flex-shrink: 0;
    }

    .personalize-hint code {
      background: #fef3c7;
      border-radius: 4px;
      padding: 0.1rem 0.35rem;
      font-weight: 600;
    }

    /* ===== Aperçu ===== */
    .preview-box {
      margin-bottom: 1.25rem;
    }

    .preview-label {
      display: flex;
      align-items: center;
      gap: 0.4rem;
      font-size: 0.8rem;
      font-weight: 600;
      color: #6b7280;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      margin-bottom: 0.5rem;
    }

    .preview-label mat-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
    }

    .preview-mail {
      border: 1px solid #e5e7eb;
      border-radius: 12px;
      overflow: hidden;
      background: #f4f1ec;
      padding: 0.9rem;
    }

    .preview-header {
      background: linear-gradient(135deg, #8b2e2e, #6b1f1f);
      color: #fff;
      font-weight: 800;
      text-align: center;
      padding: 0.8rem;
      border-radius: 10px 10px 0 0;
      font-size: 0.95rem;
    }

    .preview-header span {
      display: block;
      font-weight: 400;
      font-size: 0.72rem;
      opacity: 0.85;
    }

    .preview-subject {
      background: #fff;
      padding: 0.7rem 1rem;
      font-weight: 700;
      color: #1f2937;
      font-size: 0.9rem;
      border-bottom: 1px solid #f3f4f6;
    }

    .preview-content {
      background: #fff;
      padding: 0.9rem 1rem;
      color: #374151;
      font-size: 0.88rem;
      line-height: 1.6;
      border-radius: 0 0 10px 10px;
      min-height: 60px;
    }

    .preview-greeting {
      margin: 0 0 0.6rem 0;
      font-weight: 600;
    }

    /* ===== Options d'envoi ===== */
    .send-section {
      margin-bottom: 1.25rem;
    }

    .section-label {
      display: block;
      font-size: 0.8rem;
      font-weight: 600;
      color: #6b7280;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      margin-bottom: 0.6rem;
    }

    .send-options {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 0.75rem;
    }

    .send-options mat-radio-button {
      border: 1px solid #e5e7eb;
      border-radius: 10px;
      padding: 0.6rem 0.5rem;
      transition: all 0.15s;
    }

    .send-options mat-radio-button.mat-mdc-radio-checked {
      border-color: #8b2e2e;
      background: #fdf2f2;
    }

    .option-text {
      display: flex;
      flex-direction: column;
      line-height: 1.3;
    }

    .option-text strong {
      font-size: 0.88rem;
      color: #1f2937;
    }

    .option-text small {
      font-size: 0.72rem;
      color: #6b7280;
    }

    .scheduling {
      margin-top: 1rem;
    }

    /* ===== Récapitulatif ===== */
    .recap-box {
      background: #fdf2f2;
      border: 1px solid #f5c6c6;
      border-radius: 12px;
      padding: 1rem 1.25rem;
    }

    .recap-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0.35rem 0;
    }

    .recap-row + .recap-row {
      border-top: 1px dashed #f0d5d5;
    }

    .recap-label {
      color: #6b7280;
      font-size: 0.85rem;
    }

    .recap-value {
      font-weight: 600;
      color: #8b2e2e;
      font-size: 0.9rem;
      text-align: right;
    }

    /* ===== Footer ===== */
    .dialog-footer {
      display: flex;
      justify-content: flex-end;
      gap: 0.75rem;
      padding: 1rem 1.5rem;
      border-top: 1px solid #f3f4f6;
      background: #fafafa;
      flex-shrink: 0;
    }

    .cancel-btn {
      color: #6b7280 !important;
    }

    .confirm-btn {
      background: #8b2e2e !important;
      color: #fff !important;
      padding: 0 1.5rem !important;
    }

    .confirm-btn:disabled {
      background: #d1d5db !important;
      color: #9ca3af !important;
    }

    @media (max-width: 768px) {
      .campaign-dialog {
        width: 100%;
      }

      .row-2,
      .send-options {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class CampaignConfigDialogComponent {
  campaignName: string = '';
  emailSubject: string = '';
  campaignType: string = 'newsletter';
  emailContent: string = '';
  sendOption: string = 'draft';
  scheduledDate: Date | null = null;
  scheduledTime: string = '09:00';
  today = new Date();

  campaignTypes = [
    { value: 'newsletter', label: 'Newsletter', icon: 'article' },
    { value: 'promotional', label: 'Promotion', icon: 'local_offer' },
    { value: 'welcome', label: 'Bienvenue', icon: 'waving_hand' },
    { value: 'transactional', label: 'Transactionnel', icon: 'receipt' },
    { value: 'abandoned_cart', label: 'Panier abandonné', icon: 'shopping_cart' }
  ];

  constructor(
    public dialogRef: MatDialogRef<CampaignConfigDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DialogData
  ) {
    if (data.campaign) {
      this.campaignName = data.campaign.name;
      this.emailSubject = this.toFriendly(data.campaign.subject || '');
      this.campaignType = data.campaign.type || 'newsletter';
      this.emailContent = this.toFriendly((data.campaign.content || '').replace(/<br\s*\/?>/gi, '\n'));
    }
  }

  /* [Prénom] côté interface ↔ {{first_name}} côté technique */
  private toFriendly(text: string): string {
    return text.replace(/{{\s*first_name\s*}}/g, '[Prénom]').replace(/{{\s*last_name\s*}}/g, '[Nom]');
  }

  private toTechnical(text: string): string {
    return text.replace(/\[Prénom\]/gi, '{{first_name}}').replace(/\[Nom\]/gi, '{{last_name}}');
  }

  getTypeIcon(): string {
    return this.campaignTypes.find(t => t.value === this.campaignType)?.icon || 'email';
  }

  getTypeLabel(): string {
    return this.campaignTypes.find(t => t.value === this.campaignType)?.label || 'Campagne';
  }

  getPreview(text: string): string {
    return (text || '')
      .replace(/\[Prénom\]/gi, 'Awa')
      .replace(/\[Nom\]/gi, 'Diallo')
      .replace(/{{\s*first_name\s*}}/g, 'Awa')
      .replace(/{{\s*last_name\s*}}/g, 'Diallo')
      .replace(/\n/g, '<br>');
  }

  getSubjectPreview(): string {
    return this.getPreview(this.emailSubject) || "(Objet de l'email)";
  }

  getSendLabel(): string {
    if (this.sendOption === 'now') return 'Immédiat';
    if (this.sendOption === 'scheduled') {
      if (!this.scheduledDate) return 'Programmé — choisir une date';
      const d = new Date(this.scheduledDate).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' });
      return `Programmé le ${d} à ${this.scheduledTime}`;
    }
    return 'Brouillon';
  }

  isValid(): boolean {
    if (!this.campaignName || !this.emailSubject || !this.emailContent) return false;
    if (this.sendOption === 'scheduled' && !this.scheduledDate) return false;
    return true;
  }

  getConfirmButtonText(): string {
    switch (this.sendOption) {
      case 'now': return 'Envoyer maintenant';
      case 'scheduled': return 'Programmer';
      case 'draft': return 'Sauvegarder';
      default: return 'Confirmer';
    }
  }

  onCancel(): void {
    this.dialogRef.close();
  }

  onConfirm(): void {
    if (this.isValid()) {
      this.dialogRef.close({
        name: this.campaignName,
        subject: this.toTechnical(this.emailSubject),
        type: this.campaignType,
        content: this.toTechnical(this.emailContent).replace(/\n/g, '<br>'),
        sendOption: this.sendOption,
        scheduledDate: this.scheduledDate,
        scheduledTime: this.scheduledTime
      });
    }
  }
}
