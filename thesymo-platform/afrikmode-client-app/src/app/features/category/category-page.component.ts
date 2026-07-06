import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { ProductService } from '../../core/services/product.service';
import { CartService } from '../../core/services/cart.service';
import { WishlistService } from '../../core/services/wishlist.service';
import { ToastService } from '../../core/services/toast.service';
import { environment } from '../../../environments/environment';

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
  selector: 'app-category-page',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './category-page.component.html',
  styleUrls: ['./category-page.component.scss']
})
export class CategoryPageComponent implements OnInit {
  categorySlug: string = '';
  categoryTitle: string = '';
  categoryDescription: string = '';
  categoryId: string = '';
  products: Product[] = [];
  isLoading = true;

  // Mapping des slugs vers les informations de catégorie
  private categoryMap: Record<string, { title: string; description: string; id: string }> = {
    'vetements-femmes': {
      title: 'Vêtements Femmes',
      description: 'Élégance et style africain pour femmes',
      id: '' // Sera récupéré du backend
    },
    'vetements-hommes': {
      title: 'Vêtements Hommes',
      description: 'Mode masculine africaine contemporaine',
      id: ''
    },
    'enfants': {
      title: 'Enfants',
      description: 'Collections pour les plus jeunes',
      id: ''
    },
    'accessoires': {
      title: 'Accessoires',
      description: 'Complétez votre style avec nos accessoires',
      id: ''
    },
    'tissus-textiles': {
      title: 'Tissus & Textiles',
      description: 'Tissus africains authentiques',
      id: ''
    },
    'bijoux': {
      title: 'Bijoux',
      description: 'Bijoux artisanaux africains',
      id: ''
    }
  };

  constructor(
    private route: ActivatedRoute,
    private productService: ProductService,
    private cartService: CartService,
    private wishlistService: WishlistService,
    private toastService: ToastService
  ) {}

  ngOnInit(): void {
    this.route.url.subscribe(urlSegments => {
      if (urlSegments.length >= 2) {
        this.categorySlug = urlSegments[1].path; // Récupère le slug depuis l'URL
        this.loadCategoryData();
      }
    });
  }

  private loadCategoryData(): void {
    const categoryInfo = this.categoryMap[this.categorySlug];
    
    if (!categoryInfo) {
      console.error('Catégorie inconnue:', this.categorySlug);
      return;
    }

    this.categoryTitle = categoryInfo.title;
    this.categoryDescription = categoryInfo.description;
    this.isLoading = true;

    // Récupérer l'ID de la catégorie depuis le backend par son nom
    this.productService.getProducts({
      status: 'active',
      limit: 100
    }).subscribe({
      next: (response: any) => {
        const allProducts = Array.isArray(response) ? response : response.data || [];
        
        // Filtrer les produits par nom de catégorie
        const filteredProducts = allProducts.filter((product: any) => {
          const categoryName = product.category?.name || product.category_name || '';
          return categoryName.toLowerCase().includes(this.categoryTitle.toLowerCase()) ||
                 categoryName.toLowerCase().includes(this.categorySlug.replace('-', ' '));
        });

        this.products = filteredProducts.map((product: any) => ({
          id: product.id,
          name: product.name,
          price: product.price,
          oldPrice: product.compareAtPrice || product.compare_at_price || product.compare_price,
          image: this.normalizeProductImage(product),
          category: product.category?.name || product.category_name || '',
          isNew: product.is_featured || false,
          discount: this.calculateDiscount(
            product.compareAtPrice || product.compare_at_price || product.compare_price,
            product.price
          )
        }));

        this.isLoading = false;
      },
      error: (error) => {
        console.error('Erreur chargement produits:', error);
        this.isLoading = false;
      }
    });
  }

  private calculateDiscount(oldPrice: number, currentPrice: number): number {
    if (!oldPrice || oldPrice <= currentPrice) return 0;
    return Math.round(((oldPrice - currentPrice) / oldPrice) * 100);
  }

  addToCart(product: Product, event: Event): void {
    event.stopPropagation();
    
    const cartRequest = {
      product_id: product.id,
      quantity: 1,
      selected_size: undefined,
      selected_color: undefined
    };

    this.cartService.addToCart(cartRequest).subscribe({
      next: () => {
        this.toastService.success(`✓ ${product.name} ajouté au panier !`);
      },
      error: (error) => {
        console.error('Erreur ajout au panier:', error);
        this.toastService.error('Erreur lors de l\'ajout au panier.');
      }
    });
  }

  addToWishlist(product: Product, event: Event): void {
    event.stopPropagation();
    
    this.wishlistService.addToWishlist(product.id).subscribe({
      next: () => {
        this.toastService.success(`♥ ${product.name} ajouté aux favoris !`);
      },
      error: (error) => {
        if (error.status === 409 || error.error?.already_in_wishlist) {
          this.toastService.info(`❤️ ${product.name} est déjà dans vos favoris`);
        } else {
          this.toastService.error('Erreur lors de l\'ajout aux favoris.');
        }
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
          const url = firstImage.url || firstImage.path || firstImage.image_url || firstImage.src || '';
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

  encodeText(text: string): string {
    return encodeURIComponent(text);
  }
}
