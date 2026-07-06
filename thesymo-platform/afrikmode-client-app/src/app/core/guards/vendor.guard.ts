import { Injectable } from '@angular/core';
import { CanActivate, Router, UrlTree } from '@angular/router';
import { Observable, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { AuthService } from '../services/auth.service';
import { StoreService } from '../services/store.service';

@Injectable({
  providedIn: 'root'
})
export class VendorGuard implements CanActivate {
  constructor(
    private authService: AuthService,
    private router: Router,
    private storeService: StoreService
  ) {}

  canActivate(): Observable<boolean | UrlTree> | boolean | UrlTree {
    if (this.authService.isVendor()) {
      return true;
    }

    if (!this.authService.isAuthenticated()) {
      return this.router.createUrlTree(['/login'], {
        queryParams: { returnUrl: '/vendor/dashboard' }
      });
    }

    // Fallback robuste: si le profil local n'est pas encore à jour mais que la boutique est active,
    // autoriser l'accès à l'espace vendeur.
    return this.storeService.getMyStoresStatus().pipe(
      map((response) => {
        if (response?.success && response.data?.buttonStatus === 'active') {
          return true;
        }

        return this.router.createUrlTree(['/'], {
          queryParams: { error: 'vendor_access_denied' }
        });
      }),
      catchError(() => of(this.router.createUrlTree(['/'])))
    );
  }
}


