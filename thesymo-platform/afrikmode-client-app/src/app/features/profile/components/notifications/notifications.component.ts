// src/app/features/profile/components/notifications/notifications.component.ts
import { Component, OnInit } from '@angular/core';
import { CommonModule, NgIf } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { UserService } from '../../../../core/services/user.service';
import { ToastService } from '../../../../core/services/toast.service';

@Component({
  selector: 'app-notifications',
  standalone: true,
  imports: [CommonModule, FormsModule, NgIf],
  templateUrl: './notifications.component.html',
  styleUrls: ['./notifications.component.scss']
})
export class NotificationsComponent implements OnInit {

  preferences = {
    emailNotifications: true,
    orderUpdates: true,
    promotions: false,
    newsletter: true,
    smsNotifications: false,
    pushNotifications: true
  };

  isLoading = false;
  isSaving = false;

  constructor(
    private userService: UserService,
    private toastService: ToastService
  ) {}

  ngOnInit(): void {
    this.loadPreferences();
  }

  loadPreferences(): void {
    this.isLoading = true;
    this.userService.getProfile().subscribe({
      next: (profile: any) => {
        this.preferences = {
          emailNotifications: profile.marketingEmails ?? profile.marketing_emails ?? true,
          orderUpdates: profile.orderNotifications ?? profile.order_notifications ?? true,
          promotions: profile.marketingEmails ?? profile.marketing_emails ?? false,
          newsletter: profile.marketingEmails ?? profile.marketing_emails ?? true,
          smsNotifications: profile.marketingSms ?? profile.marketing_sms ?? false,
          pushNotifications: true
        };
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
      }
    });
  }

  savePreferences(): void {
    this.isSaving = true;
    this.userService.updateProfile({
      marketingEmails: this.preferences.emailNotifications || this.preferences.newsletter || this.preferences.promotions,
      marketingSms: this.preferences.smsNotifications,
      orderNotifications: this.preferences.orderUpdates
    } as any).subscribe({
      next: () => {
        this.toastService.success('Préférences enregistrées avec succès');
        this.isSaving = false;
      },
      error: (err: any) => {
        this.toastService.error(err?.message || 'Erreur lors de la sauvegarde');
        this.isSaving = false;
      }
    });
  }
}