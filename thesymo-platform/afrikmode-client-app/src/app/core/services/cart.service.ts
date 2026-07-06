// src/app/core/services/cart.service.ts
import { Injectable } from '@angular/core';
import { Observable, BehaviorSubject } from 'rxjs';
import { tap, map } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Cart, CartItem, AddToCartRequest, UpdateCartItemRequest } from '../models';

@Injectable({
  providedIn: 'root'
})
export class CartService {
  private baseUrl = environment.apiUrl;
  private cartSubject = new BehaviorSubject<Cart | null>(null);
  public cart$ = this.cartSubject.asObservable();

  constructor(private http: HttpClient) {
    // Ne pas charger le panier au démarrage - sera chargé après authentification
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

  private loadCart(): void {
    console.log('🔄 Rechargement du panier...');
    this.getCart().subscribe({
      next: cart => {
        console.log('✅ Panier rechargé, items:', cart.total_items);
        this.cartSubject.next(cart);
      },
      error: (err) => {
        console.error('❌ Erreur rechargement panier:', err);
        this.cartSubject.next(null);
      }
    });
  }

  // Méthode publique pour charger le panier après authentification
  loadCartData(): void {
    const token = localStorage.getItem('auth_token');
    if (!token) {
      console.log('⚠️ Aucun token, abandon du chargement du panier');
      this.cartSubject.next(null);
      return;
    }
    this.loadCart();
  }

  getCart(): Observable<Cart> {
    console.log('🛒 Récupération du panier depuis l\'API...');
    
    return this.http.get<{success: boolean, data: any}>(`${this.baseUrl}/cart`, {
      headers: this.getHeaders()
    }).pipe(
      map((response: any) => {
        console.log('📥 === RÉPONSE COMPLÈTE ===', JSON.stringify(response, null, 2));
        console.log('📥 response.success:', response.success);
        console.log('📥 response.data:', response.data);
        console.log('📥 Type de response.data:', typeof response.data);
        
        if (!response.data) {
          console.error('❌ response.data est undefined ou null !');
          const emptyCart: Cart = {
            id: '',
            user_id: '',
            items: [],
            total_items: 0,
            subtotal: 0,
            tax_amount: 0,
            shipping_cost: 0,
            discount_amount: 0,
            total: 0,
            currency: 'FCFA',
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          };
          this.cartSubject.next(emptyCart);
          return emptyCart;
        }
        
        console.log('📦 response.data.items:', response.data.items);
        console.log('📦 response.data.summary:', response.data.summary);
        console.log('📊 Nombre d\'items:', response.data?.items?.length);
        
        // Transformer les items backend (product_name, product_price...) en format attendu (product.name, product.price...)
        const transformedItems = (response.data?.items || []).map((item: any) => ({
          ...item,
          product: {
            id: item.product_id,
            name: item.product_name || item.name,
            price: parseFloat(item.price) || parseFloat(item.product_price) || 0,
            image_url: item.image_url || item.product?.image_url || null,
            images: item.product?.images || item.images || [],
            stock_quantity: item.product?.stock_quantity || item.stock_quantity || 0,
            slug: item.slug || item.product?.slug
          },
          unit_price: parseFloat(item.price) || parseFloat(item.unit_price) || parseFloat(item.product_price) || 0,
          variant: item.selected_color || item.selected_size ? {
            attributes: {
              color: item.selected_color,
              size: item.selected_size
            }
          } : null
        }));
        
        console.log('✅ Items transformés:', transformedItems);
        
        // Le backend retourne directement {items, total_items, total_amount, total, currency}
        // PAS de propriété "summary" !
        const totalAmount = response.data?.total || response.data?.total_amount || 0;
        const itemCount = response.data?.total_items || transformedItems.reduce((sum: number, item: any) => sum + (item.quantity || 0), 0);
        
        console.log('💰 total_amount du backend:', response.data?.total_amount);
        console.log('💰 total du backend:', response.data?.total);
        console.log('💰 totalAmount calculé:', totalAmount);
        
        const cart: Cart = {
          id: '',
          user_id: '',
          items: transformedItems,
          total_items: itemCount,
          subtotal: totalAmount,  // Utiliser total_amount comme subtotal
          tax_amount: 0,
          shipping_cost: 0,
          discount_amount: 0,
          total: totalAmount,
          currency: response.data?.currency || 'FCFA',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          coupon_code: response.data?.coupon_code
        };
        
        console.log('✅ Panier transformé FINAL:', cart);
        console.log('💰 cart.subtotal:', cart.subtotal);
        console.log('💰 cart.total:', cart.total);
        console.log('📊 Nombre total d\'articles:', itemCount);
        this.cartSubject.next(cart);
        return cart;
      })
    );
  }

  addToCart(item: AddToCartRequest): Observable<CartItem> {
    console.log('➕ Ajout au panier:', item);
    return this.http.post<{success: boolean, message?: string, data?: CartItem}>(`${this.baseUrl}/cart`, item, {
      headers: this.getHeaders()
    }).pipe(
      tap((response) => {
        console.log('✅ Réponse addToCart:', response);
        // Recharger le panier avec un petit délai pour s'assurer que le backend a bien enregistré
        setTimeout(() => this.loadCart(), 100);
      }),
      map(response => {
        // Retourner un CartItem ou créer un objet par défaut
        return response.data || {
          id: '',
          product_id: item.product_id,
          quantity: item.quantity || 1,
          product: {} as any
        } as CartItem;
      })
    );
  }

  updateCartItem(itemId: string, data: UpdateCartItemRequest): Observable<CartItem> {
    console.log('🔄 Mise à jour panier, item:', itemId, 'data:', data);
    return this.http.put<CartItem>(`${this.baseUrl}/cart/${itemId}`, data, {
      headers: this.getHeaders()
    }).pipe(
      tap((response) => {
        console.log('✅ Réponse updateCartItem:', response);
        // Recharger le panier avec un petit délai
        setTimeout(() => this.loadCart(), 100);
      })
    );
  }

  removeFromCart(itemId: string): Observable<any> {
    console.log('➖ Suppression du panier, item:', itemId);
    return this.http.delete(`${this.baseUrl}/cart/${itemId}`, {
      headers: this.getHeaders()
    }).pipe(
      tap((response) => {
        console.log('✅ Réponse removeFromCart:', response);
        // Recharger le panier avec un petit délai
        setTimeout(() => this.loadCart(), 100);
      })
    );
  }

  clearCart(): Observable<any> {
    return this.http.delete(`${this.baseUrl}/cart`, {
      headers: this.getHeaders()
    }).pipe(
      tap(() => {
        // Créer un panier vide au lieu de null
        const emptyCart: Cart = {
          id: '',
          user_id: '',
          items: [],
          total_items: 0,
          subtotal: 0,
          tax_amount: 0,
          shipping_cost: 0,
          discount_amount: 0,
          total: 0,
          currency: 'FCFA',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        };
        this.cartSubject.next(emptyCart);
      })
    );
  }

  applyCoupon(code: string): Observable<Cart> {
    return this.http.post<{success: boolean, data: any}>(`${this.baseUrl}/cart/coupon`, { code }, {
      headers: this.getHeaders()
    }).pipe(
      map((response: any) => {
        const totalAmount = response.data?.total_amount || response.data?.total || 0;
        const cart: Cart = {
          id: '',
          user_id: '',
          items: response.data?.items || [],
          total_items: response.data?.total_items || 0,
          subtotal: totalAmount,
          tax_amount: 0,
          shipping_cost: 0,
          discount_amount: 0,
          total: totalAmount,
          currency: response.data?.currency || 'FCFA',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          coupon_code: response.data?.coupon_code || code
        };
        this.cartSubject.next(cart);
        return cart;
      })
    );
  }

  removeCoupon(): Observable<Cart> {
    return this.http.delete<{success: boolean, data: any}>(`${this.baseUrl}/cart/coupon`, {
      headers: this.getHeaders()
    }).pipe(
      map((response: any) => {
        const totalAmount = response.data?.total_amount || response.data?.total || 0;
        const cart: Cart = {
          id: '',
          user_id: '',
          items: response.data?.items || [],
          total_items: response.data?.total_items || 0,
          subtotal: totalAmount,
          tax_amount: 0,
          shipping_cost: 0,
          discount_amount: 0,
          total: totalAmount,
          currency: response.data?.currency || 'FCFA',
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          coupon_code: undefined
        };
        this.cartSubject.next(cart);
        return cart;
      })
    );
  }

  calculateShipping(addressId: string): Observable<any> {
    return this.http.post(`${this.baseUrl}/cart/shipping`, { address_id: addressId }, {
      headers: this.getHeaders()
    });
  }

  getCurrentCart(): Cart | null {
    return this.cartSubject.value;
  }

  getCartItemsCount(): number {
    const cart = this.getCurrentCart();
    return cart ? cart.total_items : 0;
  }

  getCartTotal(): number {
    const cart = this.getCurrentCart();
    return cart ? cart.total : 0;
  }

  // Observable pour le compteur d'articles (pour le header)
  getCartCount$(): Observable<number> {
    return this.cart$.pipe(
      map(cart => cart ? cart.total_items : 0)
    );
  }

  // Réinitialiser localement le panier (utilisé lors de la déconnexion)
  resetCart(): void {
    const emptyCart: Cart = {
      id: '',
      user_id: '',
      items: [],
      total_items: 0,
      subtotal: 0,
      tax_amount: 0,
      shipping_cost: 0,
      discount_amount: 0,
      total: 0,
      currency: 'FCFA',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    this.cartSubject.next(emptyCart);
  }
}