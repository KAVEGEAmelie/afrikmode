import { Component, OnInit } from '@angular/core';
import { CommonModule, NgIf, NgFor } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { WishlistService } from '../../../core/services/wishlist.service';
import { ToastService } from '../../../core/services/toast.service';
import { AuthService } from '../../../core/services/auth.service';
import { ProductService } from '../../../core/services/product.service';
import { CategoryService } from '../../../core/services/category.service';
import { CartService } from '../../../core/services/cart.service';
import { SafeImagePipe } from '../../../core/pipes/safe-image.pipe';
import { environment } from '../../../../environments/environment';

interface Product {
  id: string;
  name: string;
  price: number;
  oldPrice?: number;
  image: string;
  category: string;
  isNew?: boolean;
  discount?: number;
}

@Component({
  selector: 'app-tissus-textiles',
  standalone: true,
  imports: [CommonModule, RouterModule, NgIf, NgFor, SafeImagePipe],
  templateUrl: './nouveautes.component.html',
  styleUrls: ['./nouveautes.component.scss']
})
export class TissusTextilesComponent implements OnInit {
  featuredProducts: Product[] = [];
  loading = false;

  // Sous-catégories réelles (chargées depuis la BDD)
  collections: { title: string; description: string; slug: string; count: number }[] = [];

  private collectionDescriptions: Record<string, string> = {
    'tissus-wax': 'Tissus Wax 100% coton, motifs traditionnels et modernes.',
    'kente': 'Tissus Kente tissés à la main selon les traditions ghanéennes.',
    'bogolan': 'Tissus traditionnels maliens au bogolan et teintures naturelles.'
  };

  trends = [
    {
      title: 'Motifs Géométriques',
      description: 'Les imprimés géométriques audacieux font leur retour',
      icon: '🔶'
    },
    {
      title: 'Couleurs Naturelles',
      description: 'Les teintures végétales et tons terreux sont très prisés',
      icon: '🌿'
    },
    {
      title: 'Tissage Artisanal',
      description: 'Les tissus tissés main gagnent en popularité',
      icon: '🧵'
    },
    {
      title: 'Wax Super Premium',
      description: 'Les tissus Wax de haute qualité avec finitions dorées',
      icon: '✨'
    }
  ];

  constructor(
    private router: Router,
    private wishlistService: WishlistService,
    private toastService: ToastService,
    private authService: AuthService,
    private productService: ProductService,
    private categoryService: CategoryService,
    private cartService: CartService
  ) { }

  ngOnInit(): void {
    this.loadCollections();
    this.loadProducts();
  }

  loadCollections(): void {
    this.categoryService.getCategories(true, true).subscribe({
      next: (response: any) => {
        const allCategories = Array.isArray(response) ? response : response.data || [];
        const parentCategory = allCategories.find((cat: any) => cat.slug === 'tissus-textiles');
        const children = parentCategory?.children || [];
        this.collections = children.map((cat: any) => ({
          title: cat.name,
          description: this.collectionDescriptions[cat.slug] || cat.description || 'Découvrez cette collection de tissus authentiques.',
          slug: cat.slug,
          count: cat.productsCount ?? cat.products_count ?? 0
        }));
      },
      error: (error) => console.error('Erreur chargement collections tissus:', error)
    });
  }

  goToCollection(collection: { slug: string }): void {
    this.router.navigate(['/shop'], { queryParams: { category: collection.slug } });
  }

  loadProducts(): void {
    this.loading = true;
    // Charge les produits de "Tissus & Textiles" (le backend inclut les sous-catégories)
    this.productService.getProducts({
      category: 'tissus-textiles',
      limit: 100,
      status: 'active'
    }).subscribe({
      next: (response: any) => {
        const products = Array.isArray(response) ? response : response.data || [];
        this.featuredProducts = products.map((product: any) => {
          const comparePrice = Number(product.compareAtPrice || product.compare_at_price || product.compare_price);
          const currentPrice = Number(product.price) || 0;
          const discount = Number.isFinite(comparePrice) && comparePrice > currentPrice
            ? Math.round(((comparePrice - currentPrice) / comparePrice) * 100)
            : 0;
          return {
            id: product.id,
            name: product.name,
            price: currentPrice,
            oldPrice: discount ? comparePrice : undefined,
            image: this.normalizeProductImage(product),
            category: product.category?.name || product.category_name || 'Tissus & Textiles',
            isNew: true,
            discount
          };
        });
        this.loading = false;
      },
      error: (error) => {
        console.error('Erreur chargement tissus & textiles:', error);
        this.loading = false;
      }
    });
  }

  private normalizeProductImage(product: any): string {
    const buildImageUrl = (imgPath: string): string => {
      if (!imgPath || imgPath.trim() === '') return '';
      if (imgPath.startsWith('http://') || imgPath.startsWith('https://')) return imgPath;
      if (imgPath.startsWith('/')) {
        const cleanPath = imgPath.substring(1);
        return `${environment.apiUrl}/${cleanPath}`;
      }
      if (imgPath.includes('uploads/')) return `${environment.apiUrl}/${imgPath}`;
      if (imgPath.startsWith('assets/')) return '/' + imgPath;
      return `${environment.apiUrl}/uploads/products/${imgPath}`;
    };

    if (product.images) {
      if (Array.isArray(product.images) && product.images.length > 0) {
        const firstImage = product.images[0];
        if (typeof firstImage === 'string') return buildImageUrl(firstImage);
        if (typeof firstImage === 'object') {
          const url = firstImage.url || firstImage.path || firstImage.image_url || '';
          return buildImageUrl(url);
        }
      }
      if (typeof product.images === 'string') {
        if (product.images.trim().startsWith('[') || product.images.trim().startsWith('{')) {
          try {
            const parsed = JSON.parse(product.images);
            if (Array.isArray(parsed) && parsed.length > 0) {
              const firstImage = parsed[0];
              if (typeof firstImage === 'string') return buildImageUrl(firstImage);
              if (typeof firstImage === 'object') {
                const url = firstImage.url || firstImage.path || firstImage.image_url || '';
                return buildImageUrl(url);
              }
            }
          } catch {
            return buildImageUrl(product.images);
          }
        } else {
          return buildImageUrl(product.images);
        }
      }
    }

    if (product.primaryImage) return buildImageUrl(product.primaryImage);
    if (product.primary_image) return buildImageUrl(product.primary_image);
    if (product.image_url) return buildImageUrl(product.image_url);

    return `https://placehold.co/300x300?text=${encodeURIComponent(product.name || 'Produit')}`;
  }

  addToCart(product: Product): void {
    this.authService.isAuthenticated$.subscribe(isAuth => {
      if (!isAuth) {
        this.toastService.warning('Veuillez vous connecter pour ajouter des produits au panier');
        this.router.navigate(['/login']);
        return;
      }

      this.cartService.addToCart({
        product_id: product.id.toString(),
        quantity: 1
      }).subscribe({
        next: () => {
          this.toastService.success(`${product.name} ajouté au panier !`);
        },
        error: (error) => {
          console.error('Erreur ajout au panier:', error);
          this.toastService.error('Erreur lors de l\'ajout au panier');
        }
      });
    });
  }

  addToWishlist(product: any): void {
    // Vérifier si l'utilisateur est connecté
    this.authService.isAuthenticated$.subscribe(isAuth => {
      if (!isAuth) {
        this.toastService.error('Veuillez vous connecter pour ajouter des produits aux favoris');
        this.router.navigate(['/login'], { 
          queryParams: { returnUrl: this.router.url } 
        });
        return;
      }

      // Ajouter le produit aux favoris
      const productId = product.id?.toString() || product;
      this.wishlistService.addToWishlist(productId).subscribe({
        next: (response) => {
          this.toastService.success('Produit ajouté aux favoris !');
          console.log('✅ Produit ajouté aux favoris:', product);
        },
        error: (error) => {
          console.error('❌ Erreur ajout aux favoris:', error);
          if (error.status === 409) {
            this.toastService.info('Ce produit est déjà dans vos favoris');
          } else {
            this.toastService.error('Erreur lors de l\'ajout aux favoris');
          }
        }
      });
    });
  }

  viewProduct(product: Product): void {
    this.router.navigate(['/products', product.id]);
  }

  encodeURI(text: string): string {
    return encodeURIComponent(text || '');
  }
}