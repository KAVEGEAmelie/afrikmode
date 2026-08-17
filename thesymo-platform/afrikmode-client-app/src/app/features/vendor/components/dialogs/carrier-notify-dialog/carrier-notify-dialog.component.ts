import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';

export interface CarrierNotifyData {
  carrierName: string;
  phone?: string | null;
  email?: string | null;
  message: string;
}

@Component({
  selector: 'app-carrier-notify-dialog',
  standalone: true,
  imports: [CommonModule, MatDialogModule, MatButtonModule, MatIconModule],
  template: `
    <div class="notify-dialog">
      <div class="dialog-header">
        <div class="header-icon">
          <mat-icon>send</mat-icon>
        </div>
        <div class="header-text">
          <h2>Envoyer les infos au livreur</h2>
          <p>{{ data.carrierName }}</p>
        </div>
      </div>

      <mat-dialog-content>
        <div class="message-preview">{{ data.message }}</div>

        <div class="channels">
          <button class="channel whatsapp" *ngIf="data.phone" (click)="sendWhatsApp()">
            <mat-icon>chat</mat-icon>
            <span>
              <strong>WhatsApp</strong>
              <small>{{ data.phone }}</small>
            </span>
          </button>

          <button class="channel sms" *ngIf="data.phone" (click)="sendSms()">
            <mat-icon>sms</mat-icon>
            <span>
              <strong>SMS</strong>
              <small>{{ data.phone }}</small>
            </span>
          </button>

          <button class="channel email" *ngIf="data.email" (click)="sendEmail()">
            <mat-icon>mail</mat-icon>
            <span>
              <strong>Email</strong>
              <small>{{ data.email }}</small>
            </span>
          </button>

          <button class="channel copy" (click)="copyMessage()">
            <mat-icon>content_copy</mat-icon>
            <span>
              <strong>Copier le message</strong>
              <small>Pour l'envoyer par un autre moyen</small>
            </span>
          </button>
        </div>
      </mat-dialog-content>

      <mat-dialog-actions align="end">
        <button mat-button (click)="dialogRef.close()">Fermer</button>
      </mat-dialog-actions>
    </div>
  `,
  styles: [`
    .notify-dialog {
      width: 420px;
      max-width: 92vw;
      padding: 8px 4px 4px;
    }

    .dialog-header {
      display: flex;
      align-items: center;
      gap: 14px;
      padding: 8px 8px 14px;

      .header-icon {
        width: 44px;
        height: 44px;
        border-radius: 12px;
        display: flex;
        align-items: center;
        justify-content: center;
        background: linear-gradient(135deg, #8b2e2e, #6b1f1f);
        flex-shrink: 0;

        mat-icon { color: #fff; }
      }

      .header-text {
        h2 { margin: 0; font-size: 16px; font-weight: 700; color: #1e293b; }
        p { margin: 2px 0 0; font-size: 12.5px; color: #64748b; }
      }
    }

    mat-dialog-content {
      padding: 0 8px !important;
      margin: 0;
    }

    .message-preview {
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 10px;
      padding: 10px 12px;
      font-size: 12px;
      color: #475569;
      white-space: pre-line;
      max-height: 140px;
      overflow-y: auto;
      margin-bottom: 12px;
    }

    .channels {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }

    .channel {
      display: flex;
      align-items: center;
      gap: 12px;
      width: 100%;
      padding: 10px 14px;
      border-radius: 10px;
      border: 1px solid #e2e8f0;
      background: #fff;
      cursor: pointer;
      text-align: left;
      transition: background 0.15s ease, border-color 0.15s ease;

      span {
        display: flex;
        flex-direction: column;

        strong { font-size: 13.5px; color: #1e293b; }
        small { font-size: 11.5px; color: #64748b; }
      }

      &:hover { background: #f8fafc; }

      &.whatsapp mat-icon { color: #25d366; }
      &.sms mat-icon { color: #2563eb; }
      &.email mat-icon { color: #d97706; }
      &.copy mat-icon { color: #64748b; }
    }

    mat-dialog-actions {
      padding: 12px 8px 8px !important;
      margin: 0;
    }
  `]
})
export class CarrierNotifyDialogComponent {
  constructor(
    public dialogRef: MatDialogRef<CarrierNotifyDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: CarrierNotifyData,
    private snackBar: MatSnackBar
  ) {}

  private get phoneDigits(): string {
    return String(this.data.phone || '').replace(/[^\d]/g, '');
  }

  // Sans les astérisques du format gras WhatsApp
  private get plainMessage(): string {
    return this.data.message.replace(/\*/g, '');
  }

  sendWhatsApp(): void {
    window.open(`https://wa.me/${this.phoneDigits}?text=${encodeURIComponent(this.data.message)}`, '_blank');
    this.dialogRef.close('whatsapp');
  }

  sendSms(): void {
    window.location.href = `sms:${this.data.phone}?body=${encodeURIComponent(this.plainMessage)}`;
    this.dialogRef.close('sms');
  }

  sendEmail(): void {
    const subject = encodeURIComponent('Nouvelle livraison AfrikMode');
    window.location.href = `mailto:${this.data.email}?subject=${subject}&body=${encodeURIComponent(this.plainMessage)}`;
    this.dialogRef.close('email');
  }

  copyMessage(): void {
    navigator.clipboard.writeText(this.plainMessage).then(() => {
      this.snackBar.open('Message copié dans le presse-papiers', 'OK', { duration: 3000 });
    });
  }
}
