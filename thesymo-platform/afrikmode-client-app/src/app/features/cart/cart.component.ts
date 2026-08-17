import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CartService } from '../../core/services/cart.service';
import { AuthService } from '../../core/services/auth.service';
import { Cart, CartItem } from '../../core/models';

// Interface locale pour l'affichage (différente du modèle API)
interface CartItemDisplay {
  id: string;  // UUID
  productId: string;  // UUID
  name: string;
  price: number;
  image: string;
  color: string;
  size: string;
  quantity: number;
  maxStock: number;
}

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './cart.component.html',
  styleUrls: ['./cart.component.scss']
})
export class CartComponent implements OnInit {
  cart: Cart | null = null;
  cartItems: CartItemDisplay[] = []; // Initialisé vide, sera rempli depuis l'API

  promoCode: string = '';
  promoApplied: boolean = false;
  promoDiscount: number = 0;
  promoError: string = '';

  shippingCost: number = 2500;
  freeShippingThreshold: number = 50000;

  constructor(
    private cartService: CartService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    // IMPORTANT: Charger les données depuis l'API d'abord
    console.log('🚀 ngOnInit - Chargement du panier depuis l\'API...');
    this.cartService.loadCartData();

    // Puis s'abonner aux changements du panier
    this.cartService.cart$.subscribe(cart => {
      console.log('🛒 Cart component reçoit le panier:', cart);
      this.cart = cart;
      if (cart && cart.items) {
        console.log('📊 Items du panier:', cart.items);
        console.log('🔍 Premier item:', cart.items[0]);
        
        // Convertir les items du panier API vers le format d'affichage
        this.cartItems = cart.items.map(item => {
          console.log('🔍 Item traité:', item);
          
          // Protection : vérifier que les données existent
          if (!item.product) {
            console.error('❌ Item sans product:', item);
          }
          
          // L'image peut être dans item.image_url ou item.product.image_url
          let imageUrl: string | null = null;
          if (item.product?.image_url) {
            imageUrl = typeof item.product.image_url === 'string' 
              ? item.product.image_url 
              : null;
          } else if (item.product?.images && item.product.images.length > 0) {
            const firstImage = item.product.images[0];
            imageUrl = typeof firstImage === 'string' 
              ? firstImage 
              : (firstImage as any)?.url || (firstImage as any)?.image_url || null;
          }
          
          let fullImageUrl = 'https://placehold.co/150x150?text=Produit';
          if (imageUrl) {
            if (imageUrl.startsWith('http')) {
              fullImageUrl = imageUrl;
            } else {
              // Normaliser : le chemin en base peut déjà contenir le préfixe /uploads/
              const cleanPath = imageUrl.replace(/^\/?uploads\//, '').replace(/^\//, '');
              fullImageUrl = `http://localhost:3001/uploads/${cleanPath}`;
            }
          }
          
          console.log('🖼️ Image URL:', imageUrl, '→', fullImageUrl);
          
          return {
            id: item.id,  // Garder UUID comme string
            productId: item.product_id,  // Garder UUID comme string
            name: item.product?.name || 'Produit sans nom',
            price: item.unit_price,
            image: fullImageUrl,
            color: item.variant?.attributes?.['color'] || 'Non spécifié',
            size: item.variant?.attributes?.['size'] || 'Non spécifié',
            quantity: item.quantity,
            maxStock: item.product?.stock_quantity || item.variant?.stock_quantity || 10
          };
        });
        
        console.log('✅ CartItems transformés:', this.cartItems);
      } else {
        this.cartItems = [];
      }
    });

    // Charger les données du panier si l'utilisateur est authentifié
    this.authService.isAuthenticated$.subscribe(isAuth => {
      if (isAuth) {
        this.cartService.loadCartData();
      }
    });
  }

  // Calculs
  getSubtotal(): number {
    const subtotal = this.cart ? this.cart.subtotal : 0;
    console.log('💰 Sous-total calculé:', subtotal);
    return subtotal;
  }

  getShipping(): number {
    return this.getSubtotal() >= this.freeShippingThreshold ? 0 : this.shippingCost;
  }

  getDiscount(): number {
    if (this.promoApplied) {
      return (this.getSubtotal() * this.promoDiscount) / 100;
    }
    return 0;
  }

  getTotal(): number {
    // Le total doit inclure la livraison et déduire la remise éventuelle,
    // et non simplement recopier le sous-total renvoyé par le backend.
    const total = this.getSubtotal() + this.getShipping() - this.getDiscount();
    return total > 0 ? total : 0;
  }

  getRemainingForFreeShipping(): number {
    const remaining = this.freeShippingThreshold - this.getSubtotal();
    return remaining > 0 ? remaining : 0;
  }

  // Gestion quantité
  updateQuantity(item: CartItemDisplay, newQuantity: number): void {
    if (newQuantity < 1 || newQuantity > item.maxStock) return;
    
    // Mettre à jour via le service (qui rechargera automatiquement le panier)
    this.cartService.updateCartItem(item.id, { quantity: newQuantity }).subscribe({
      next: () => {
        console.log('✅ Quantité mise à jour');
      },
      error: (error) => {
        console.error('❌ Erreur lors de la mise à jour:', error);
        alert('Erreur lors de la mise à jour de la quantité');
      }
    });
  }

  incrementQuantity(item: CartItemDisplay): void {
    if (item.quantity < item.maxStock) {
      this.updateQuantity(item, item.quantity + 1);
    }
  }

  decrementQuantity(item: CartItemDisplay): void {
    if (item.quantity > 1) {
      this.updateQuantity(item, item.quantity - 1);
    }
  }

  // Suppression
  removeItem(itemId: string): void {
    if (confirm('Voulez-vous vraiment supprimer cet article ?')) {
      this.cartService.removeFromCart(itemId).subscribe({
        next: () => {
          console.log('✅ Article supprimé du panier');
        },
        error: (error) => {
          console.error('❌ Erreur lors de la suppression:', error);
          alert('Erreur lors de la suppression de l\'article');
        }
      });
    }
  }

  clearCart(): void {
    if (confirm('Voulez-vous vraiment vider votre panier ?')) {
      this.cartService.clearCart().subscribe({
        next: () => {
          console.log('✅ Panier vidé');
          this.promoApplied = false;
          this.promoCode = '';
        },
        error: (error) => {
          console.error('❌ Erreur lors du vidage:', error);
          alert('Erreur lors du vidage du panier');
        }
      });
    }
  }

  // Code promo
  applyPromoCode(): void {
    this.promoError = '';
    
    if (!this.promoCode.trim()) {
      this.promoError = 'Veuillez entrer un code promo';
      return;
    }

    // Appliquer le code promo via le service
    this.cartService.applyCoupon(this.promoCode).subscribe({
      next: (cart) => {
        console.log('✅ Code promo appliqué');
        this.promoApplied = true;
        this.promoDiscount = cart.discount_amount || 0;
      },
      error: (error) => {
        console.error('❌ Erreur lors de l\'application du code promo:', error);
        this.promoError = 'Code promo invalide ou expiré';
      }
    });
  }

  removePromoCode(): void {
    this.cartService.removeCoupon().subscribe({
      next: () => {
        console.log('✅ Code promo supprimé');
        this.promoApplied = false;
        this.promoCode = '';
        this.promoDiscount = 0;
        this.promoError = '';
      },
      error: (error) => {
        console.error('❌ Erreur lors de la suppression du code promo:', error);
      }
    });
  }

  // Navigation
  continueShopping(): void {
    // Navigation vers la boutique
    this.router.navigate(['/shop']);
  }

  proceedToCheckout(): void {
    if (this.cartItems.length === 0) {
      alert('Votre panier est vide');
      return;
    }
    // Navigation vers checkout
    console.log('Proceeding to checkout');
    this.router.navigate(['/checkout']);
  }
}