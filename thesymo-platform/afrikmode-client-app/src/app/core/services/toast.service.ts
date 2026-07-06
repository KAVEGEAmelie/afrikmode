import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface Toast {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  message: string;
  duration?: number;
  icon?: string;
}

@Injectable({
  providedIn: 'root'
})
export class ToastService {
  private toastsSubject = new BehaviorSubject<Toast[]>([]);
  public toasts$ = this.toastsSubject.asObservable();

  private defaultDuration = 3000; // 3 secondes

  success(message: string, duration?: number): void {
    this.show({
      type: 'success',
      message,
      duration,
      icon: '✓'
    });
  }

  error(message: string, duration?: number): void {
    this.show({
      type: 'error',
      message,
      duration: duration || 5000, // 5 secondes pour les erreurs
      icon: '✕'
    });
  }

  warning(message: string, duration?: number): void {
    this.show({
      type: 'warning',
      message,
      duration,
      icon: '⚠'
    });
  }

  info(message: string, duration?: number): void {
    this.show({
      type: 'info',
      message,
      duration,
      icon: 'ℹ'
    });
  }

  private show(toast: Omit<Toast, 'id'>): void {
    const id = this.generateId();
    const newToast: Toast = {
      id,
      ...toast,
      duration: toast.duration || this.defaultDuration
    };

    const currentToasts = this.toastsSubject.value;
    this.toastsSubject.next([...currentToasts, newToast]);

    // Auto-remove après la durée spécifiée
    setTimeout(() => {
      this.remove(id);
    }, newToast.duration);
  }

  remove(id: string): void {
    const currentToasts = this.toastsSubject.value;
    this.toastsSubject.next(currentToasts.filter(t => t.id !== id));
  }

  private generateId(): string {
    return `toast-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Gère l'affichage d'une erreur HTTP
   */
  handleError(error: any, defaultMessage = 'Une erreur est survenue'): void {
    let message = defaultMessage;

    if (error?.error?.message) {
      message = error.error.message;
    } else if (error?.message) {
      message = error.message;
    } else if (typeof error === 'string') {
      message = error;
    }

    // Messages spécifiques pour certains codes HTTP
    if (error?.status) {
      switch (error.status) {
        case 400:
          message = error.error?.message || 'Requête invalide';
          break;
        case 401:
          message = 'Session expirée. Veuillez vous reconnecter.';
          break;
        case 403:
          message = 'Accès non autorisé';
          break;
        case 404:
          message = 'Ressource introuvable';
          break;
        case 409:
          message = error.error?.message || 'Conflit lors de l\'opération';
          break;
        case 422:
          message = error.error?.message || 'Données invalides';
          break;
        case 500:
          message = 'Erreur serveur. Veuillez réessayer.';
          break;
        case 503:
          message = 'Service temporairement indisponible';
          break;
      }
    }

    this.error(message);
  }

  /**
   * Notifications CRUD
   */
  crudSuccess(operation: 'create' | 'update' | 'delete', resourceType: string): void {
    const messages = {
      create: `${resourceType} créé(e) avec succès`,
      update: `${resourceType} mis(e) à jour avec succès`,
      delete: `${resourceType} supprimé(e) avec succès`
    };
    this.success(messages[operation]);
  }

  crudError(operation: 'create' | 'update' | 'delete', resourceType: string, error?: any): void {
    const messages = {
      create: `Erreur lors de la création de ${resourceType}`,
      update: `Erreur lors de la mise à jour de ${resourceType}`,
      delete: `Erreur lors de la suppression de ${resourceType}`
    };

    if (error) {
      this.handleError(error, messages[operation]);
    } else {
      this.error(messages[operation]);
    }
  }

  /**
   * Efface tous les toasts
   */
  clearAll(): void {
    this.toastsSubject.next([]);
  }
}
