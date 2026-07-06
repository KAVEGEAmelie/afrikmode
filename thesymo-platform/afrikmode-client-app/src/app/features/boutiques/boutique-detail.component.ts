import { Component, OnInit } from '@angular/core';
import { CommonModule, NgIf, NgFor } from '@angular/common';
import { RouterModule, Router, ActivatedRoute } from '@angular/router';
import { StoreService } from '../../core/services/store.service';
import { CartService } from '../../core/services/cart.service';
import { WishlistService } from '../../core/services/wishlist.service';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';
import { SafeImagePipe } from '../../core/pipes/safe-image.pipe';
import { environment } from '../../../environments/environment';

interface BoutiqueDetail {
  id: string;
  name: string;
  description: string;
  logo: string;
  banner: string;
  themeColor: string;
  country: string;
  city: string;
  address: string;
  ownerName: string;
  productsCount: number;
  ordersCount: number;
  isVerified: boolean;
  initials: string;
  email: string;
  phone: string;
  whatsapp: string;
}

interface BoutiqueProduct {
  id: string;
  name: string;
  price: number;
  oldPrice?: number;
  image: string;
  category: string;
  rating: number;
  reviews: number;
}

@Component({
  selector: 'app-boutique-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, NgIf, NgFor, SafeImagePipe],
  templateUrl: './boutique-detail.component.html',
  styleUrls: ['./boutique-detail.component.scss']
})
export class BoutiqueDetailComponent implements OnInit {
  boutique: BoutiqueDetail | null = null;
  products: BoutiqueProduct[] = [];
  loading = false;
  loadingProducts = false;
  notFound = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private storeService: StoreService,
    private cartService: CartService,
    private wishlistService: WishlistService,
    private authService: AuthService,
    private toastService: ToastService
  ) {}

  ngOnInit(): void {
    this.route.params.subscribe((params) => {
      const id = params['id'];
      if (id) {
        this.loadBoutique(id);
        this.loadProducts(id);
      }
    });
  }

  loadBoutique(id: string): void {
    this.loading = true;
    this.notFound = false;
    this.storeService.getStore(id).subscribe({
      next: (response: any) => {
        const store = response?.data || response;
        if (!store || !store.id) {
          this.notFound = true;
          this.loading = false;
          return;
        }
        this.boutique = this.mapBoutique(store);
        this.loading = false;
      },
      error: (error) => {
        console.error('Erreur chargement boutique:', error);
        this.notFound = true;
        this.loading = false;
      }
    });
  }

  loadProducts(id: string): void {
    this.loadingProducts = true;
    this.storeService.getStoreProducts(id, { limit: 100, status: 'active' }).subscribe({
      next: (response: any) => {
        const products = Array.isArray(response) ? response : response.data || [];
        this.products = products.map((product: any) => this.mapProduct(product));
        this.loadingProducts = false;
      },
      error: (error) => {
        console.error('Erreur chargement produits boutique:', error);
        this.loadingProducts = false;
      }
    });
  }

  addToCart(product: BoutiqueProduct, event: Event): void {
    event.stopPropagation();
    this.authService.isAuthenticated$.subscribe((isAuth) => {
      if (!isAuth) {
        this.toastService.warning('Veuillez vous connecter pour ajouter des produits au panier');
        this.router.navigate(['/login']);
        return;
      }
      this.cartService.addToCart({ product_id: product.id.toString(), quantity: 1 }).subscribe({
        next: () => this.toastService.success(`${product.name} ajouté au panier !`),
        error: () => this.toastService.error('Erreur lors de l\'ajout au panier')
      });
    }).unsubscribe();
  }

  addToWishlist(product: BoutiqueProduct, event: Event): void {
    event.stopPropagation();
    this.authService.isAuthenticated$.subscribe((isAuth) => {
      if (!isAuth) {
        this.toastService.warning('Veuillez vous connecter pour ajouter des produits aux favoris');
        this.router.navigate(['/login']);
        return;
      }
      this.wishlistService.addToWishlist(product.id.toString()).subscribe({
        next: () => this.toastService.success(`${product.name} ajouté aux favoris !`),
        error: (error) => {
          if (error.status === 409) {
            this.toastService.info('Ce produit est déjà dans vos favoris');
          } else {
            this.toastService.error('Erreur lors de l\'ajout aux favoris');
          }
        }
      });
    }).unsubscribe();
  }

  navigateToProduct(product: BoutiqueProduct): void {
    this.router.navigate(['/products', product.id]);
  }

  encodeText(text: string): string {
    return encodeURIComponent(text || '');
  }

  trackByProduct(_: number, product: BoutiqueProduct): string {
    return product.id;
  }

  private mapBoutique(store: any): BoutiqueDetail {
    const name = store.name || 'Boutique';
    const owner = store.owner || {};
    const ownerName = [owner.firstName, owner.lastName].filter(Boolean).join(' ').trim();
    const location = store.location || {};
    const stats = store.stats || {};
    return {
      id: store.id,
      name,
      description: store.description || store.shortDescription || '',
      logo: this.normalizeStoreImage(store.logoUrl || store.logo_url || store.logo),
      banner: this.normalizeStoreImage(store.bannerUrl || store.banner_url || store.banner),
      themeColor: store.themeColor || store.theme_color || '#8B2E2E',
      country: this.formatCountry(location.country || store.country),
      city: this.capitalize(location.city || store.city || ''),
      address: location.address || store.address || '',
      ownerName,
      productsCount: this.normalizeCount(stats.totalProducts ?? stats.products ?? store.products_count),
      ordersCount: this.normalizeCount(stats.totalOrders ?? stats.orders ?? store.orders_count),
      isVerified: Boolean(store.isVerified ?? store.is_verified),
      initials: this.buildInitials(name),
      email: store.email || '',
      phone: store.phone || '',
      whatsapp: store.whatsapp || ''
    };
  }

  private mapProduct(product: any): BoutiqueProduct {
    return {
      id: product.id,
      name: product.name,
      price: Number(product.price) || 0,
      oldPrice: Number(product.compareAtPrice || product.compare_at_price || product.compare_price) || undefined,
      image: this.normalizeProductImage(product),
      category: product.category?.name || product.category_name || '',
      rating: Number(product.rating?.average ?? product.averageRating ?? product.average_rating) || 0,
      reviews: Number(product.rating?.count ?? product.reviewsCount ?? product.reviews_count) || 0
    };
  }

  private normalizeStoreImage(raw: any): string {
    if (typeof raw !== 'string' || !raw.trim()) {
      return '';
    }
    const cleanPath = raw.trim();
    if (cleanPath.startsWith('http://') || cleanPath.startsWith('https://')) {
      return cleanPath;
    }
    if (cleanPath.startsWith('/uploads/')) {
      return `${environment.uploadsUrl}/${cleanPath.replace(/^\/uploads\//, '')}`;
    }
    if (cleanPath.startsWith('uploads/')) {
      return `${environment.uploadsUrl}/${cleanPath.replace(/^uploads\//, '')}`;
    }
    return cleanPath;
  }

  private normalizeProductImage(product: any): string {
    const buildImageUrl = (imgPath: string): string => {
      if (!imgPath || imgPath.trim() === '') return '';
      const cleanPath = imgPath.trim();
      if (cleanPath.startsWith('http://') || cleanPath.startsWith('https://')) return cleanPath;
      if (cleanPath.startsWith('/uploads/')) return `${environment.uploadsUrl}/${cleanPath.replace(/^\/uploads\//, '')}`;
      if (cleanPath.startsWith('uploads/')) return `${environment.uploadsUrl}/${cleanPath.replace(/^uploads\//, '')}`;
      if (cleanPath.startsWith('/')) return `${environment.apiUrl}/${cleanPath.substring(1)}`;
      if (cleanPath.startsWith('assets/')) return `/${cleanPath}`;
      return `${environment.uploadsUrl}/products/${cleanPath}`;
    };

    if (product.images) {
      if (Array.isArray(product.images) && product.images.length > 0) {
        const firstImage = product.images[0];
        if (typeof firstImage === 'string') return buildImageUrl(firstImage);
        if (typeof firstImage === 'object') {
          return buildImageUrl(firstImage.url || firstImage.path || firstImage.image_url || '');
        }
      }
      if (typeof product.images === 'string') {
        return buildImageUrl(product.images);
      }
    }

    if (product.primaryImage) return buildImageUrl(product.primaryImage);
    if (product.primary_image) return buildImageUrl(product.primary_image);
    if (product.image_url) return buildImageUrl(product.image_url);

    return `https://placehold.co/300x300?text=${encodeURIComponent(product.name || 'Produit')}`;
  }

  private buildInitials(name: string): string {
    return (name || '')
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((word) => word.charAt(0).toUpperCase())
      .join('');
  }

  private capitalize(value: string): string {
    if (!value) {
      return '';
    }
    return value.charAt(0).toUpperCase() + value.slice(1);
  }

  private formatCountry(code: string): string {
    const countries: { [key: string]: string } = {
      'TG': 'Togo',
      'CI': "Côte d'Ivoire",
      'GH': 'Ghana',
      'NG': 'Nigeria',
      'SN': 'Sénégal',
      'BJ': 'Bénin',
      'BF': 'Burkina Faso',
      'ML': 'Mali',
      'CM': 'Cameroun',
      'FR': 'France'
    };
    const key = (code || '').toUpperCase();
    return countries[key] || this.capitalize(code || '');
  }

  private normalizeCount(value: unknown): number {
    const count = Number(value);
    if (!Number.isFinite(count) || count < 0) {
      return 0;
    }
    return Math.floor(count);
  }
}
