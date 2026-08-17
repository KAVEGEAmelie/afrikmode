import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';

export interface UserDialogData {
  user?: any;
  mode: 'add' | 'edit' | 'view';
}

@Component({
  selector: 'app-user-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatDatepickerModule,
    MatNativeDateModule
  ],
  template: `
    <div class="user-dialog">
      <div class="dialog-hero">
        <div class="hero-icon">
          <mat-icon>{{ dialogIcon }}</mat-icon>
        </div>
        <div class="hero-text">
          <h2 mat-dialog-title>{{ dialogTitle }}</h2>
          <p class="hero-subtitle">{{ dialogSubtitle }}</p>
        </div>
        <button mat-icon-button type="button" class="hero-close" (click)="onCancel()" aria-label="Fermer">
          <mat-icon>close</mat-icon>
        </button>
      </div>

      <form [formGroup]="userForm" (ngSubmit)="onSubmit()">
        <mat-dialog-content class="dialog-content">

          <div class="form-section">
            <div class="section-header">
              <mat-icon>badge</mat-icon>
              <span>Identité</span>
            </div>
            <div class="form-row">
              <mat-form-field appearance="outline" class="form-field">
                <mat-label>Prénom</mat-label>
                <input matInput formControlName="firstName" [readonly]="isViewMode">
                <mat-error *ngIf="userForm.get('firstName')?.hasError('required')">
                  Le prénom est requis
                </mat-error>
              </mat-form-field>

              <mat-form-field appearance="outline" class="form-field">
                <mat-label>Nom</mat-label>
                <input matInput formControlName="lastName" [readonly]="isViewMode">
                <mat-error *ngIf="userForm.get('lastName')?.hasError('required')">
                  Le nom est requis
                </mat-error>
              </mat-form-field>
            </div>

            <div class="form-row">
              <mat-form-field appearance="outline" class="form-field">
                <mat-label>Email</mat-label>
                <input matInput type="email" formControlName="email" [readonly]="isViewMode">
                <mat-icon matSuffix>alternate_email</mat-icon>
                <mat-error *ngIf="userForm.get('email')?.hasError('required')">
                  L'email est requis
                </mat-error>
                <mat-error *ngIf="userForm.get('email')?.hasError('email')">
                  Format d'email invalide
                </mat-error>
              </mat-form-field>

              <mat-form-field appearance="outline" class="form-field">
                <mat-label>Téléphone</mat-label>
                <input matInput formControlName="phone" [readonly]="isViewMode" placeholder="+228 90 00 00 00">
                <mat-icon matSuffix>call</mat-icon>
              </mat-form-field>
            </div>
          </div>

          <div class="form-section">
            <div class="section-header">
              <mat-icon>admin_panel_settings</mat-icon>
              <span>Accès et rôle</span>
            </div>
            <div class="form-row">
              <mat-form-field appearance="outline" class="form-field">
                <mat-label>Rôle</mat-label>
                <mat-select formControlName="role">
                  <mat-option value="customer">Client</mat-option>
                  <mat-option value="vendor">Vendeur</mat-option>
                  <mat-option value="admin">Admin</mat-option>
                </mat-select>
              </mat-form-field>

              <mat-form-field appearance="outline" class="form-field">
                <mat-label>Statut</mat-label>
                <mat-select formControlName="status">
                  <mat-option value="active">Actif</mat-option>
                  <mat-option value="inactive">Inactif</mat-option>
                  <mat-option value="suspended">Suspendu</mat-option>
                </mat-select>
              </mat-form-field>
            </div>
          </div>

          <div class="form-section" *ngIf="!isViewMode">
            <div class="section-header">
              <mat-icon>lock</mat-icon>
              <span>Sécurité</span>
              <span class="section-hint" *ngIf="isEditMode">Laissez vide pour conserver le mot de passe actuel</span>
            </div>
            <div class="form-row">
              <mat-form-field appearance="outline" class="form-field">
                <mat-label>Mot de passe</mat-label>
                <input matInput [type]="hidePassword ? 'password' : 'text'" formControlName="password">
                <button mat-icon-button matSuffix type="button" (click)="hidePassword = !hidePassword" tabindex="-1">
                  <mat-icon>{{ hidePassword ? 'visibility_off' : 'visibility' }}</mat-icon>
                </button>
                <mat-error *ngIf="userForm.get('password')?.hasError('minlength')">
                  Le mot de passe doit contenir au moins 6 caractères
                </mat-error>
              </mat-form-field>

              <mat-form-field appearance="outline" class="form-field">
                <mat-label>Confirmer le mot de passe</mat-label>
                <input matInput [type]="hidePassword ? 'password' : 'text'" formControlName="confirmPassword">
                <mat-error *ngIf="userForm.get('confirmPassword')?.hasError('mismatch')">
                  Les mots de passe ne correspondent pas
                </mat-error>
              </mat-form-field>
            </div>
          </div>

          <div class="form-section">
            <div class="section-header">
              <mat-icon>home</mat-icon>
              <span>Adresse</span>
            </div>
            <div class="form-row">
              <mat-form-field appearance="outline" class="form-field">
                <mat-label>Adresse</mat-label>
                <textarea matInput formControlName="address" rows="2" [readonly]="isViewMode"
                          placeholder="Rue, ville, pays"></textarea>
              </mat-form-field>
            </div>
          </div>

          <div class="form-section" *ngIf="isViewMode">
            <div class="section-header">
              <mat-icon>history</mat-icon>
              <span>Activité</span>
            </div>
            <div class="form-row">
              <mat-form-field appearance="outline" class="form-field">
                <mat-label>Date d'inscription</mat-label>
                <input matInput [value]="userForm.get('createdAt')?.value | date:'dd/MM/yyyy'" readonly>
              </mat-form-field>

              <mat-form-field appearance="outline" class="form-field">
                <mat-label>Dernière connexion</mat-label>
                <input matInput [value]="userForm.get('lastLogin')?.value | date:'dd/MM/yyyy HH:mm'" readonly>
              </mat-form-field>
            </div>
          </div>
        </mat-dialog-content>

        <mat-dialog-actions align="end">
          <button mat-button type="button" (click)="onCancel()">
            {{ isViewMode ? 'Fermer' : 'Annuler' }}
          </button>
          <button mat-raised-button color="primary" type="submit"
                  [disabled]="!userForm.valid || isViewMode"
                  *ngIf="!isViewMode">
            <mat-icon>{{ isEditMode ? 'save' : 'person_add' }}</mat-icon>
            {{ isEditMode ? 'Enregistrer les modifications' : "Créer l'utilisateur" }}
          </button>
        </mat-dialog-actions>
      </form>
    </div>
  `,
  styles: [`
    .user-dialog {
      min-width: 640px;
      max-width: 820px;
    }

    .dialog-hero {
      display: flex;
      align-items: center;
      gap: 16px;
      padding: 24px 28px;
      margin: -24px -24px 0;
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
      padding: 28px 28px 8px !important;
    }

    .form-section {
      margin-bottom: 26px;

      &:last-child { margin-bottom: 8px; }
    }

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

      span:first-of-type {
        font-size: 14px;
        font-weight: 700;
        text-transform: uppercase;
        letter-spacing: 0.8px;
        color: #8B2E2E;
      }

      .section-hint {
        margin-left: auto;
        font-size: 12.5px;
        font-weight: 400;
        text-transform: none;
        letter-spacing: 0;
        color: #9a8a80;
        font-style: italic;
      }
    }

    .form-row {
      display: flex;
      gap: 16px;
      margin-bottom: 4px;

      .form-field {
        flex: 1;
      }
    }

    .form-field {
      width: 100%;
    }

    mat-dialog-actions {
      padding: 16px 28px 20px;
      margin: 0;
      border-top: 1px solid #F3E6DD;
      background: #FDFAF7;

      button {
        margin-left: 10px;
        min-width: 120px;
      }
    }

    textarea {
      resize: vertical;
      min-height: 48px;
    }

    @media (max-width: 768px) {
      .user-dialog {
        min-width: 90vw;
        max-width: 95vw;
      }

      .dialog-hero {
        padding: 18px 20px;
      }

      .form-row {
        flex-direction: column;
        gap: 8px;
      }

      .dialog-content {
        padding: 20px 16px 8px !important;
      }

      mat-dialog-actions {
        padding: 16px;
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
export class UserDialogComponent implements OnInit {
  userForm: FormGroup;
  isEditMode = false;
  isViewMode = false;
  hidePassword = true;

  constructor(
    private fb: FormBuilder,
    private dialogRef: MatDialogRef<UserDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: UserDialogData
  ) {
    this.isEditMode = data.mode === 'edit';
    this.isViewMode = data.mode === 'view';
    
    this.userForm = this.fb.group({
      firstName: ['', [Validators.required, Validators.minLength(2)]],
      lastName: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      phone: [''],
      role: ['customer', Validators.required],
      status: ['active', Validators.required],
      password: ['', this.isEditMode ? [] : [Validators.required, Validators.minLength(6)]],
      confirmPassword: [''],
      address: [''],
      createdAt: [new Date()],
      lastLogin: [null]
    }, { validators: this.passwordMatchValidator });
  }

  ngOnInit(): void {
    if (this.data.user) {
      this.userForm.patchValue({
        ...this.data.user,
        password: '',
        confirmPassword: ''
      });
    }
    
    // Désactiver tous les champs si en mode view
    if (this.isViewMode) {
      this.userForm.disable();
    }
  }

  get dialogTitle(): string {
    switch (this.data.mode) {
      case 'add': return 'Ajouter un utilisateur';
      case 'edit': return 'Modifier l\'utilisateur';
      case 'view': return 'Détails de l\'utilisateur';
      default: return 'Utilisateur';
    }
  }

  get dialogIcon(): string {
    switch (this.data.mode) {
      case 'add': return 'person_add';
      case 'edit': return 'edit';
      case 'view': return 'visibility';
      default: return 'person';
    }
  }

  get dialogSubtitle(): string {
    switch (this.data.mode) {
      case 'add': return 'Créez un compte et attribuez-lui un rôle';
      case 'edit': return 'Modifiez les informations et les accès de ce compte';
      case 'view': return 'Consultation des informations du compte';
      default: return '';
    }
  }

  passwordMatchValidator(form: FormGroup) {
    const password = form.get('password');
    const confirmPassword = form.get('confirmPassword');
    
    if (password && confirmPassword && password.value !== confirmPassword.value) {
      confirmPassword.setErrors({ mismatch: true });
      return { mismatch: true };
    }
    return null;
  }

  onSubmit(): void {
    if (this.userForm.valid) {
      const formValue = { ...this.userForm.value };
      
      // Supprimer les champs vides pour l'édition
      if (this.isEditMode && !formValue.password) {
        delete formValue.password;
        delete formValue.confirmPassword;
      }
      
      this.dialogRef.close({
        action: this.data.mode,
        user: formValue
      });
    }
  }

  onCancel(): void {
    this.dialogRef.close();
  }
}
