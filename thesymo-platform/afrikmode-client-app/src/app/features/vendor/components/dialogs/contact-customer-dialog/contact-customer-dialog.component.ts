import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatChipsModule } from '@angular/material/chips';

export interface ContactCustomerData {
  customer: {
    name: string;
    email: string;
    phone: string;
  };
  orderNumber: string;
  orderId: string;
}

@Component({
  selector: 'app-contact-customer-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatChipsModule
  ],
  template: `
    <div class="contact-customer-dialog">
      <h2 mat-dialog-title>
        <mat-icon>email</mat-icon>
        Contacter le Client
      </h2>

      <mat-dialog-content>
        <!-- Info client -->
        <div class="customer-info-card">
          <div class="info-row">
            <mat-icon>person</mat-icon>
            <span>{{ data.customer.name }}</span>
          </div>
          <div class="info-row">
            <mat-icon>email</mat-icon>
            <span>{{ data.customer.email }}</span>
          </div>
          @if (data.customer.phone) {
            <div class="info-row">
              <mat-icon>phone</mat-icon>
              <span>{{ data.customer.phone }}</span>
            </div>
          }
          <div class="info-row">
            <mat-icon>shopping_bag</mat-icon>
            <span>Commande : <strong>{{ data.orderNumber }}</strong></span>
          </div>
        </div>

        <form [formGroup]="contactForm">
          <!-- Moyen de contact -->
          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Moyen de contact</mat-label>
            <mat-select formControlName="contactMethod">
              <mat-option value="email">Email</mat-option>
              <mat-option value="phone">Téléphone</mat-option>
              <mat-option value="sms">SMS</mat-option>
              <mat-option value="whatsapp">WhatsApp</mat-option>
            </mat-select>
            <mat-icon matPrefix>contact_phone</mat-icon>
          </mat-form-field>

          <!-- Sujet -->
          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Sujet</mat-label>
            <mat-select formControlName="subject">
              <mat-option value="order_update">Mise à jour de commande</mat-option>
              <mat-option value="delivery_info">Information de livraison</mat-option>
              <mat-option value="payment_issue">Problème de paiement</mat-option>
              <mat-option value="product_question">Question sur le produit</mat-option>
              <mat-option value="feedback">Demande d'avis</mat-option>
              <mat-option value="other">Autre</mat-option>
            </mat-select>
            <mat-icon matPrefix>subject</mat-icon>
          </mat-form-field>

          <!-- Message -->
          <mat-form-field appearance="outline" class="full-width">
            <mat-label>Message</mat-label>
            <textarea 
              matInput 
              formControlName="message"
              rows="6"
              placeholder="Rédigez votre message au client..."
              [required]="true"></textarea>
            <mat-icon matPrefix>message</mat-icon>
            @if (contactForm.get('message')?.hasError('required')) {
              <mat-error>Le message est requis</mat-error>
            }
          </mat-form-field>

          <!-- Templates de messages -->
          <div class="message-templates">
            <p class="templates-label">
              <mat-icon>lightbulb</mat-icon>
              Modèles rapides :
            </p>
            <mat-chip-listbox (change)="useTemplate($event)">
              <mat-chip-option value="order_confirmed">
                Commande confirmée
              </mat-chip-option>
              <mat-chip-option value="shipped">
                Commande expédiée
              </mat-chip-option>
              <mat-chip-option value="delivered">
                Commande livrée
              </mat-chip-option>
              <mat-chip-option value="delay">
                Retard de livraison
              </mat-chip-option>
            </mat-chip-listbox>
          </div>
        </form>

        @if (errorMessage) {
          <div class="error-message">
            <mat-icon>error</mat-icon>
            {{ errorMessage }}
          </div>
        }
      </mat-dialog-content>

      <mat-dialog-actions align="end">
        <button mat-button (click)="cancel()">Annuler</button>
        <button 
          mat-raised-button 
          color="primary" 
          [disabled]="!contactForm.valid || isSubmitting"
          (click)="submit()">
          <mat-icon>send</mat-icon>
          {{ isSubmitting ? 'Envoi...' : 'Envoyer' }}
        </button>
      </mat-dialog-actions>
    </div>
  `,
  styles: [`
    .contact-customer-dialog {
      min-width: 550px;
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
      max-height: 70vh;
      overflow-y: auto;
    }

    .customer-info-card {
      background: #f5f7fa;
      padding: 16px;
      border-radius: 8px;
      margin-bottom: 24px;
    }

    .info-row {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 8px;
      font-size: 14px;
      color: #333;
    }

    .info-row:last-child {
      margin-bottom: 0;
    }

    .info-row mat-icon {
      font-size: 20px;
      width: 20px;
      height: 20px;
      color: #666;
    }

    .info-row strong {
      color: #1976d2;
    }

    form {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .full-width {
      width: 100%;
    }

    mat-form-field {
      margin-bottom: 8px;
    }

    .message-templates {
      margin-top: 8px;
    }

    .templates-label {
      display: flex;
      align-items: center;
      gap: 8px;
      margin: 0 0 12px 0;
      font-size: 13px;
      font-weight: 500;
      color: #666;
    }

    .templates-label mat-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
    }

    mat-chip-listbox {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
    }

    mat-chip-option {
      font-size: 12px;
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
export class ContactCustomerDialogComponent {
  contactForm: FormGroup;
  isSubmitting = false;
  errorMessage = '';
  private templates: Record<string, string> = {};

  constructor(
    private fb: FormBuilder,
    public dialogRef: MatDialogRef<ContactCustomerDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: ContactCustomerData
  ) {
    // Initialiser les templates après avoir reçu les données
    this.templates = {
      order_confirmed: `Bonjour,\n\nVotre commande ${this.data.orderNumber} a été confirmée et est en cours de préparation.\n\nNous vous tiendrons informé(e) de son expédition.\n\nCordialement,`,
      shipped: `Bonjour,\n\nVotre commande ${this.data.orderNumber} a été expédiée.\n\nVous recevrez un email avec le numéro de suivi sous peu.\n\nCordialement,`,
      delivered: `Bonjour,\n\nVotre commande ${this.data.orderNumber} a été livrée.\n\nNous espérons que vous êtes satisfait(e) de votre achat. N'hésitez pas à nous laisser un avis.\n\nCordialement,`,
      delay: `Bonjour,\n\nNous vous informons d'un léger retard concernant votre commande ${this.data.orderNumber}.\n\nNous mettons tout en œuvre pour vous livrer dans les meilleurs délais.\n\nToutes nos excuses pour ce désagrément.\n\nCordialement,`
    };

    this.contactForm = this.fb.group({
      contactMethod: ['email', Validators.required],
      subject: ['order_update', Validators.required],
      message: ['', [Validators.required, Validators.minLength(10)]]
    });
  }

  useTemplate(event: any): void {
    const templateKey = event.value as keyof typeof this.templates;
    if (templateKey && this.templates[templateKey]) {
      this.contactForm.patchValue({
        message: this.templates[templateKey]
      });
    }
  }

  cancel(): void {
    this.dialogRef.close();
  }

  submit(): void {
    if (this.contactForm.valid) {
      this.isSubmitting = true;
      this.errorMessage = '';
      
      const result = {
        ...this.contactForm.value,
        orderId: this.data.orderId,
        customer: this.data.customer
      };

      this.dialogRef.close(result);
    }
  }
}
