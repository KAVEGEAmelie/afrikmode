// src/app/core/services/wishlist.service.ts
import { Injectable } from '@angular/core';
import { Observable, BehaviorSubject } from 'rxjs';
import { tap, map } from 'rxjs/operators';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Product, WishlistResponse, ApiResponse } from '../models';

@Injectable({
  providedIn: 'root'
})
export class WishlistService {
  private baseUrl = environment.apiUrl;
  private wishlistCountSubject = new BehaviorSubject<number>(0);
  public wishlistCount$ = this.wishlistCountSubject.asObservable();

  constructor(private http: HttpClient) {
    // Ne pas charger la wishlist au démarrage - sera chargée après authentification
  }

  private getHeaders() {
    const token = localStorage.getItem('auth_token');
    const headers: any = {
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    return headers;
  }

  private buildParams(params?: any): HttpParams {
    let httpParams = new HttpParams();
    if (params) {
      Object.keys(params).forEach(key => {
        const value = params[key];
        if (value !== null && value !== undefined && value !== '') {
          httpParams = httpParams.set(key, value.toString());
        }
      });
    }
    return httpParams;
  }

  private loadWishlistCount(): void {
    console.log('🔄 Rechargement compteur wishlist...');
    this.getWishlistCount().subscribe({
      next: (response: any) => {
        // L'API retourne {success: true, data: {count: X}}
        const count = response.data?.count || response.count || 0;
        console.log('✅ Compteur wishlist mis à jour:', count);
        this.wishlistCountSubject.next(count);
      },
      error: (err) => {
        console.error('❌ Erreur rechargement wishlist:', err);
        this.wishlistCountSubject.next(0);
      }
    });
  }

  // Méthode publique pour charger la wishlist après authentification
  loadWishlistData(): void {
    const token = localStorage.getItem('auth_token');
    if (!token) {
      console.log('⚠️ Aucun token, abandon du chargement de la wishlist');
      this.wishlistCountSubject.next(0);
      return;
    }
    this.loadWishlistCount();
  }

  getWishlist(params?: {
    page?: number;
    limit?: number;
    sort?: string;
  }): Observable<WishlistResponse<Product>> {
    console.log('💝 Récupération de la wishlist depuis l\'API...');
    console.log('📋 Params:', params);

    return this.http.get<WishlistResponse<Product>>(`${this.baseUrl}/wishlist`, {
      headers: this.getHeaders(),
      params: params ? this.buildParams(params) : undefined
    }).pipe(
      tap((response) => {
        console.log('📥 Réponse wishlist complète:', response);
        console.log('📦 Données wishlist:', response.data);
        console.log('📊 Nombre d\'items:', response.data?.items?.length || 0);
        // Mettre à jour le compteur avec les données reçues
        if (response.success && response.data) {
          this.wishlistCountSubject.next(response.data.count || response.data.items?.length || 0);
        }
      })
    );
  }

  addToWishlist(productId: string): Observable<ApiResponse<any>> {
    console.log('➕ Ajout au favoris - Product ID:', productId);
    return this.http.post<ApiResponse<any>>(`${this.baseUrl}/wishlist`, { product_id: productId }, {
      headers: this.getHeaders()
    }).pipe(
      tap((response) => {
        console.log('✅ Réponse ajout wishlist:', response);
        // Délai pour s'assurer que le backend a bien enregistré
        setTimeout(() => this.loadWishlistCount(), 100);
      })
    );
  }

  removeFromWishlist(productId: string): Observable<ApiResponse<any>> {
    console.log('➖ Suppression du favoris - Product ID:', productId);
    return this.http.delete<ApiResponse<any>>(`${this.baseUrl}/wishlist/${productId}`, {
      headers: this.getHeaders()
    }).pipe(
      tap((response) => {
        console.log('✅ Réponse suppression wishlist:', response);
        // Délai pour s'assurer que le backend a bien enregistré
        setTimeout(() => this.loadWishlistCount(), 100);
      })
    );
  }

  isInWishlist(productId: string): Observable<boolean> {
    return this.http.get<{success: boolean, in_wishlist: boolean}>(`${this.baseUrl}/wishlist/${productId}/check`, {
      headers: this.getHeaders()
    }).pipe(
      map(response => {
        if (response && typeof response === 'object' && 'in_wishlist' in response) {
          return response.in_wishlist;
        }
        return false;
      }),
      tap(result => console.log('✅ Produit dans wishlist:', result))
    );
  }

  clearWishlist(): Observable<any> {
    return this.http.delete(`${this.baseUrl}/wishlist/all`, {
      headers: this.getHeaders()
    }).pipe(
      tap(() => this.wishlistCountSubject.next(0))
    );
  }

  moveToCart(productId: string): Observable<any> {
    return this.http.post(`${this.baseUrl}/wishlist/${productId}/move-to-cart`, {}, {
      headers: this.getHeaders()
    }).pipe(
      tap(() => this.loadWishlistCount())
    );
  }

  moveAllToCart(): Observable<any> {
    return this.http.post(`${this.baseUrl}/wishlist/move-all-to-cart`, {}, {
      headers: this.getHeaders()
    }).pipe(
      tap(() => this.wishlistCountSubject.next(0))
    );
  }

  getWishlistCount(): Observable<any> {
    return this.http.get(`${this.baseUrl}/wishlist/count`, {
      headers: this.getHeaders()
    });
  }

  shareWishlist(): Observable<any> {
    return this.http.post(`${this.baseUrl}/wishlist/share`, {}, {
      headers: this.getHeaders()
    });
  }

  getCurrentCount(): number {
    return this.wishlistCountSubject.value;
  }

  // Réinitialiser localement le compteur (utilisé lors de la déconnexion)
  resetWishlist(): void {
    this.wishlistCountSubject.next(0);
  }
}