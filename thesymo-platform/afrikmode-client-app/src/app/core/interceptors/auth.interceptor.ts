import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { catchError, switchMap } from 'rxjs/operators';
import { throwError } from 'rxjs';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // Exclure certains endpoints de l'intercepteur pour éviter les boucles
  if (
    req.url.includes('/auth/login') ||
    req.url.includes('/auth/register') ||
    req.url.includes('/auth/logout') ||
    req.url.includes('/auth/refresh') ||
    req.url.includes('/admin/auth/login') ||
    req.url.includes('/admin/auth/logout') ||
    req.url.includes('/admin/auth/refresh')
  ) {
    return next(req);
  }

  // Vérifier si c'est un FormData
  const isFormData = req.body instanceof FormData;

  // Déterminer quel token utiliser.
  // Pour les routes admin, fallback sur auth_token si admin_token absent
  // (cas login via /auth/login avec rôle admin).
  const isAdminRequest = req.url.includes('/admin');
  const adminToken = localStorage.getItem('admin_token');
  const userToken = localStorage.getItem('auth_token');
  const token = isAdminRequest ? (adminToken || userToken) : userToken;
  
  if (token) {
    const headers: any = {
      'Authorization': `Bearer ${token}`,
      'Accept': 'application/json',
      'Accept-Language': localStorage.getItem('language') || 'fr',
      'X-Currency': localStorage.getItem('currency') || 'XOF'
    };
    
    // Ne pas définir Content-Type pour FormData
    if (!isFormData) {
      headers['Content-Type'] = 'application/json';
    }
    
    req = req.clone({
      setHeaders: headers
    });
  }

  return next(req).pipe(
    catchError((error) => {
      // Ignorer les erreurs de connexion (backend non disponible)
      if (error.status === 0 || error.status === null || error.status === undefined) {
        console.warn('Backend non disponible, requête annulée:', req.url);
        return throwError(() => error);
      }

      if (error.status === 401) {
        const isAdminRequest = req.url.includes('/admin');
        const refreshToken = isAdminRequest
          ? (localStorage.getItem('admin_refresh_token') || localStorage.getItem('refresh_token'))
          : localStorage.getItem('refresh_token');

        // Si c'est déjà une requête de refresh qui échoue, ne pas retry
        if (req.url.includes('/auth/refresh') || req.url.includes('/admin/auth/refresh')) {
          authService.clearAuthData();
          router.navigate([isAdminRequest ? '/admin/login' : '/login']);
          return throwError(() => error);
        }

        // En mode invité (pas de refresh token), on ne tente pas de refresh.
        if (!refreshToken) {
          return throwError(() => error);
        }
        
        // Token expiré ou invalide - essayer de rafraîchir
        try {
          return authService.refreshToken().pipe(
            switchMap((authResponse) => {
              // Token rafraîchi avec succès, retry la requête
              const headers: any = {
                'Authorization': `Bearer ${authResponse.token}`,
                'Accept': 'application/json',
                'Accept-Language': localStorage.getItem('language') || 'fr',
                'X-Currency': localStorage.getItem('currency') || 'XOF'
              };
              
              // Ne pas définir Content-Type pour FormData
              if (!isFormData) {
                headers['Content-Type'] = 'application/json';
              }
              
              const newReq = req.clone({
                setHeaders: headers
              });
              return next(newReq);
            }),
            catchError((refreshError) => {
              // Si le backend n'est pas disponible, ne pas nettoyer les données
              if (refreshError.status === 0 || refreshError.status === null) {
                console.warn('Backend non disponible, impossible de rafraîchir le token');
                return throwError(() => refreshError);
              }
              
              // Impossible de rafraîchir le token, nettoyer et rediriger.
              // Garde une séparation claire entre session admin et session utilisateur.
              if (isAdminRequest) {
                localStorage.removeItem('admin_token');
                localStorage.removeItem('admin_refresh_token');
                localStorage.removeItem('admin_user');
                router.navigate(['/admin/login']);
              } else {
                authService.clearAuthData();
                router.navigate(['/login']);
              }
              return throwError(() => refreshError);
            })
          );
        } catch (refreshError) {
          // Erreur lors de l'appel refreshToken
          console.warn('Erreur lors du rafraîchissement du token:', refreshError);
          return throwError(() => error);
        }
      } else if (error.status === 403) {
        // Accès refusé
        console.error('Accès refusé - Permissions insuffisantes');
      }
      return throwError(() => error);
    })
  );
};