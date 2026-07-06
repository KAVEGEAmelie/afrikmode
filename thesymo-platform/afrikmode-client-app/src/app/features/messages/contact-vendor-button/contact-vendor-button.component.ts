import { Component, Input, ViewEncapsulation } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MessagingService } from '../../../core/services/messaging.service';
import { AuthService } from '../../../core/services/auth.service';
import { ContactVendorDialogComponent } from '../contact-vendor-dialog/contact-vendor-dialog.component';

@Component({
  selector: 'app-contact-vendor-button',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule
  ],
  template: `
    <button
      class="contact-vendor-btn"
      (click)="openContactDialog()"
      [disabled]="!isAuthenticated"
    >
      <i class="fas fa-comment"></i>
      Contacter le vendeur
    </button>
  `,
  styles: [`
    :host {
      flex: 1;
      display: flex;
    }
    
    .contact-vendor-btn {
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
      padding: 18px 40px;
      border-radius: 12px;
      font-size: 16px;
      font-weight: 700;
      cursor: pointer;
      transition: all 0.3s ease;
      text-transform: uppercase;
      letter-spacing: 1px;
      background: #3498db;
      color: #fff;
      border: 2px solid #3498db;
    }
    
    .contact-vendor-btn:hover:not(:disabled) {
      background: #2980b9;
      border-color: #2980b9;
      transform: translateY(-2px);
      box-shadow: 0 8px 20px rgba(52, 152, 219, 0.3);
    }
    
    .contact-vendor-btn:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
  `],
  encapsulation: ViewEncapsulation.None
})
export class ContactVendorButtonComponent {
  @Input() vendorId!: string;
  @Input() productId?: string;
  @Input() vendorName?: string;
  
  isAuthenticated = false;

  constructor(
    private messagingService: MessagingService,
    private authService: AuthService,
    private router: Router,
    private dialog: MatDialog
  ) {
    this.authService.isAuthenticated$.subscribe(
      isAuth => this.isAuthenticated = isAuth
    );
  }

  openContactDialog(): void {
    if (!this.isAuthenticated) {
      // Redirect to login
      this.router.navigate(['/login'], {
        queryParams: { returnUrl: this.router.url }
      });
      return;
    }

    const dialogRef = this.dialog.open(ContactVendorDialogComponent, {
      width: '500px',
      data: {
        vendorId: this.vendorId,
        productId: this.productId,
        vendorName: this.vendorName
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result?.conversationId) {
        this.router.navigate(['/messages', result.conversationId]);
      }
    });
  }
}
