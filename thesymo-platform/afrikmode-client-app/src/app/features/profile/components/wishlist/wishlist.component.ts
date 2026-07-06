import { Component, OnInit } from '@angular/core';
import { CommonModule, NgIf, NgFor } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { WishlistService } from '../../../../core/services/wishlist.service';
import { CartService } from '../../../../core/services/cart.service';
import { AuthService } from '../../../../core/services/auth.service';
import { ImageService } from '../../../../core/services/image.service';
import { Product } from '../../../../core/models';

interface WishlistItem {
  id: number;
  productId: number;
  name: string;
  price: number;
  oldPrice?: number;
  image: string;
  category: string;
  rating: number;
  inStock: boolean;
  addedDate: Date;
}

@Component({
  selector: 'app-wishlist',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, NgIf, NgFor],
  templateUrl: './wishlist.component.html',
  styleUrls: ['./wishlist.component.scss']
})
export class WishlistComponent implements OnInit {
  wishlistItems: Product[] = [];
  loading = false;
  viewMode: 'grid' | 'list' = 'grid';
  sortBy: 'date' | 'name' | 'price' = 'date';
  sortOrder: 'asc' | 'desc' = 'desc';

  constructor(
    private wishlistService: WishlistService,
    private cartService: CartService,
    private authService: AuthService,
    public imageService: ImageService
  ) {}

  ngOnInit(): void {
    // Charger la wishlist depuis le service
    this.loadWishlist();
  }

  loadWishlist(): void {
    this.loading = true;
    console.log('🔄 Chargement de la wishlist...');

    this.wishlistService.getWishlist().subscribe({
      next: (response) => {
        console.log('📥 Réponse wishlist reçue:', response);
        const data: any = (response as any)?.data ?? response;
        console.log('📦 Données wishlist:', data);

        if ((response as any)?.success === false) {
          this.wishlistItems = [];
          console.warn('⚠️ Réponse wishlist en échec');
        } else if (Array.isArray(data)) {
          this.wishlistItems = data;
        } else if (Array.isArray(data?.items)) {
          this.wishlistItems = data.items;
        } else if (Array.isArray(data?.data)) {
          this.wishlistItems = data.data;
        } else {
          this.wishlistItems = [];
        }

        console.log('📊 Items extraits:', this.wishlistItems);
        console.log('📊 Nombre d\'items:', this.wishlistItems.length);

        this.loading = false;
        console.log('✅ Wishlist chargée:', this.wishlistItems);
      },
      error: (error) => {
        console.error('❌ Erreur lors du chargement de la wishlist:', error);
        console.error('Détails de l\'erreur:', error.error);
        this.wishlistItems = [];
        this.loading = false;
      }
    });
  }

  removeFromWishlist(product: any, event?: Event): void {
    if (event) {
      event.stopPropagation();
    }

    if (confirm('Voulez-vous vraiment retirer cet article de vos favoris ?')) {
      // Utiliser l'id du produit directement
      const productId = product.id;
      console.log('🗑️ Suppression du produit:', productId);
      console.log('Produit complet:', product);

      this.wishlistService.removeFromWishlist(productId.toString()).subscribe({
        next: (response) => {
          console.log('✅ Article retiré des favoris - Réponse:', response);
          // Filtrer par l'id du produit
          this.wishlistItems = this.wishlistItems.filter(item => item.id !== productId);
          console.log('📊 Items restants:', this.wishlistItems.length);
        },
        error: (error) => {
          console.error('❌ Erreur lors de la suppression:', error);
          console.error('Détails de l\'erreur:', error.error);
          alert('Erreur lors de la suppression de l\'article');
        }
      });
    }
  }

  addToCart(product: Product, event: Event): void {
    event.stopPropagation();
    
    this.cartService.addToCart({
      product_id: product.id.toString(),
      quantity: 1
    }).subscribe({
      next: (cartItem) => {
        console.log('✅ Produit ajouté au panier:', cartItem);
        alert('Produit ajouté au panier avec succès!');
      },
      error: (error) => {
        console.error('❌ Erreur lors de l\'ajout au panier:', error);
        alert('Erreur lors de l\'ajout au panier. Veuillez réessayer.');
      }
    });
  }

  clearWishlist(): void {
    if (confirm('Voulez-vous vraiment vider votre liste de favoris ?')) {
      this.wishlistService.clearWishlist().subscribe({
        next: () => {
          console.log('✅ Wishlist vidée');
          this.wishlistItems = [];
        },
        error: (error) => {
          console.error('❌ Erreur lors du vidage:', error);
          alert('Erreur lors du vidage de la wishlist');
        }
      });
    }
  }

  setViewMode(mode: 'grid' | 'list'): void {
    this.viewMode = mode;
  }

  getDiscount(product: Product): number {
    if (product.compare_price && product.price) {
      return Math.round(((product.compare_price - product.price) / product.compare_price) * 100);
    }
    return 0;
  }

  getStarArray(rating: number): string[] {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      if (i <= Math.floor(rating)) {
        stars.push('full');
      } else if (i === Math.ceil(rating) && rating % 1 !== 0) {
        stars.push('half');
      } else {
        stars.push('empty');
      }
    }
    return stars;
  }

  shareWishlist(): void {
    if (navigator.share) {
      navigator.share({
        title: 'Ma liste de souhaits Afrikmode',
        text: `Découvrez ma liste de souhaits avec ${this.wishlistItems.length} articles sur Afrikmode`,
        url: window.location.href
      }).catch(console.error);
    } else {
      // Fallback pour les navigateurs qui ne supportent pas l'API Web Share
      const url = window.location.href;
      navigator.clipboard.writeText(url).then(() => {
        alert('Lien de votre liste de souhaits copié dans le presse-papiers !');
      }).catch(() => {
        prompt('Copiez ce lien pour partager votre liste de souhaits :', url);
      });
    }
  }

  sortWishlist(): void {
    this.wishlistItems.sort((a, b) => {
      let comparison = 0;
      
      switch (this.sortBy) {
        case 'name':
          comparison = a.name.localeCompare(b.name);
          break;
        case 'price':
          comparison = a.price - b.price;
          break;
        case 'date':
        default:
          // Pour la date, on utilise l'ordre d'ajout (simulé)
          comparison = 0;
          break;
      }
      
      return this.sortOrder === 'asc' ? comparison : -comparison;
    });
  }

  toggleSortOrder(): void {
    this.sortOrder = this.sortOrder === 'asc' ? 'desc' : 'asc';
    this.sortWishlist();
  }

  get totalValue(): number {
    return this.wishlistItems.reduce((total, item) => total + item.price, 0);
  }

  get averageRating(): number {
    if (this.wishlistItems.length === 0) return 0;
    const totalRating = this.wishlistItems.reduce((total, item) => total + (item.average_rating || 0), 0);
    return totalRating / this.wishlistItems.length;
  }
}