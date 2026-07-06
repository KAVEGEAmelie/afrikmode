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
import { forkJoin, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';

interface Product {
  id: string;
  name: string;
  price: number;
  oldPrice?: number;
  originalPrice?: number;
  image: string;
  category: string;
  categorySlug?: string;
  colors: string[];
  sizes: string[];
  rating?: number;
  reviews?: number;
  isPopular?: boolean;
}

interface WomenCategoryCard {
  id: string;
  name: string;
  slug: string;
  count: number;
  icon: string;
  path: string;
}

@Component({
  selector: 'app-femmes',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, NgIf, NgFor, SafeImagePipe],
  templateUrl: './femmes.component.html',
  styleUrls: ['./femmes.component.scss']
})
export class FemmesComponent implements OnInit {
  Math = Math;
  categories: WomenCategoryCard[] = [];
  allProducts: Product[] = [];
  featuredProducts: Product[] = [];
  loading = false;
  private womenParentSlug = 'vetements-femmes';

  styleGuide = [
    {
      title: 'Élégance Africaine',
      description: 'Découvrez comment porter nos pièces avec style et sophistication.',
      tips: ['Associez les couleurs vives', 'Misez sur les accessoires dorés', 'Jouez avec les volumes']
    },
    {
      title: 'Tendances Wax',
      description: 'Les motifs Wax revisités dans un style contemporain.',
      tips: ['Mix & match des imprimés', 'Ajoutez une touche moderne', 'Osez les superpositions']
    },
    {
      title: 'Occasion Spéciale',
      description: 'Nos conseils pour briller lors des événements importants.',
      tips: ['Choisissez des pièces statement', 'Harmonisez votre coiffure', 'Complétez avec des bijoux']
    }
  ];

  filters = {
    category: '',
    priceRange: [0, 500],
    sizes: [],
    colors: [],
    rating: 0
  };

  sortBy = 'popularity';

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
    
    this.route.params.subscribe(params => {
      if (params['category']) {
        this.filters.category = params['category'];
        this.filterProducts();
      }
    });
  }

  loadCategories(): void {
    // Charger la liste plate des catégories pour trouver précisément le parent et ses enfants.
    this.categoryService.getCategories(false, true).subscribe({
      next: (response: any) => {
        const allCategories = this.extractDataArray(response);
        const parentCategory = this.findWomenParentCategory(allCategories);

        if (!parentCategory) {
          this.categories = [];
          this.loadProducts();
          return;
        }

        this.womenParentSlug = parentCategory.slug || this.womenParentSlug;
        const children = allCategories.filter((cat: any) => {
          const parentId = cat.parentId ?? cat.parent_id;
          return parentId === parentCategory.id;
        });

        this.categories = children.map((cat: any) => ({
          id: cat.id,
          name: cat.name,
          slug: cat.slug,
          count: this.normalizeCount(cat.productsCount ?? cat.products_count),
          icon: this.getCategoryIcon(cat.slug),
          path: `/shop?category=${cat.slug}`
        }));

        this.refreshCategoryCounts();
        this.loadProducts(this.womenParentSlug);
      },
      error: (error) => {
        console.error('Erreur chargement catégories:', error);
        this.loadProducts();
      }
    });
  }

  private refreshCategoryCounts(): void {
    if (!this.categories.length) {
      return;
    }

    const countRequests = this.categories.map((category) =>
      this.productService.getProducts({
        category: category.slug,
        page: 1,
        limit: 1,
        status: 'active'
      }).pipe(
        map((response: any) => this.extractProductsTotal(response)),
        catchError(() => of(0))
      )
    );

    forkJoin(countRequests).subscribe({
      next: (counts) => {
        this.categories = this.categories.map((category, index) => ({
          ...category,
          count: this.normalizeCount(counts[index])
        }));
      }
    });
  }

  loadProducts(parentSlug?: string): void {
    this.loading = true;
    if (this.categories.length > 0) {
      const requests = this.categories.map((category) =>
        this.productService.getProducts({
          category: category.slug,
          limit: 40,
          status: 'active'
        }).pipe(
          map((response: any) => this.extractProductsArray(response)),
          catchError(() => of([]))
        )
      );

      forkJoin(requests).subscribe({
        next: (results) => {
          const mergedProducts = results.flat();
          const uniqueProducts = Array.from(new Map(mergedProducts.map((product: any) => [product.id, product])).values());
          this.allProducts = uniqueProducts.map((product: any) => this.mapProduct(product));
          this.filterProducts();
          this.loading = false;
        },
        error: (error) => {
          console.error('Erreur chargement produits femmes:', error);
          this.loading = false;
        }
      });
      return;
    }

    const params: any = {
      limit: 100,
      status: 'active'
    };

    if (parentSlug) {
      params.category = parentSlug;
    }

    this.productService.getProducts(params).subscribe({
      next: (response: any) => {
        const products = this.extractProductsArray(response);
        this.allProducts = products.map((product: any) => this.mapProduct(product));
        this.filterProducts();
        this.loading = false;
      },
      error: (error) => {
        console.error('Erreur chargement produits femmes:', error);
        this.loading = false;
      }
    });
  }

  filterProducts(): void {
    if (this.filters.category) {
      this.featuredProducts = this.allProducts.filter(product => 
        (product.categorySlug || '').toLowerCase() === this.filters.category.toLowerCase()
        || product.category.toLowerCase().includes(this.filters.category.toLowerCase())
      );
    } else {
      this.featuredProducts = this.allProducts;
    }
  }

  private getCategoryIcon(slug: string): string {
    const icons: { [key: string]: string } = {
      'robes': '👗',
      'ensembles-complets': '👚',
      'jupes-pagnes': '🩱',
      'hauts-blouses': '👔',
      'boubous-caftans': '🥻',
      'kimonos': '🥋'
    };
    return icons[slug] || '👗';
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

  addToWishlist(product: Product): void {
    this.authService.isAuthenticated$.subscribe(isAuth => {
      if (!isAuth) {
        this.toastService.warning('Veuillez vous connecter pour ajouter des produits aux favoris');
        this.router.navigate(['/login']);
        return;
      }

      this.wishlistService.addToWishlist(product.id.toString()).subscribe({
        next: () => {
          this.toastService.success(`${product.name} ajouté aux favoris !`);
        },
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

  viewProduct(product: Product): void {
    this.router.navigate(['/products', product.id]);
  }

  filterByCategory(category: string): void {
    this.filters.category = category;
    console.log('Filtrer par catégorie:', category);
  }

  navigateToCategory(category: any): void {
    if (category?.slug) {
      this.router.navigate(['/shop'], {
        queryParams: { category: category.slug }
      });
      return;
    }

    if (category?.path) {
      this.router.navigateByUrl(category.path);
    }
  }

  navigateToProduct(product: Product): void {
    this.router.navigate(['/products', product.id]);
  }

  applyFilters(): void {
    console.log('Appliquer les filtres:', this.filters);
  }

  sortProducts(sortType: string): void {
    this.sortBy = sortType;
    console.log('Trier par:', sortType);
  }

  getDiscountPercentage(originalPrice: number, currentPrice: number): number {
    return Math.round(((originalPrice - currentPrice) / originalPrice) * 100);
  }

  encodeURI(text: string): string {
    return encodeURIComponent(text || '');
  }

  private extractDataArray(response: any): any[] {
    if (Array.isArray(response)) {
      return response;
    }

    if (Array.isArray(response?.data)) {
      return response.data;
    }

    return [];
  }

  private normalizeCount(value: unknown): number {
    const count = Number(value);
    if (!Number.isFinite(count) || count < 0) {
      return 0;
    }

    return Math.floor(count);
  }

  private extractProductsTotal(response: any): number {
    const total = Number(response?.pagination?.total);
    if (Number.isFinite(total) && total >= 0) {
      return total;
    }

    if (Array.isArray(response?.data)) {
      return response.data.length;
    }

    if (Array.isArray(response)) {
      return response.length;
    }

    return 0;
  }

  private extractProductsArray(response: any): any[] {
    if (Array.isArray(response)) {
      return response;
    }

    if (Array.isArray(response?.data)) {
      return response.data;
    }

    return [];
  }

  private mapProduct(product: any): Product {
    const comparePrice = Number(product.compareAtPrice || product.compare_at_price || product.compare_price);
    const currentPrice = Number(product.price) || 0;
    const hasDiscount = Number.isFinite(comparePrice) && comparePrice > currentPrice;
    return {
      id: product.id,
      name: product.name,
      price: currentPrice,
      oldPrice: hasDiscount ? comparePrice : undefined,
      originalPrice: hasDiscount ? comparePrice : undefined,
      image: this.normalizeProductImage(product),
      category: product.category?.name || product.category_name || 'Femmes',
      categorySlug: product.category?.slug || product.category_slug || '',
      colors: product.variants?.filter((v: any) => v.attributes?.color).map((v: any) => v.attributes.color) || [],
      sizes: product.variants?.filter((v: any) => v.attributes?.size).map((v: any) => v.attributes.size) || [],
      rating: product.averageRating || product.average_rating || 0,
      reviews: product.reviewsCount || product.reviews_count || 0,
      isPopular: product.featured || false
    };
  }

  private findWomenParentCategory(categories: any[]): any | null {
    if (!categories.length) {
      return null;
    }

    const exact = categories.find((cat: any) => {
      const slug = (cat?.slug || '').toLowerCase();
      return slug === 'vetements-femmes' || slug === 'femmes' || slug === 'women';
    });

    if (exact) {
      return exact;
    }

    return categories.find((cat: any) => {
      const slug = (cat?.slug || '').toLowerCase();
      return slug.includes('femme') || slug.includes('women');
    }) || null;
  }
}