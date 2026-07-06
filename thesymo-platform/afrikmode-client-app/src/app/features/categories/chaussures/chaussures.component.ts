import { Component, OnInit } from '@angular/core';
import { CommonModule, NgIf, NgFor } from '@angular/common';
import { RouterModule, Router, ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CartService } from '../../../core/services/cart.service';
import { WishlistService } from '../../../core/services/wishlist.service';
import { AuthService } from '../../../core/services/auth.service';
import { ProductService } from '../../../core/services/product.service';
import { CategoryService } from '../../../core/services/category.service';
import { ToastService } from '../../../core/services/toast.service';
import { SafeImagePipe } from '../../../core/pipes/safe-image.pipe';
import { environment } from '../../../../environments/environment';

interface Product {
  id: string;
  name: string;
  price: number;
  oldPrice?: number;
  image: string;
  category: string;
  rating?: number;
  reviews?: number;
  isPopular?: boolean;
}

@Component({
  selector: 'app-chaussures',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, NgIf, NgFor, SafeImagePipe],
  templateUrl: './chaussures.component.html',
  styleUrls: ['./chaussures.component.scss']
})
export class ChaussuresComponent implements OnInit {
  categories: any[] = [];
  allProducts: Product[] = [];
  featuredProducts: Product[] = [];
  loading = false;

  filters = {
    category: ''
  };

  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private cartService: CartService,
    private wishlistService: WishlistService,
    private authService: AuthService,
    private productService: ProductService,
    private categoryService: CategoryService,
    private toastService: ToastService
  ) { }

  ngOnInit(): void {
    this.loadCategories();
    this.loadProducts();

    this.route.params.subscribe(params => {
      if (params['category']) {
        this.filters.category = params['category'];
        this.filterProducts();
      }
    });
  }

  loadCategories(): void {
    this.categoryService.getCategories(true, true).subscribe({
      next: (response: any) => {
        const allCategories = Array.isArray(response) ? response : response.data || [];
        const parentCategory = allCategories.find((cat: any) => cat.slug === 'chaussures');
        if (parentCategory && parentCategory.children) {
          this.categories = parentCategory.children.map((cat: any) => ({
            name: cat.name,
            slug: cat.slug,
            count: cat.productsCount ?? cat.products_count ?? 0,
            icon: this.getCategoryIcon(cat.slug),
            path: `/shop?category=${cat.slug}`
          }));
        } else if (parentCategory?.id) {
          this.categoryService.getSubCategories(parentCategory.id).subscribe({
            next: (subCats: any) => {
              this.categories = (Array.isArray(subCats) ? subCats : subCats.data || []).map((cat: any) => ({
                name: cat.name,
                slug: cat.slug,
                count: cat.productsCount ?? cat.products_count ?? 0,
                icon: this.getCategoryIcon(cat.slug),
                path: `/shop?category=${cat.slug}`
              }));
            },
            error: (error) => console.error('Erreur chargement sous-catégories:', error)
          });
        }
      },
      error: (error) => console.error('Erreur chargement catégories:', error)
    });
  }

  loadProducts(): void {
    this.loading = true;
    // Charge les produits de "Chaussures" (slug) ET de ses sous-catégories (backend inclut les descendants).
    this.productService.getProducts({
      category: 'chaussures',
      limit: 100,
      status: 'active'
    }).subscribe({
      next: (response: any) => {
        const products = Array.isArray(response) ? response : response.data || [];
        this.allProducts = products.map((product: any) => {
          const comparePrice = Number(product.compareAtPrice || product.compare_at_price || product.compare_price);
          const currentPrice = Number(product.price) || 0;
          const hasDiscount = Number.isFinite(comparePrice) && comparePrice > currentPrice;
          return {
            id: product.id,
            name: product.name,
            price: currentPrice,
            oldPrice: hasDiscount ? comparePrice : undefined,
            image: this.normalizeProductImage(product),
            category: product.category?.name || product.category_name || 'Chaussures',
            rating: product.averageRating || product.average_rating || 0,
            reviews: product.reviewsCount || product.reviews_count || 0,
            isPopular: product.featured || false
          };
        });
        this.featuredProducts = this.allProducts;
        this.loading = false;
      },
      error: (error) => {
        console.error('Erreur chargement produits chaussures:', error);
        this.loading = false;
      }
    });
  }

  filterProducts(): void {
    if (this.filters.category) {
      this.featuredProducts = this.allProducts.filter(product =>
        product.category.toLowerCase().includes(this.filters.category.toLowerCase())
      );
    } else {
      this.featuredProducts = this.allProducts;
    }
  }

  private getCategoryIcon(slug: string): string {
    const icons: { [key: string]: string } = {
      'sandales-claquettes': '👡',
      'baskets-sneakers': '👟',
      'escarpins-talons': '👠',
      'mocassins-ville': '👞'
    };
    return icons[slug] || '👟';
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
        next: () => this.toastService.success(`${product.name} ajouté au panier !`),
        error: (error) => {
          console.error('Erreur ajout au panier:', error);
          this.toastService.error('Erreur lors de l\'ajout au panier');
        }
      });
    });
  }

  addToWishlist(product: Product): void {
    this.authService.isAuthenticated$.subscribe(isAuth => {
      if (!isAuth) {
        this.toastService.warning('Veuillez vous connecter pour ajouter des produits aux favoris');
        this.router.navigate(['/login']);
        return;
      }

      this.wishlistService.addToWishlist(product.id.toString()).subscribe({
        next: () => this.toastService.success(`${product.name} ajouté aux favoris !`),
        error: (error) => {
          console.error('Erreur ajout aux favoris:', error);
          if (error.status === 409) {
            this.toastService.info('Ce produit est déjà dans vos favoris');
          } else {
            this.toastService.error('Erreur lors de l\'ajout aux favoris');
          }
        }
      });
    });
  }

  navigateToCategory(category: any): void {
    if (category?.slug) {
      this.router.navigate(['/shop'], { queryParams: { category: category.slug } });
      return;
    }
    if (category?.path) {
      this.router.navigateByUrl(category.path);
    }
  }

  navigateToProduct(product: Product): void {
    this.router.navigate(['/products', product.id]);
  }

  encodeURI(text: string): string {
    return encodeURIComponent(text || '');
  }
}
