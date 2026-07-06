// src/app/core/services/user.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { BaseService } from './base.service';
import { AuthService } from './auth.service';
import { 
  User, 
  UserProfile, 
  UserPreferences,
  UpdateProfileRequest,
  UserActivity,
  PaginatedResponse,
  Address
} from '../models';

@Injectable({
  providedIn: 'root'
})
export class UserService extends BaseService {

  private withCacheBuster(url: string): string {
    if (!url) return url;
    const separator = url.includes('?') ? '&' : '?';
    return `${url}${separator}t=${Date.now()}`;
  }

  constructor(
    http: HttpClient,
    private authService: AuthService
  ) {
    super(http);
  }

  getProfile(): Observable<any> {
    return this.get<any>('/users/profile').pipe(
      tap((profile) => {
        this.authService.syncCurrentUserFromPayload(profile);
      })
    );
  }

  updateProfile(data: UpdateProfileRequest): Observable<User> {
    return this.put<User>('/users/profile', data).pipe(
      tap((updatedUser) => {
        this.authService.syncCurrentUserFromPayload(updatedUser);
      })
    );
  }

  updatePreferences(preferences: Partial<UserPreferences>): Observable<UserPreferences> {
    return this.put<UserPreferences>('/users/preferences', preferences);
  }

  getPreferences(): Observable<UserPreferences> {
    return this.get<UserPreferences>('/users/preferences');
  }

  uploadAvatar(file: File): Observable<any> {
    const formData = new FormData();
    formData.append('avatar', file);
    return this.upload('/users/avatar', formData).pipe(
      tap((response: any) => {
        const currentUser = this.authService.getCurrentUser();
        if (!currentUser) return;

        const patch = response?.data || response || {};
        const nextAvatar = patch.avatar ?? patch.avatarUrl ?? patch.avatar_url ?? currentUser.avatar;
        const avatarWithCacheBuster = nextAvatar ? this.withCacheBuster(nextAvatar) : nextAvatar;

        this.authService.syncCurrentUserFromPayload({
          ...currentUser,
          ...patch,
          avatar: avatarWithCacheBuster,
          avatarUrl: avatarWithCacheBuster,
          avatar_url: avatarWithCacheBuster
        });
      })
    );
  }

  removeAvatar(): Observable<any> {
    return this.delete('/users/avatar').pipe(
      tap(() => {
        const currentUser = this.authService.getCurrentUser();
        if (!currentUser) return;

        this.authService.syncCurrentUserFromPayload({
          ...currentUser,
          avatar: null,
          avatarUrl: null,
          avatar_url: null
        });
      })
    );
  }

  // Statistiques utilisateur
  getStats(): Observable<any> {
    return this.get('/users/stats');
  }

  // Activité utilisateur
  getActivity(params?: any): Observable<PaginatedResponse<UserActivity>> {
    return this.get<PaginatedResponse<UserActivity>>('/users/activity', params);
  }

  // Sessions utilisateur
  getSessions(): Observable<any[]> {
    return this.get<any[]>('/users/sessions');
  }

  revokeSession(sessionId: string): Observable<any> {
    return this.delete(`/users/sessions/${sessionId}`);
  }

  revokeAllSessions(): Observable<any> {
    return this.delete('/users/sessions/all');
  }

  // Notifications
  getNotifications(params?: any): Observable<any> {
    return this.get('/users/notifications', params);
  }

  markNotificationAsRead(notificationId: string): Observable<any> {
    return this.put(`/users/notifications/${notificationId}/read`, {});
  }

  markAllNotificationsAsRead(): Observable<any> {
    return this.put('/users/notifications/mark-all-read', {});
  }

  // Wishlist / Favoris
  getWishlist(params?: any): Observable<any> {
    return this.get('/users/wishlist', params);
  }

  addToWishlist(productId: string): Observable<any> {
    return this.post('/users/wishlist', { product_id: productId });
  }

  removeFromWishlist(productId: string): Observable<any> {
    return this.delete(`/users/wishlist/${productId}`);
  }

  isInWishlist(productId: string): Observable<boolean> {
    return this.get<boolean>(`/users/wishlist/${productId}/check`);
  }

  // Export des données utilisateur (RGPD)
  exportData(): Observable<any> {
    return this.get('/users/export-data');
  }

  // Suppression de compte
  deleteAccount(password: string, reason?: string): Observable<any> {
    return this.http.delete<any>(`${this.baseUrl}/users/account`, {
      headers: this.getHeaders(),
      body: { password, reason }
    });
  }

  requestAccountDeletion(reason?: string): Observable<any> {
    return this.post('/users/request-deletion', { reason });
  }
}