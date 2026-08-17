import { Component, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';

export interface ConfirmDialogData {
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  type?: 'warning' | 'danger' | 'info';
  icon?: string;
}

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule,
    MatIconModule
  ],
  template: `
    <div class="confirm-dialog">
      <div class="dialog-header" [ngClass]="iconClass">
        <div class="icon-container">
          <mat-icon>{{ dialogIcon }}</mat-icon>
        </div>
        <h2 mat-dialog-title>{{ data.title }}</h2>
      </div>

      <mat-dialog-content class="dialog-content">
        <p>{{ data.message }}</p>
      </mat-dialog-content>

      <mat-dialog-actions align="end">
        <button mat-button (click)="onCancel()">
          {{ data.cancelText || 'Annuler' }}
        </button>
        <button mat-raised-button 
                [color]="buttonColor" 
                (click)="onConfirm()">
          <mat-icon>{{ confirmIcon }}</mat-icon>
          {{ data.confirmText || 'Confirmer' }}
        </button>
      </mat-dialog-actions>
    </div>
  `,
  styles: [`
    .confirm-dialog {
      min-width: 400px;
      max-width: 500px;
    }

    .dialog-header {
      display: flex;
      align-items: center;
      gap: 16px;
      margin-bottom: 24px;
      padding: 16px;
      border-radius: 14px;
      background: linear-gradient(120deg, #8B2E2E 0%, #A63A2B 60%, #D9744F 100%);

      h2 {
        margin: 0;
        font-size: 20px;
        font-weight: 600;
        color: #fff;
      }

      &.warning {
        background: linear-gradient(120deg, #92400e 0%, #d97706 100%);
      }

      &.danger {
        background: linear-gradient(120deg, #7f1d1d 0%, #b91c1c 100%);
      }
    }

    .icon-container {
      width: 48px;
      height: 48px;
      border-radius: 12px;
      background: rgba(255, 255, 255, 0.18);
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;

      mat-icon {
        font-size: 24px;
        width: 24px;
        height: 24px;
        color: white;
      }
    }

    .dialog-content {
      padding: 0 0 24px 0;

      p {
        margin: 0;
        font-size: 16px;
        line-height: 1.5;
        color: #666;
      }
    }

    mat-dialog-actions {
      padding: 16px 0 0 0;
      margin: 0;
      border-top: 1px solid #F3E6DD;

      button {
        margin-left: 8px;
        min-width: 100px;
      }
    }

    @media (max-width: 768px) {
      .confirm-dialog {
        min-width: 90vw;
        max-width: 95vw;
      }

      .dialog-header {
        flex-direction: column;
        text-align: center;
        gap: 12px;
      }

      mat-dialog-actions {
        flex-direction: column-reverse;
        gap: 8px;

        button {
          margin: 0;
          width: 100%;
        }
      }
    }
  `]
})
export class ConfirmDialogComponent {
  constructor(
    private dialogRef: MatDialogRef<ConfirmDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: ConfirmDialogData
  ) {}

  get dialogIcon(): string {
    return this.data.icon || this.getDefaultIcon();
  }

  get iconClass(): string {
    return this.data.type || 'info';
  }

  get buttonColor(): string {
    switch (this.data.type) {
      case 'danger': return 'warn';
      case 'warning': return 'accent';
      default: return 'primary';
    }
  }

  get confirmIcon(): string {
    switch (this.data.type) {
      case 'danger': return 'delete';
      case 'warning': return 'warning';
      default: return 'check';
    }
  }

  private getDefaultIcon(): string {
    switch (this.data.type) {
      case 'danger': return 'error';
      case 'warning': return 'warning';
      default: return 'info';
    }
  }

  onConfirm(): void {
    this.dialogRef.close(true);
  }

  onCancel(): void {
    this.dialogRef.close(false);
  }
}
