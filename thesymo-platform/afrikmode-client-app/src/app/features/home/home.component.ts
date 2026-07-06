import { AfterViewInit, Component, ElementRef, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { ProductService } from '../../core/services/product.service';
import { CategoryService } from '../../core/services/category.service';
import { CartService } from '../../core/services/cart.service';
import { WishlistService } from '../../core/services/wishlist.service';
import { ToastService } from '../../core/services/toast.service';
import { StoreService } from '../../core/services/store.service';
import { PublicAppearanceService, PublicAppearanceSettings } from '../../core/services/public-appearance.service';
import { SafeImagePipe } from '../../core/pipes/safe-image.pipe';
import { environment } from '../../../environments/environment';

interface HomeProduct {
  id: string;
  name: string;
  price: number;
  oldPrice?: number;
  image: string;
  category: string;
  rating: number;
  reviewsCount: number;
  isNew?: boolean;
  discount?: number;
}

interface HomeCategory {
  id: string;
  name: string;
  slug: string;
  image: string;
  count: number;
}

interface HomeCreator {
  id: string;
  name: string;
  slug: string;
  shortDescription: string;
  logo: string;
  themeColor: string;
  country: string;
  city: string;
  ownerName: string;
  productsCount: number;
  isVerified: boolean;
  initials: string;
}

interface HomeCategoryRoute {
  route: string[];
  queryParams?: { category: string };
}

interface HeroSlide {
  title: string;
  subtitle: string;
  description: string;
  image: string;
  buttonText: string;
  buttonLink: string;
}

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterModule, SafeImagePipe],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss']
})
export class HomeComponent implements OnInit, OnDestroy, AfterViewInit {
  currentSlide = 0;
  heroSlides: HeroSlide[] = [
    {
      title: 'Collection Printemps 2025',
      subtitle: 'Nouveautés Mode Africaine',
      description: 'Découvrez les dernières tendances de la mode africaine contemporaine',
      image: 'assets/images/hero/hero-1.jpg',
      buttonText: 'Découvrir',
      buttonLink: '/shop'
    },
    {
      title: 'Prêt-à-Porter',
      subtitle: 'Élégance Africaine',
      description: 'Des créations uniques pour toutes les occasions',
      image: 'assets/images/hero/hero-3.jpg',
      buttonText: 'Shop Now',
      buttonLink: '/shop'
    }
  ];

  categories: HomeCategory[] = [];
  creators: HomeCreator[] = [];
  popularProducts: HomeProduct[] = [];
  featuredProducts: HomeProduct[] = [];
  newArrivals: HomeProduct[] = [];
  saleProducts: HomeProduct[] = [];
  isLoading = false;

  private sliderIntervalId?: ReturnType<typeof setInterval>;
  private revealObserver?: IntersectionObserver;

  constructor(
    private productService: ProductService,
    private categoryService: CategoryService,
    private cartService: CartService,
    private wishlistService: WishlistService,
    private toastService: ToastService,
    private storeService: StoreService,
    private publicAppearanceService: PublicAppearanceService,
    private el: ElementRef
  ) {}

  ngOnInit(): void {
    this.initSlider();
    this.loadData();
  }

  ngAfterViewInit(): void {
    this.initScrollReveal();
  }

  ngOnDestroy(): void {
    if (this.sliderIntervalId) {
      clearInterval(this.sliderIntervalId);
    }
    this.revealObserver?.disconnect();
  }

  /**
   * Anime l'apparition des sections/cartes lorsqu'elles entrent dans le viewport.
   * Ré-appelé après le chargement des données pour couvrir les éléments *ngFor.
   */
  private initScrollReveal(): void {
    if (typeof IntersectionObserver === 'undefined') {
      return;
    }
    if (!this.revealObserver) {
      this.revealObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('reveal-in');
            this.revealObserver?.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    }
    const selectors = '.section-header, .service-item, .category-card, .product-card, ' +
      '.benefit-card, .seller-intro, .promo-content, .creators-cta';
    this.el.nativeElement.querySelectorAll(selectors).forEach((element: HTMLElement) => {
      if (!element.classList.contains('reveal-init')) {
        element.classList.add('reveal-init');
        this.revealObserver!.observe(element);
      }
    });
  }

  private loadData(): void {
    this.isLoading = true;

    forkJoin({
      appearance: this.publicAppearanceService.getPublicSettings().pipe(
        catchError(() => of({} as PublicAppearanceSettings))
      ),
      categories: this.categoryService.getFeaturedCategories().pipe(
        catchError(() => this.categoryService.getCategories(false, true)),
        catchError(() => of({ data: [] }))
      ),
      bestSellers: this.productService.getBestSellers(8).pipe(
        catchError(() => of({ data: [] }))
      ),
      featured: this.productService.getFeaturedProducts(8).pipe(
        catchError(() => of({ data: [] }))
      ),
      newArrivals: this.productService.getNewArrivals(8).pipe(
        catchError(() => of({ data: [] }))
      ),
      allProducts: this.productService.getProducts({
        limit: 24,
        status: 'active'
      }).pipe(
        catchError(() => of({ data: [] }))
      ),
      creators: this.storeService.getStores({
        limit: 12,
        status: 'active'
      }).pipe(
        catchError(() => of({ data: [] }))
      )
    }).subscribe({
      next: ({ appearance, categories, bestSellers, featured, newArrivals, allProducts, creators }) => {
        this.applyAppearanceSettings(appearance);
        const mappedCategories = this.mapCategories(this.extractDataArray(categories)).slice(0, 6);
        this.categories = mappedCategories.map((category) => ({
          ...category,
          count: 0
        }));
        this.refreshCategoryCounts(mappedCategories);
        this.creators = this.mapCreators(this.extractDataArray(creators));
        this.popularProducts = this.mapProducts(this.extractDataArray(bestSellers));
        this.featuredProducts = this.mapProducts(this.extractDataArray(featured));
        this.newArrivals = this.mapProducts(this.extractDataArray(newArrivals));
        this.saleProducts = this.mapProducts(this.extractDataArray(allProducts))
          .filter((product) => !!product.discount)
          .slice(0, 8);
      },
      error: () => {
        this.toastService.error('Erreur lors du chargement de la page d\'accueil.');
      },
      complete: () => {
        this.isLoading = false;
        // Observer les cartes rendues par *ngFor après le chargement
        setTimeout(() => this.initScrollReveal(), 0);
      }
    });
  }

  private applyAppearanceSettings(settings: PublicAppearanceSettings): void {
    const heroTitle = this.readTextSetting(settings.hero_title);
    const heroSubtitle = this.readTextSetting(settings.hero_subtitle);
    const heroImage = this.publicAppearanceService.resolveAssetUrl(
      this.readTextSetting(settings.hero_image),
      this.heroSlides[0]?.image || 'assets/images/hero/hero-1.jpg'
    );

    this.heroSlides = this.heroSlides.map((slide, index) => {
      if (index !== 0) {
        return slide;
      }

      return {
        ...slide,
        title: heroTitle || slide.title,
        subtitle: heroSubtitle || slide.subtitle,
        image: heroImage || slide.image
      };
    });
  }

  private readTextSetting(value: unknown): string {
    return typeof value === 'string' ? value.trim() : '';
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

  private mapCategories(categories: any[]): HomeCategory[] {
    return categories.map((category: any) => ({
      id: category.id,
      name: category.name,
      slug: category.slug || this.slugify(category.name),
      image: this.normalizeCategoryImage(category),
      count: this.normalizeCount(category.productsCount ?? category.products_count)
    }));
  }

  private mapCreators(stores: any[]): HomeCreator[] {
    return stores.map((store: any) => {
      const name = store.name || 'Boutique';
      const owner = store.owner || {};
      const ownerName = [owner.firstName, owner.lastName].filter(Boolean).join(' ').trim();
      const location = store.location || {};
      return {
        id: store.id,
        name,
        slug: store.slug || this.slugify(name),
        shortDescription: store.shortDescription || store.short_description || '',
        logo: this.normalizeStoreLogo(store),
        themeColor: store.themeColor || store.theme_color || '#8B2E2E',
        country: this.formatCountry(location.country || store.country),
        city: this.capitalize(location.city || store.city || ''),
        ownerName,
        productsCount: this.normalizeCount(store.stats?.products ?? store.products_count),
        isVerified: Boolean(store.isVerified ?? store.is_verified),
        initials: this.buildInitials(name)
      };
    });
  }

  private normalizeStoreLogo(store: any): string {
    const raw = store.logoUrl || store.logo_url || store.logo || '';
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

  getCreatorsCountLabel(): string {
    const count = this.creators.length;
    return `${count} créateur${count > 1 ? 's' : ''} actif${count > 1 ? 's' : ''}`;
  }

  trackByCreator(_: number, creator: HomeCreator): string {
    return creator.id;
  }

  private refreshCategoryCounts(categories: HomeCategory[]): void {
    if (!categories.length) {
      this.categories = [];
      return;
    }

    const countRequests = categories.map((category) =>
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
        const normalizedCounts = counts.map((count) => this.normalizeCount(count));

        this.categories = categories.map((category, index) => ({
          ...category,
          count: normalizedCounts[index]
        }));

        const hasAtLeastOneCount = normalizedCounts.some((count) => count > 0);
        if (!hasAtLeastOneCount) {
          this.refreshCategoryCountsFromHierarchy(categories);
        }
      },
      error: () => {
        this.categories = categories.map((category) => ({
          ...category,
          count: this.normalizeCount(category.count)
        }));
      }
    });
  }

  private refreshCategoryCountsFromHierarchy(categories: HomeCategory[]): void {
    forkJoin({
      allCategories: this.categoryService.getCategories(true, true).pipe(
        catchError(() => of({ data: [] }))
      ),
      allProducts: this.productService.getProducts({
        limit: 1000,
        status: 'active'
      }).pipe(
        catchError(() => of({ data: [] }))
      )
    }).subscribe({
      next: ({ allCategories, allProducts }) => {
        const categoryTree = this.extractDataArray(allCategories);
        const products = this.extractDataArray(allProducts);
        const hierarchy = this.buildCategoryHierarchy(categoryTree);
        const directCounts = new Map<string, number>();

        products.forEach((product: any) => {
          const slug = this.extractProductCategorySlug(product);
          if (!slug) {
            return;
          }

          directCounts.set(slug, (directCounts.get(slug) || 0) + 1);
        });

        this.categories = categories.map((category) => ({
          ...category,
          count: this.countCategoryAndDescendants(category.slug, hierarchy, directCounts)
        }));
      }
    });
  }

  private extractProductCategorySlug(product: any): string {
    const slug = product?.category?.slug || product?.category_slug;
    return typeof slug === 'string' ? slug : '';
  }

  private buildCategoryHierarchy(categories: any[]): Map<string, string[]> {
    const childrenBySlug = new Map<string, string[]>();

    const walk = (nodes: any[], parentSlug?: string): void => {
      nodes.forEach((node: any) => {
        const slug = typeof node?.slug === 'string' ? node.slug : '';
        if (!slug) {
          return;
        }

        if (!childrenBySlug.has(slug)) {
          childrenBySlug.set(slug, []);
        }

        if (parentSlug) {
          const siblings = childrenBySlug.get(parentSlug) || [];
          if (!siblings.includes(slug)) {
            siblings.push(slug);
            childrenBySlug.set(parentSlug, siblings);
          }
        }

        const children = Array.isArray(node.children) ? node.children : [];
        walk(children, slug);
      });
    };

    walk(categories);
    return childrenBySlug;
  }

  private countCategoryAndDescendants(
    categorySlug: string,
    hierarchy: Map<string, string[]>,
    directCounts: Map<string, number>
  ): number {
    const visited = new Set<string>();

    const countRecursively = (slug: string): number => {
      if (!slug || visited.has(slug)) {
        return 0;
      }

      visited.add(slug);
      const current = this.normalizeCount(directCounts.get(slug) || 0);
      const children = hierarchy.get(slug) || [];
      return current + children.reduce((sum, childSlug) => sum + countRecursively(childSlug), 0);
    };

    return countRecursively(categorySlug);
  }

  private extractProductsTotal(response: any): number {
    const total = Number(response?.pagination?.total);
    if (Number.isFinite(total) && total >= 0) {
      return total;
    }

    return this.extractDataArray(response).length;
  }

  private normalizeCount(value: unknown): number {
    const count = Number(value);
    if (!Number.isFinite(count) || count < 0) {
      return 0;
    }

    return Math.floor(count);
  }

  getCategoryCountLabel(count: number): string {
    const safeCount = this.normalizeCount(count);
    return `${safeCount} produit${safeCount > 1 ? 's' : ''}`;
  }

  getCategoryRoute(category: HomeCategory): string[] {
    return this.resolveCategoryRoute(category).route;
  }

  getCategoryQueryParams(category: HomeCategory): { category: string } | null {
    return this.resolveCategoryRoute(category).queryParams || null;
  }

  private resolveCategoryRoute(category: HomeCategory): HomeCategoryRoute {
    const slug = (category.slug || '').toLowerCase();

    if (['vetements-femmes', 'femmes', 'women'].includes(slug)) {
      return { route: ['/femmes'] };
    }

    if (['vetements-hommes', 'hommes', 'men'].includes(slug)) {
      return { route: ['/hommes'] };
    }

    if (['enfants', 'kids', 'children'].includes(slug)) {
      return { route: ['/enfants'] };
    }

    if (['chaussures', 'chaussures-sandales', 'shoes'].includes(slug)) {
      return { route: ['/chaussures'] };
    }

    if (['accessoires', 'accessories'].includes(slug)) {
      return { route: ['/accessoires'] };
    }

    if (['bijoux', 'bijou', 'jewelry'].includes(slug)) {
      return { route: ['/accessoires'] };
    }

    if (['tissus-textiles', 'tissus', 'textiles', 'fabrics'].includes(slug)) {
      return { route: ['/tissus-textiles'] };
    }

    return {
      route: ['/shop'],
      queryParams: { category: category.slug }
    };
  }

  private mapProducts(products: any[]): HomeProduct[] {
    return products.map((product: any) => {
      const oldPrice = this.extractComparePrice(product);
      const price = Number(product.price) || 0;
      const discount = oldPrice && oldPrice > price
        ? Math.round(((oldPrice - price) / oldPrice) * 100)
        : 0;

      return {
        id: product.id,
        name: product.name,
        price,
        oldPrice: oldPrice || undefined,
        image: this.normalizeProductImage(product),
        category: product.category?.name || product.category_name || '',
        rating: Number(product.average_rating) || 0,
        reviewsCount: Number(product.reviews_count) || 0,
        isNew: Boolean(product.featured || product.is_featured),
        discount
      };
    });
  }

  private extractComparePrice(product: any): number {
    const rawValue = product.compareAtPrice || product.compare_at_price || product.compare_price;
    return Number(rawValue) || 0;
  }

  private normalizeCategoryImage(category: any): string {
    const categoryUploadsBase = `${environment.uploadsUrl}/categories`;

    // Mapping direct slug -> image locale. Ignore completement imageUrl de l'API pour eviter les URLs cassees.
    const slugToLocalImage: { [key: string]: string } = {
      'vetements-femmes': `${categoryUploadsBase}/femmes.jpg`,
      'femmes': `${categoryUploadsBase}/femmes.jpg`,
      'women': `${categoryUploadsBase}/femmes.jpg`,
      
      'vetements-hommes': `${categoryUploadsBase}/hommes.jpg`,
      'hommes': `${categoryUploadsBase}/hommes.jpg`,
      'men': `${categoryUploadsBase}/hommes.jpg`,
      
      'enfants': `${categoryUploadsBase}/enfants.jpg`,
      'kids': `${categoryUploadsBase}/enfants.jpg`,
      'children': `${categoryUploadsBase}/enfants.jpg`,
      'bebe': `${categoryUploadsBase}/enfants.jpg`,
      
      'accessoires': '/assets/images/categories/accessoires.jpg',
      'accessories': '/assets/images/categories/accessoires.jpg',
      'sacs': '/assets/images/categories/accessoires.jpg',
      
      'bijoux': '/assets/images/categories/bijoux.jpg',
      'jewelry': '/assets/images/categories/bijoux.jpg',
      
      'dashiki': '/assets/images/categories/dashiki.jpg',
      'dashikis': '/assets/images/categories/dashiki.jpg',
      'tenue-traditionnelle': '/assets/images/categories/dashiki.jpg',
      'vetements-traditionnels': '/assets/images/categories/dashiki.jpg',
      
      'tissus': '/assets/images/categories/tissus.jpg',
      'textiles': '/assets/images/categories/tissus.jpg',
      'fabrics': '/assets/images/categories/tissus.jpg',
      
      'chaussures': '/assets/images/categories/chaussures.jpg',
      'shoes': '/assets/images/categories/chaussures.jpg',
      
      'robes': '/assets/images/categories/robes.jpg',
      'dresses': '/assets/images/categories/robes.jpg',
      
      'chemises': '/assets/images/categories/chemises.jpg',
      'shirts': '/assets/images/categories/chemises.jpg',
      
      'pantalons': '/assets/images/categories/pantalons.jpg',
      'pants': '/assets/images/categories/pantalons.jpg'
    };

    const slug = String(category.slug || '').toLowerCase().trim();
    if (slug && slugToLocalImage[slug]) {
      return slugToLocalImage[slug];
    }

    // Chercher par cle partielle
    for (const [key, imagePath] of Object.entries(slugToLocalImage)) {
      if (slug.includes(key) || key.includes(slug.split('-')[0])) {
        return imagePath;
      }
    }

    // Chercher par nom
    const name = String(category.name || '').toLowerCase().trim();
    for (const [key, imagePath] of Object.entries(slugToLocalImage)) {
      if (name.includes(key) || key.includes(name.split(' ')[0])) {
        return imagePath;
      }
    }

    // Fallback: accessoires
    return '/assets/images/categories/accessoires.jpg';
  }

  /**
   * Fournit des images de fallback significatives pour chaque catégorie
   */
  private getCategoryFallbackImage(categoryNameOrSlug: string): string {
    const slug = (categoryNameOrSlug || '').toLowerCase().trim();
    const categoryUploadsBase = `${environment.uploadsUrl}/categories`;

    // Mapping des catégories avec des images significatives
    const categoryImageMap: { [key: string]: string } = {
      // Bijoux & Accessoires
      'bijou': '/assets/images/categories/bijoux.jpg',
      'bijoux': '/assets/images/categories/bijoux.jpg',
      'jewelry': '/assets/images/categories/bijoux.jpg',
      'accessoires-bijoux': '/assets/images/categories/bijoux.jpg',
      
      // Dashiki & Tenue Traditionnelle
      'dashiki': '/assets/images/categories/dashiki.jpg',
      'dashikis': '/assets/images/categories/dashiki.jpg',
      'traditional-wear': '/assets/images/categories/dashiki.jpg',
      
      // Femmes
      'femmes': `${categoryUploadsBase}/femmes.jpg`,
      'women': `${categoryUploadsBase}/femmes.jpg`,
      'femme': `${categoryUploadsBase}/femmes.jpg`,
      
      // Hommes
      'hommes': `${categoryUploadsBase}/hommes.jpg`,
      'men': `${categoryUploadsBase}/hommes.jpg`,
      'homme': `${categoryUploadsBase}/hommes.jpg`,
      
      // Enfants
      'enfants': `${categoryUploadsBase}/enfants.jpg`,
      'kids': `${categoryUploadsBase}/enfants.jpg`,
      'children': `${categoryUploadsBase}/enfants.jpg`,
      'enfant': `${categoryUploadsBase}/enfants.jpg`,
      
      // Accessoires Généraux
      'accessoires': '/assets/images/categories/accessoires.jpg',
      'accessories': '/assets/images/categories/accessoires.jpg',
      'accessoire': '/assets/images/categories/accessoires.jpg',
      
      // Tissus
      'tissus': '/assets/images/categories/tissus.jpg',
      'fabrics': '/assets/images/categories/tissus.jpg',
      'textiles': '/assets/images/categories/tissus.jpg',
    };

    // Chercher si la catégorie a une image mappée
    const mappedImage = categoryImageMap[slug];
    if (mappedImage) {
      return mappedImage;
    }

    // Chercher si le slug contient une des clés du mapping
    for (const [key, imagePath] of Object.entries(categoryImageMap)) {
      if (slug.includes(key)) {
        return imagePath;
      }
    }

    // Image par défaut si aucune correspondance
    return '/assets/images/categories/accessoires.jpg';
  }

  initSlider(): void {
    this.sliderIntervalId = setInterval(() => {
      this.nextSlide();
    }, 5000);
  }

  nextSlide(): void {
    this.currentSlide = (this.currentSlide + 1) % this.heroSlides.length;
  }

  previousSlide(): void {
    this.currentSlide = this.currentSlide === 0
      ? this.heroSlides.length - 1
      : this.currentSlide - 1;
  }

  goToSlide(index: number): void {
    this.currentSlide = index;
  }

  addToCart(product: HomeProduct, event: Event): void {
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
        this.toastService.error('Erreur lors de l\'ajout au panier. Veuillez réessayer.');
      }
    });
  }

  addToWishlist(product: HomeProduct, event: Event): void {
    event.stopPropagation();

    this.wishlistService.addToWishlist(product.id).subscribe({
      next: () => {
        this.toastService.success(`♥ ${product.name} ajouté aux favoris !`);
      },
      error: (error) => {
        console.error('Erreur ajout aux favoris:', error);
        if (error.status === 409 || error.error?.already_in_wishlist) {
          this.toastService.info(`❤️ ${product.name} est déjà dans vos favoris`);
        } else {
          this.toastService.error('Erreur lors de l\'ajout aux favoris. Veuillez réessayer.');
        }
      }
    });
  }

  getPromoTag(): string {
    return 'Offre Spéciale';
  }

  getPromoTitle(): string {
    return 'Découvrez nos promotions du moment';
  }

  getPromoDescription(): string {
    return 'Profitez de réductions exceptionnelles sur une sélection de produits';
  }

  trackById(_: number, item: HomeCategory | HomeProduct): string {
    return item.id;
  }

  private normalizeProductImage(product: any): string {
    const buildImageUrl = (imgPath: string): string => {
      if (!imgPath || imgPath.trim() === '') {
        return '';
      }

      const cleanPath = imgPath.trim();

      if (cleanPath.startsWith('http://') || cleanPath.startsWith('https://')) {
        // Convertir les anciennes URLs externes (ex: ngrok) vers l'URL locale uploads.
        try {
          const parsed = new URL(cleanPath);
          if (parsed.pathname.startsWith('/uploads/')) {
            return `${environment.uploadsUrl}/${parsed.pathname.replace(/^\/uploads\//, '')}`;
          }
        } catch {
          // Si parsing KO, garder la valeur telle quelle.
        }
        return cleanPath;
      }

      if (cleanPath.startsWith('/uploads/')) {
        return `${environment.uploadsUrl}/${cleanPath.replace(/^\/uploads\//, '')}`;
      }

      if (cleanPath.startsWith('uploads/')) {
        return `${environment.uploadsUrl}/${cleanPath.replace(/^uploads\//, '')}`;
      }

      if (cleanPath.startsWith('/')) {
        return `${environment.apiUrl}/${cleanPath.substring(1)}`;
      }

      if (cleanPath.startsWith('assets/')) {
        return `/${cleanPath}`;
      }

      return `${environment.uploadsUrl}/products/${cleanPath}`;
    };

    if (product.images) {
      if (Array.isArray(product.images) && product.images.length > 0) {
        const firstImage = product.images[0];
        if (typeof firstImage === 'string') {
          return buildImageUrl(firstImage);
        }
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
              if (typeof firstImage === 'string') {
                return buildImageUrl(firstImage);
              }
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

    if (product.primaryImage) {
      return buildImageUrl(product.primaryImage);
    }

    if (product.primary_image) {
      return buildImageUrl(product.primary_image);
    }

    if (product.image_url) {
      return buildImageUrl(product.image_url);
    }

    return `https://placehold.co/300x300?text=${encodeURIComponent(product.name || 'Produit')}`;
  }

  encodeText(text: string): string {
    return encodeURIComponent(text);
  }

  private slugify(value: string): string {
    return value
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  }
}
