import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { AdminUser, UserRoleType, UserStatus } from '../../../core/models/admin-user.model';

export interface UserEditDialogData {
  user: AdminUser;
}

@Component({
  selector: 'app-user-edit-dialog',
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
    MatCheckboxModule
  ],
  template: `
    <div class="user-edit-dialog">
      <div class="dialog-hero">
        <div class="hero-icon">
          <mat-icon>edit</mat-icon>
        </div>
        <div class="hero-text">
          <h2 mat-dialog-title>Modifier l'utilisateur</h2>
          <p class="hero-subtitle">Modifiez les informations et les accès de ce compte</p>
        </div>
        <button mat-icon-button (click)="onClose()" class="hero-close" aria-label="Fermer">
          <mat-icon>close</mat-icon>
        </button>
      </div>

      <mat-dialog-content class="dialog-content">
        <form [formGroup]="userForm" class="user-form">

          <!-- Informations personnelles -->
          <div class="form-section">
            <div class="section-header">
              <mat-icon>badge</mat-icon>
              <span>Informations personnelles</span>
            </div>

            <div class="form-row">
              <mat-form-field appearance="outline" class="form-field">
                <mat-label>Prénom</mat-label>
                <input matInput formControlName="first_name" placeholder="Entrez le prénom">
                <mat-error *ngIf="userForm.get('first_name')?.touched && userForm.get('first_name')?.errors">
                  {{ getErrorMessage('first_name') }}
                </mat-error>
              </mat-form-field>

              <mat-form-field appearance="outline" class="form-field">
                <mat-label>Nom de famille</mat-label>
                <input matInput formControlName="last_name" placeholder="Entrez le nom de famille">
                <mat-error *ngIf="userForm.get('last_name')?.touched && userForm.get('last_name')?.errors">
                  {{ getErrorMessage('last_name') }}
                </mat-error>
              </mat-form-field>
            </div>

            <div class="form-row">
              <mat-form-field appearance="outline" class="form-field">
                <mat-label>Email</mat-label>
                <input matInput type="email" formControlName="email" placeholder="utilisateur@example.com">
                <mat-icon matSuffix>email</mat-icon>
                <mat-error *ngIf="userForm.get('email')?.touched && userForm.get('email')?.errors">
                  {{ getErrorMessage('email') }}
                </mat-error>
              </mat-form-field>

              <mat-form-field appearance="outline" class="form-field">
                <mat-label>Téléphone</mat-label>
                <input matInput formControlName="phone" placeholder="+33 1 23 45 67 89">
                <mat-icon matSuffix>phone</mat-icon>
                <mat-error *ngIf="userForm.get('phone')?.touched && userForm.get('phone')?.errors">
                  {{ getErrorMessage('phone') }}
                </mat-error>
              </mat-form-field>
            </div>
          </div>

          <!-- Permissions et statut -->
          <div class="form-section">
            <div class="section-header">
              <mat-icon>admin_panel_settings</mat-icon>
              <span>Permissions et statut</span>
            </div>

            <div class="form-row">
              <mat-form-field appearance="outline" class="form-field">
                <mat-label>Rôle</mat-label>
                <mat-select formControlName="role">
                  <mat-option *ngFor="let role of roles" [value]="role.value">
                    {{ role.label }}
                  </mat-option>
                </mat-select>
                <mat-error *ngIf="userForm.get('role')?.touched && userForm.get('role')?.errors">
                  {{ getErrorMessage('role') }}
                </mat-error>
              </mat-form-field>

              <mat-form-field appearance="outline" class="form-field">
                <mat-label>Statut</mat-label>
                <mat-select formControlName="status">
                  <mat-option *ngFor="let status of statuses" [value]="status.value">
                    {{ status.label }}
                  </mat-option>
                </mat-select>
                <mat-error *ngIf="userForm.get('status')?.touched && userForm.get('status')?.errors">
                  {{ getErrorMessage('status') }}
                </mat-error>
              </mat-form-field>
            </div>

            <div class="checkbox-row">
              <mat-checkbox formControlName="is_verified">
                Email vérifié
              </mat-checkbox>

              <mat-checkbox formControlName="two_factor_enabled">
                Authentification à deux facteurs
              </mat-checkbox>
            </div>
          </div>

          <!-- Notes administrateur -->
          <div class="form-section">
            <div class="section-header">
              <mat-icon>sticky_note_2</mat-icon>
              <span>Notes administrateur</span>
            </div>

            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Notes (optionnel)</mat-label>
              <textarea matInput
                        formControlName="admin_notes"
                        placeholder="Notes internes sur cet utilisateur..."
                        rows="4">
              </textarea>
            </mat-form-field>
          </div>

        </form>
      </mat-dialog-content>

      <mat-dialog-actions align="end">
        <button mat-button (click)="onClose()">
          Annuler
        </button>
        <button mat-raised-button color="primary" (click)="onSave()" [disabled]="!userForm.valid">
          <mat-icon>save</mat-icon>
          Enregistrer les modifications
        </button>
      </mat-dialog-actions>
    </div>
  `,
  styles: [`
    .user-edit-dialog {
      min-width: 650px;
      max-width: 800px;
    }

    .dialog-hero {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 24px 28px;
      margin: -24px -24px 24px;
      background: linear-gradient(120deg, #8B2E2E 0%, #A63A2B 60%, #D9744F 100%);
      color: #fff;

      .hero-icon {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 52px;
        height: 52px;
        border-radius: 14px;
        background: rgba(255, 255, 255, 0.18);
        flex-shrink: 0;

        mat-icon {
          font-size: 28px;
          width: 28px;
          height: 28px;
          color: #fff;
        }
      }

      .hero-text {
        flex: 1;
        min-width: 0;

        h2 {
          margin: 0;
          padding: 0;
          font-size: 21px;
          font-weight: 700;
          color: #fff;
          letter-spacing: 0.2px;

          &::before { display: none; }
        }

        .hero-subtitle {
          margin: 4px 0 0;
          font-size: 13.5px;
          color: rgba(255, 255, 255, 0.85);
        }
      }

      .hero-close {
        color: rgba(255, 255, 255, 0.9);
        flex-shrink: 0;
      }
    }

    .dialog-content {
      max-height: 65vh;
      overflow-y: auto;
      padding: 0 4px;
    }

    .user-form {
      display: flex;
      flex-direction: column;
      gap: 24px;
    }

    .form-section {
      .section-header {
        display: flex;
        align-items: center;
        gap: 10px;
        margin-bottom: 16px;
        padding-bottom: 10px;
        border-bottom: 1px solid #F3E6DD;

        mat-icon {
          font-size: 20px;
          width: 20px;
          height: 20px;
          color: #D9744F;
        }

        span {
          font-size: 14px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.8px;
          color: #8B2E2E;
        }
      }
    }

    .form-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
      margin-bottom: 8px;
    }

    .form-field {
      width: 100%;
    }

    .full-width {
      width: 100%;
    }

    .checkbox-row {
      display: flex;
      gap: 24px;
      margin-top: 12px;

      mat-checkbox {
        flex: 1;
      }
    }

    mat-dialog-actions {
      padding: 16px 0 0 0;
      margin: 0;
      border-top: 1px solid #F3E6DD;

      button {
        margin-left: 10px;
        min-width: 120px;
      }
    }

    @media (max-width: 768px) {
      .user-edit-dialog {
        min-width: 95vw;
        max-width: 95vw;
      }

      .form-row {
        grid-template-columns: 1fr;
      }

      .checkbox-row {
        flex-direction: column;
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
export class UserEditDialogComponent implements OnInit {
  userForm!: FormGroup;

  roles: {value: UserRoleType, label: string}[] = [
    { value: 'customer', label: 'Client' },
    { value: 'vendor', label: 'Vendeur' },
    { value: 'admin', label: 'Administrateur' }
  ];

  statuses: {value: UserStatus, label: string}[] = [
    { value: 'active', label: 'Actif' },
    { value: 'inactive', label: 'Inactif' },
    { value: 'suspended', label: 'Suspendu' },
    { value: 'banned', label: 'Banni' }
  ];

  constructor(
    private dialogRef: MatDialogRef<UserEditDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: UserEditDialogData,
    private fb: FormBuilder
  ) {
    this.initializeForm();
  }

  ngOnInit() {
    if (this.data.user) {
      this.userForm.patchValue(this.data.user);
    }
  }

  initializeForm() {
    this.userForm = this.fb.group({
      first_name: ['', [Validators.required, Validators.minLength(2)]],
      last_name: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', [Validators.pattern(/^[0-9+\-\s()]+$/)]],
      role: ['customer', Validators.required],
      status: ['active', Validators.required],
      is_verified: [false],
      two_factor_enabled: [false],
      admin_notes: ['']
    });
  }

  getErrorMessage(fieldName: string): string {
    const control = this.userForm.get(fieldName);
    if (control?.hasError('required')) {
      return 'Ce champ est requis';
    }
    if (control?.hasError('email')) {
      return 'Email invalide';
    }
    if (control?.hasError('minlength')) {
      return 'Minimum 2 caractères requis';
    }
    if (control?.hasError('pattern')) {
      return 'Format invalide';
    }
    return '';
  }

  onSave(): void {
    if (this.userForm.valid) {
      this.dialogRef.close(this.userForm.value);
    }
  }

  onClose(): void {
    this.dialogRef.close();
  }
}
