// src/app/features/profile/components/security/security.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule, NgIf, NgFor } from '@angular/common';
import { ReactiveFormsModule, FormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AuthService } from '../../../../core/services/auth.service';
import { UserService } from '../../../../core/services/user.service';
import { ToastService } from '../../../../core/services/toast.service';

@Component({
  selector: 'app-security',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, NgIf, NgFor],
  templateUrl: './security.component.html',
  styleUrls: ['./security.component.scss']
})
export class SecurityComponent implements OnInit {
  
  passwordForm: FormGroup;
  isChangingPassword = false;
  twoFactorEnabled = false;
  isLoadingTwoFactor = false;

  // 2FA setup
  showTwoFactorSetup = false;
  twoFactorQrCode = '';
  twoFactorSecret = '';
  twoFactorVerifyCode = '';
  isVerifying2FA = false;
  showDisable2FA = false;
  disable2FAPassword = '';
  isDisabling2FA = false;

  // Sessions
  loginHistory: any[] = [];
  isLoadingSessions = false;
  isRevokingSession = false;
  isRevokingAll = false;

  successMessage = '';
  errorMessage = '';

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private userService: UserService,
    private toastService: ToastService
  ) {
    this.passwordForm = this.fb.group({
      currentPassword: ['', Validators.required],
      newPassword: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', Validators.required]
    }, { validators: this.passwordMatchValidator });
  }

  passwordMatchValidator(form: any) {
    const newPassword = form.get('newPassword');
    const confirmPassword = form.get('confirmPassword');
    
    if (newPassword && confirmPassword && newPassword.value !== confirmPassword.value) {
      confirmPassword.setErrors({ passwordMismatch: true });
      return { passwordMismatch: true };
    }
    
    return null;
  }

  ngOnInit(): void {
    this.loadUserSecurityInfo();
    this.loadSessions();
  }

  private loadUserSecurityInfo(): void {
    this.userService.getProfile().subscribe({
      next: (response) => {
        const user = response.data || response;
        this.twoFactorEnabled = user.two_factor_enabled || user.twoFactorEnabled || false;
      },
      error: () => {
        // on continue sans les infos 2FA
      }
    });
  }

  private loadSessions(): void {
    this.isLoadingSessions = true;
    this.userService.getSessions().subscribe({
      next: (sessions) => {
        this.loginHistory = Array.isArray(sessions) ? sessions : [];
        this.isLoadingSessions = false;
      },
      error: () => {
        this.loginHistory = [];
        this.isLoadingSessions = false;
      }
    });
  }

  changePassword(): void {
    if (!this.passwordForm.valid) return;

    this.isChangingPassword = true;
    this.errorMessage = '';
    this.successMessage = '';

    const { currentPassword, newPassword, confirmPassword } = this.passwordForm.value;

    this.authService.changePassword({
      current_password: currentPassword,
      new_password: newPassword,
      new_password_confirmation: confirmPassword
    }).subscribe({
      next: () => {
        this.isChangingPassword = false;
        this.passwordForm.reset();
        this.successMessage = 'Mot de passe changé avec succès !';
        this.toastService.success('Mot de passe changé avec succès !');
        setTimeout(() => this.successMessage = '', 4000);
      },
      error: (error) => {
        this.isChangingPassword = false;
        const msg = error?.error?.message || 'Erreur lors du changement de mot de passe';
        this.errorMessage = msg;
        this.toastService.error(msg);
        setTimeout(() => this.errorMessage = '', 4000);
      }
    });
  }

  toggleTwoFactor(): void {
    if (this.twoFactorEnabled) {
      this.showDisable2FA = true;
    } else {
      this.setupTwoFactor();
    }
  }

  setupTwoFactor(): void {
    this.isLoadingTwoFactor = true;
    this.authService.setup2FA().subscribe({
      next: (response) => {
        this.isLoadingTwoFactor = false;
        this.twoFactorQrCode = response.qr_code || '';
        this.twoFactorSecret = response.secret || '';
        this.showTwoFactorSetup = true;
      },
      error: (error) => {
        this.isLoadingTwoFactor = false;
        const msg = error?.error?.message || 'Erreur lors de la configuration 2FA';
        this.toastService.error(msg);
      }
    });
  }

  verifyTwoFactorSetup(): void {
    if (!this.twoFactorVerifyCode || this.twoFactorVerifyCode.length !== 6) {
      this.toastService.error('Veuillez entrer un code à 6 chiffres');
      return;
    }
    this.isVerifying2FA = true;
    this.authService.verify2FA({ code: this.twoFactorVerifyCode }).subscribe({
      next: () => {
        this.isVerifying2FA = false;
        this.twoFactorEnabled = true;
        this.showTwoFactorSetup = false;
        this.twoFactorVerifyCode = '';
        this.toastService.success('Authentification à deux facteurs activée !');
      },
      error: (error) => {
        this.isVerifying2FA = false;
        const msg = error?.error?.message || 'Code incorrect, veuillez réessayer';
        this.toastService.error(msg);
      }
    });
  }

  confirmDisable2FA(): void {
    if (!this.disable2FAPassword) {
      this.toastService.error('Veuillez entrer votre mot de passe');
      return;
    }
    this.isDisabling2FA = true;
    this.authService.disable2FA(this.disable2FAPassword).subscribe({
      next: () => {
        this.isDisabling2FA = false;
        this.twoFactorEnabled = false;
        this.showDisable2FA = false;
        this.disable2FAPassword = '';
        this.toastService.success('Authentification à deux facteurs désactivée');
      },
      error: (error) => {
        this.isDisabling2FA = false;
        const msg = error?.error?.message || 'Mot de passe incorrect';
        this.toastService.error(msg);
      }
    });
  }

  cancelTwoFactorSetup(): void {
    this.showTwoFactorSetup = false;
    this.twoFactorVerifyCode = '';
    this.twoFactorQrCode = '';
    this.twoFactorSecret = '';
  }

  cancelDisable2FA(): void {
    this.showDisable2FA = false;
    this.disable2FAPassword = '';
  }

  logoutSession(session: any): void {
    this.isRevokingSession = true;
    this.userService.revokeSession(session.id).subscribe({
      next: () => {
        this.loginHistory = this.loginHistory.filter(s => s.id !== session.id);
        this.isRevokingSession = false;
        this.toastService.success('Session déconnectée avec succès');
      },
      error: (error) => {
        this.isRevokingSession = false;
        const msg = error?.error?.message || 'Erreur lors de la déconnexion de la session';
        this.toastService.error(msg);
      }
    });
  }

  logoutAllDevices(): void {
    this.isRevokingAll = true;
    this.userService.revokeAllSessions().subscribe({
      next: () => {
        this.loginHistory = this.loginHistory.filter(s => s.current);
        this.isRevokingAll = false;
        this.toastService.success('Tous les autres appareils ont été déconnectés');
      },
      error: (error) => {
        this.isRevokingAll = false;
        const msg = error?.error?.message || 'Erreur lors de la déconnexion des appareils';
        this.toastService.error(msg);
      }
    });
  }
}