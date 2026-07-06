// src/app/features/profile/components/delete-account/delete-account.component.ts
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { UserService } from '../../../../core/services/user.service';
import { AuthService } from '../../../../core/services/auth.service';
import { ToastService } from '../../../../core/services/toast.service';

@Component({
  selector: 'app-delete-account',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './delete-account.component.html',
  styleUrls: ['./delete-account.component.scss']
})
export class DeleteAccountComponent {

  confirmText = '';
  password = '';
  reason = '';
  isDeleting = false;
  errorMessage = '';

  constructor(
    private router: Router,
    private userService: UserService,
    private authService: AuthService,
    private toastService: ToastService
  ) {}

  deleteAccount(): void {
    if (this.confirmText !== 'SUPPRIMER') {
      this.errorMessage = 'Veuillez taper SUPPRIMER pour confirmer';
      return;
    }
    if (!this.password) {
      this.errorMessage = 'Mot de passe requis';
      return;
    }

    this.isDeleting = true;
    this.errorMessage = '';

    this.userService.deleteAccount(this.password, this.reason).subscribe({
      next: () => {
        this.authService.logout().subscribe({
          complete: () => {
            this.toastService.success('Votre compte a été supprimé');
            this.router.navigate(['/']);
          }
        });
      },
      error: (err: any) => {
        this.errorMessage = err?.error?.message || err?.message || 'Erreur lors de la suppression du compte';
        this.isDeleting = false;
      }
    });
  }
}