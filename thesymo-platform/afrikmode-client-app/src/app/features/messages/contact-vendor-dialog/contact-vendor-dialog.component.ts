import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { MessagingService } from '../../../core/services/messaging.service';

@Component({
  selector: 'app-contact-vendor-dialog',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatDialogModule
  ],
  templateUrl: './contact-vendor-dialog.component.html',
  styleUrls: ['./contact-vendor-dialog.component.scss']
})
export class ContactVendorDialogComponent {
  message = '';
  isSending = false;
  error = '';

  constructor(
    public dialogRef: MatDialogRef<ContactVendorDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: {
      vendorId: string;
      productId?: string;
      vendorName?: string;
    },
    private messagingService: MessagingService
  ) {}

  sendMessage(): void {
    if (!this.message.trim()) {
      this.error = 'Veuillez saisir un message';
      return;
    }

    this.isSending = true;
    this.error = '';

    this.messagingService.startConversation(
      this.data.vendorId,
      this.message.trim(),
      this.data.productId
    ).subscribe({
      next: (response) => {
        this.dialogRef.close({
          conversationId: response.data.id
        });
      },
      error: (error) => {
        console.error('Erreur création conversation:', error);
        this.error = 'Une erreur est survenue. Veuillez réessayer.';
        this.isSending = false;
      }
    });
  }

  cancel(): void {
    this.dialogRef.close();
  }
}
