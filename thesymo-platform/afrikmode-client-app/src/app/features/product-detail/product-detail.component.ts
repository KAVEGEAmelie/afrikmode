import { Component, OnInit, ViewChild, ChangeDetectorRef, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CartService } from '../../core/services/cart.service';
import { WishlistService } from '../../core/services/wishlist.service';
import { AuthService } from '../../core/services/auth.service';
import { MessagingService } from '../../core/services/messaging.service';
import { ProductService } from '../../core/services/product.service';
import { ReviewService } from '../../core/services/review.service';
import { ToastService } from '../../core/services/toast.service';
import { ProductReviewsDisplayComponent } from '../../shared/components/product-reviews-display/product-reviews-display.component';
import { ContactVendorButtonComponent } from '../messages/contact-vendor-button/contact-vendor-button.component';
import { SafeImagePipe } from '../../core/pipes/safe-image.pipe';
import { environment } from '../../../environments/environment';
import { Product as BaseProduct } from '../../core/models';

// Étendre Product avec des propriétés calculées pour la compatibilité du template
interface Product extends Omit<BaseProduct, 'images' | 'category' | 'tags'> {
  oldPrice?: number;
  colors?: { name: string; code: string }[];
  sizes?: string[];
  stock?: number;
  rating?: number;
  reviewCount?: number;
  features?: string[];
  careInstructions?: string[];
  materials?: any;
  images: string[];  // Override pour utiliser des URLs string au lieu de ProductImage[]
  category?: string | any;  // Peut être un string ou un objet Category
  tags?: string[];  // Override pour rendre optional
  
  // Nouvelles propriétés ajoutées
  shortDescription?: string;
  genderTarget?: string;
  ageGroup?: string;
  seasons?: string[];
  occasions?: string[];
  handmade?: boolean;
  customizable?: boolean;
  featured?: boolean;
  lowStockThreshold?: number;
  weight?: number;
  dimensions?: any;
  fabricType?: string;
  fabricOrigin?: string;
  culturalSignificance?: string;
  artisanName?: string;
  artisanStory?: string;
  artisanLocation?: string;
}

interface Review {
  id: number;
  author: string;
  rating: number;
  date: string;
  comment: string;
  verified: boolean;
}

@Component({
  selector: 'app-product-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, ProductReviewsDisplayComponent, ContactVendorButtonComponent, SafeImagePipe],
  templateUrl: './product-detail.component.html',
  styleUrls: ['./product-detail.component.scss']
})
export class ProductDetailComponent implements OnInit, AfterViewInit {

  @ViewChild('reviewsDisplay') reviewsComponent?: ProductReviewsDisplayComponent;

  productId: string = '';
  product: Product | null = null;
  loading: boolean = false;
  vendorId: string | number | null = null; // Stocker le vendor_id du produit
  
  // Images
  selectedImage: string = '';
  selectedImageIndex: number = 0;
  showImageZoom: boolean = false;
  
  // Sélections
  selectedColor: string = '';
  selectedSize: string = '';
  quantity: number = 1;
  
  // Avis - Chargés depuis l'API
  reviews: Review[] = [];
  reviewStats: any = null; // Stats d'avis pour le compteur
  
  // Produits similaires - Chargés depuis l'API
  relatedProducts: any[] = [];

  // Onglets
  activeTab: 'description' | 'features' | 'reviews' = 'description';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private cartService: CartService,
    private wishlistService: WishlistService,
    private authService: AuthService,
    private messagingService: MessagingService,
    private productService: ProductService,
    private reviewService: ReviewService,
    private toastService: ToastService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      // Garder l'ID comme string (peut être UUID ou slug)
      this.productId = params['id'] || '';
      if (this.productId) {
        this.loadProduct();
        this.loadReviewStats(); // Charger les stats dès le début
      }
    });
  }

  ngAfterViewInit(): void {
    // Déclencher la détection de changement après que la vue soit initialisée
    // pour mettre à jour le compteur d'avis sans erreur ExpressionChangedAfterItHasBeenCheckedError
    this.cdr.detectChanges();
  }

  loadProduct(): void {
    if (!this.productId) return;

    this.loading = true;
    this.productService.getProduct(this.productId).subscribe({
      next: (response: any) => {
        // Gérer différentes structures de réponse
        const product = response.data || response;
        
        console.log('📦 Produit chargé:', {
          id: product.id,
          name: product.name,
          images: product.images,
          primaryImage: product.primaryImage || product.primary_image,
          colorsAvailable: product.colorsAvailable || product.colors_available,
          sizesAvailable: product.sizesAvailable || product.sizes_available,
          category: product.category
        });
        
        // Normaliser les images - essayer toutes les sources possibles
        let finalImages: string[] = [];
        
        // 1. Essayer images (peut être tableau, JSON string, ou null)
        if (product.images) {
          finalImages = this.normalizeImages(product.images);
        }
        
        // 2. Si pas d'images, essayer primaryImage (camelCase)
        if (finalImages.length === 0 && product.primaryImage) {
          finalImages = this.normalizeImages(product.primaryImage);
        }
        
        // 3. Si pas d'images, essayer primary_image (snake_case)
        if (finalImages.length === 0 && product.primary_image) {
          finalImages = this.normalizeImages(product.primary_image);
        }
        
        // 4. Si toujours pas d'images, essayer image_url
        if (finalImages.length === 0 && product.image_url) {
          finalImages = this.normalizeImages(product.image_url);
        }
        
        // 5. Si toujours pas d'images, utiliser le placeholder
        if (finalImages.length === 0) {
          finalImages = ['https://placehold.co/600x600?text=' + encodeURIComponent(product.name || 'Produit')];
        }
        
        // Stocker le owner_id du store pour les conversations (c'est l'ID du vendeur)
        // Le backend retourne store.ownerId qui est l'ID de l'utilisateur vendeur
        this.vendorId = product.store?.ownerId || product.store?.owner_id || product.vendor_id || null;
        
        // Mapper les données de l'API vers l'interface locale - gérer les deux formats (camelCase et snake_case)
        this.product = {
          ...product, // Copier toutes les propriétés du produit de base
          id: product.id || this.productId,
          name: product.name || 'Produit sans nom',
          price: parseFloat(product.price) || 0,
          oldPrice: (() => {
            const comparePrice = product.compareAtPrice || product.compare_at_price || product.compare_price;
            if (!comparePrice) return undefined;
            const parsed = parseFloat(comparePrice);
            // S'assurer que le prix comparé est supérieur au prix actuel pour être valide
            const currentPrice = parseFloat(product.price) || 0;
            if (parsed > currentPrice && parsed > 0) {
              return parsed;
            }
            return undefined;
          })(),
          description: product.description || product.shortDescription || product.short_description || '',
          shortDescription: product.shortDescription || product.short_description || product.description?.split('\\n')[0] || '',
          images: finalImages,
          category: this.extractCategoryName(product),
          colors: this.normalizeColors(product),
          sizes: this.normalizeSizes(product),
          stock: parseInt(product.stockQuantity || product.stock_quantity || product.stock || '0') || 0,
          rating: parseFloat(product.averageRating || product.average_rating || product.rating || '0') || 0,
          reviewCount: parseInt(product.reviewsCount || product.reviews_count || product.review_count || '0') || 0,
          sku: product.sku || product.sku_code || '',
          features: this.normalizeFeatures(product),
          materials: this.normalizeMaterials(product),
          careInstructions: this.normalizeCareInstructions(product),
          // Nouvelles propriétés
          genderTarget: product.genderTarget || product.gender_target || product.gender || undefined,
          ageGroup: product.ageGroup || product.age_group || undefined,
          seasons: this.normalizeArrayField(product.seasons || product.season),
          occasions: this.normalizeArrayField(product.occasions || product.occasion),
          handmade: product.handmade === true || product.handmade === 'true',
          customizable: product.customizable === true || product.customizable === 'true',
          featured: product.featured === true || product.featured === 'true',
          tags: this.normalizeArrayField(product.tags || product.metaKeywords || product.meta_keywords),
          lowStockThreshold: parseInt(product.lowStockThreshold || product.low_stock_threshold || '5') || 5,
          weight: parseFloat(product.weight) || undefined,
          dimensions: this.parseDimensions(product.dimensions),
          fabricType: product.fabricType || product.fabric_type || undefined,
          fabricOrigin: product.fabricOrigin || product.fabric_origin || undefined,
          culturalSignificance: this.parseTextField(product.culturalSignificance || product.cultural_significance),
          artisanName: product.artisanName || product.artisan_name || undefined,
          artisanStory: product.artisanStory || product.artisan_story || undefined,
          artisanLocation: product.artisanLocation || product.artisan_location || undefined
        } as Product;
        
        console.log('✅ Produit normalisé:', {
          id: this.product.id,
          name: this.product.name,
          images: this.product.images,
          category: this.product.category,
          colors: this.product.colors.length,
          sizes: this.product.sizes.length
        });

        // Initialiser les sélections
        if (this.product.images.length > 0) {
          this.selectedImage = this.product.images[0];
          this.selectedImageIndex = 0;
        }
        // Ne pas initialiser automatiquement les couleurs/tailles - laisser l'utilisateur choisir
        // if (this.product.colors.length > 0) {
        //   this.selectedColor = this.product.colors[0].name;
        // }
        // if (this.product.sizes.length > 0) {
        //   this.selectedSize = this.product.sizes[0];
        // }

        this.loading = false;

        // Charger les avis
        this.loadReviews();
        // Charger les produits similaires
        this.loadRelatedProducts();
      },
      error: (error: any) => {
        console.error('Erreur chargement produit:', error);
        this.loading = false;
        const errorMessage = error.error?.message || 'Erreur lors du chargement du produit. Veuillez réessayer.';
        this.toastService.error(errorMessage);
      }
    });
  }

  loadReviewStats(): void {
    if (!this.productId) return;
    
    this.reviewService.getProductStats(this.productId).subscribe({
      next: (stats: any) => {
        this.reviewStats = stats;
        console.log('📊 Stats chargées dans parent:', this.reviewStats);
      },
      error: (err: any) => {
        console.error('Error loading review stats:', err);
      }
    });
  }

  onReviewCreated(): void {
    console.log('🔄 Rechargement des stats après création d\'avis');
    // Délai pour s'assurer que le backend a bien enregistré
    setTimeout(() => {
      this.loadReviewStats();
    }, 250);
  }

  /**
   * Normalise le champ images pour s'assurer qu'il est toujours un tableau
   */
  private normalizeImages(images: any): string[] {
    if (!images) return [];
    
    // Helper pour construire l'URL complète
    const buildImageUrl = (imgPath: string): string => {
      if (!imgPath || imgPath.trim() === '') return '';
      
      // Si c'est déjà une URL complète, la retourner telle quelle
      if (imgPath.startsWith('http://') || imgPath.startsWith('https://')) {
        return imgPath;
      }
      
      // Si c'est un chemin absolu (commence par /), construire l'URL avec l'API
      if (imgPath.startsWith('/')) {
        // Enlever le / au début si présent pour éviter les doubles slashes
        const cleanPath = imgPath.startsWith('/') ? imgPath.substring(1) : imgPath;
        return `${environment.apiUrl}/${cleanPath}`;
      }
      
      // Si c'est un chemin relatif (uploads/products/...), construire l'URL
      if (imgPath.includes('uploads/')) {
        return `${environment.apiUrl}/${imgPath}`;
      }
      
      // Sinon, essayer avec uploads/products/
      return `${environment.apiUrl}/uploads/products/${imgPath}`;
    };
    
    // Si c'est déjà un tableau
    if (Array.isArray(images)) {
      return images.map((img: any) => {
        if (typeof img === 'string') {
          return buildImageUrl(img);
        }
        if (img && typeof img === 'object') {
          const url = img.url || img.path || img.image_url || img.src || img.primary_image || '';
          return buildImageUrl(url);
        }
        return '';
      }).filter((url: string) => url && url.trim() !== '');
    }
    
    // Si c'est une chaîne JSON
    if (typeof images === 'string') {
      // Si c'est déjà une URL, la retourner
      if (images.startsWith('http://') || images.startsWith('https://')) {
        return [images];
      }
      
      // Si c'est un chemin absolu, construire l'URL
      if (images.startsWith('/')) {
        return [buildImageUrl(images)];
      }
      
      try {
        const parsed = JSON.parse(images);
        if (Array.isArray(parsed)) {
          return parsed.map((img: any) => {
            if (typeof img === 'string') {
              return buildImageUrl(img);
            }
            const url = img?.url || img?.path || img?.image_url || img?.src || '';
            return buildImageUrl(url);
          }).filter((url: string) => url && url.trim() !== '');
        }
        return [buildImageUrl(images)];
      } catch {
        // Si ce n'est pas du JSON valide, c'est probablement un chemin simple
        return [buildImageUrl(images)];
      }
    }
    
    return [];
  }

  /**
   * Extrait le nom de la catégorie
   */
  private extractCategoryName(product: any): string {
    // Essayer d'abord l'objet category
    if (product.category) {
      if (typeof product.category === 'string') return product.category;
      if (product.category.name) return product.category.name;
      if (product.category.title) return product.category.title;
    }
    // Essayer les champs directs
    if (product.category_name) return product.category_name;
    if (product.categoryName) return product.categoryName;
    // Si seulement l'ID est disponible, retourner une chaîne vide plutôt que l'ID
    if (product.category_id || product.categoryId) return '';
    return '';
  }

  /**
   * Normalise les couleurs
   */
  private normalizeColors(product: any): { name: string; code: string }[] {
    // Essayer d'abord colorsAvailable (camelCase du backend)
    const colorsData = product.colorsAvailable || product.colors_available || product.colors;
    
    if (colorsData) {
      try {
        // Si c'est une string JSON, parser
        const colors = typeof colorsData === 'string' ? JSON.parse(colorsData) : colorsData;
        
        if (Array.isArray(colors) && colors.length > 0) {
          return colors.map((c: any) => {
            if (typeof c === 'string') {
              // Si c'est juste un nom de couleur, utiliser une couleur par défaut
              return {
                name: c,
                code: this.getColorCode(c)
              };
            }
            // Si c'est un objet avec name et code
            return {
              name: c.name || c.color || '',
              code: c.code || c.color_code || this.getColorCode(c.name || c.color || '')
            };
          }).filter((c: any) => c.name && c.name !== 'Non spécifié');
        }
      } catch (e) {
        console.warn('Erreur parsing colors:', e);
      }
    }
    
    // Essayer via variants
    if (product.variants && Array.isArray(product.variants)) {
      const colors = product.variants
        .filter((v: any) => v.attributes?.color || v.color)
        .map((v: any) => ({
          name: v.attributes?.color || v.color || '',
          code: v.attributes?.color_code || v.color_code || '#000000'
        }))
        .filter((c: any) => c.name && c.name !== 'Non spécifié');
      if (colors.length > 0) return colors;
    }
    
    return [];
  }

  /**
   * Obtenir un code couleur hexadécimal basé sur le nom de la couleur
   */
  private getColorCode(colorName: string): string {
    const colorMap: { [key: string]: string } = {
      'rouge': '#e74c3c',
      'red': '#e74c3c',
      'bleu': '#3498db',
      'blue': '#3498db',
      'vert': '#27ae60',
      'green': '#27ae60',
      'jaune': '#f1c40f',
      'yellow': '#f1c40f',
      'orange': '#e67e22',
      'violet': '#9b59b6',
      'purple': '#9b59b6',
      'rose': '#e91e63',
      'pink': '#e91e63',
      'noir': '#2c3e50',
      'black': '#2c3e50',
      'blanc': '#ecf0f1',
      'white': '#ecf0f1',
      'gris': '#95a5a6',
      'gray': '#95a5a6',
      'grey': '#95a5a6',
      'marron': '#795548',
      'brown': '#795548',
      'beige': '#d7ccc8',
      'multicolore': 'linear-gradient(90deg, #e74c3c, #f1c40f, #27ae60, #3498db, #9b59b6)',
      'multicolor': 'linear-gradient(90deg, #e74c3c, #f1c40f, #27ae60, #3498db, #9b59b6)'
    };
    
    const lowerName = colorName.toLowerCase().trim();
    return colorMap[lowerName] || '#000000';
  }

  /**
   * Normalise les tailles
   */
  private normalizeSizes(product: any): string[] {
    // Essayer d'abord sizesAvailable (camelCase du backend)
    const sizesData = product.sizesAvailable || product.sizes_available || product.sizes;
    
    if (sizesData) {
      try {
        // Si c'est une string JSON, parser
        const sizes = typeof sizesData === 'string' ? JSON.parse(sizesData) : sizesData;
        
        if (Array.isArray(sizes) && sizes.length > 0) {
          return sizes.map((s: any) => {
            if (typeof s === 'string') return s;
            return s.size || s.name || String(s);
          }).filter(Boolean);
        }
      } catch (e) {
        console.warn('Erreur parsing sizes:', e);
      }
    }
    
    // Essayer via variants
    if (product.variants && Array.isArray(product.variants)) {
      const sizes = product.variants
        .filter((v: any) => v.attributes?.size || v.size)
        .map((v: any) => String(v.attributes?.size || v.size || ''));
      if (sizes.length > 0) return [...new Set(sizes)] as string[];
    }
    
    return [];
  }

  /**
   * Normalise les caractéristiques
   */
  private normalizeFeatures(product: any): string[] {
    if (product.specifications) {
      if (typeof product.specifications === 'string') {
        try {
          const specs = JSON.parse(product.specifications);
          if (typeof specs === 'object' && !Array.isArray(specs)) {
            return Object.entries(specs).map(([key, value]) => `${key}: ${value}`);
          }
        } catch (e) {
          return [product.specifications];
        }
      }
      if (typeof product.specifications === 'object' && !Array.isArray(product.specifications)) {
        return Object.entries(product.specifications).map(([key, value]) => `${key}: ${value}`);
      }
      if (Array.isArray(product.specifications)) {
        return product.specifications;
      }
    }
    if (product.features && Array.isArray(product.features)) {
      return product.features;
    }
    return [];
  }

  /**
   * Normalise les matériaux - garde le format original pour getFormattedMaterials()
   */
  private normalizeMaterials(product: any): any {
    // Garder le format original (peut être string, array, ou object) pour permettre le formatage dans getFormattedMaterials()
    if (product.materials) {
      if (typeof product.materials === 'string') {
        // Si c'est "[]" ou vide, retourner un tableau vide
        if (product.materials.trim() === '' || product.materials.trim() === '[]') {
          return [];
        }
        try {
          const parsed = JSON.parse(product.materials);
          return parsed;
        } catch {
          // Si ce n'est pas du JSON valide, retourner la chaîne telle quelle
          return product.materials;
        }
      }
      // Si c'est déjà un tableau ou un objet, le retourner tel quel
      return product.materials;
    }
    return [];
  }

  /**
   * Retourne les matériaux formatés comme un tableau pour l'affichage
   */
  getFormattedMaterials(): string[] {
    if (!this.product || !this.product.materials) return [];
    
    // Si materials est déjà une chaîne, essayer de la parser
    if (typeof this.product.materials === 'string') {
      // Si c'est une chaîne vide ou "[]", retourner un tableau vide
      if (this.product.materials.trim() === '' || this.product.materials.trim() === '[]') {
        return [];
      }
      try {
        const parsed = JSON.parse(this.product.materials);
        if (Array.isArray(parsed)) {
          return parsed.filter((m: any) => m && m.toString().trim() !== '');
        }
        if (typeof parsed === 'object' && parsed.text) {
          return [parsed.text];
        }
      } catch {
        // Si ce n'est pas du JSON, traiter comme une chaîne simple
        if (this.product.materials.includes(',')) {
          return this.product.materials.split(',').map((m: string) => m.trim()).filter((m: string) => m !== '');
        }
        return [this.product.materials];
      }
    }
    
    // Si c'est un tableau
    if (Array.isArray(this.product.materials)) {
      return this.product.materials.map((m: any) => {
        if (typeof m === 'string') return m;
        return m?.text || m?.name || JSON.stringify(m);
      }).filter((m: string) => m && m.trim() !== '');
    }
    
    return [];
  }

  /**
   * Formatter les dimensions de manière lisible
   */
  formatDimensions(dimensions: any): string {
    if (!dimensions) return 'Non spécifié';
    
    // Si c'est une string JSON, parser d'abord
    if (typeof dimensions === 'string') {
      try {
        dimensions = JSON.parse(dimensions);
      } catch {
        return dimensions; // Retourner tel quel si ce n'est pas du JSON
      }
    }
    
    // Si c'est un objet avec length, width, height
    if (typeof dimensions === 'object') {
      const { length, width, height } = dimensions;
      if (length && width && height) {
        return `${length} x ${width} x ${height} cm`;
      }
      if (length && width) {
        return `${length} x ${width} cm`;
      }
      // Si aucun champ reconnu, retourner JSON stringifié
      return JSON.stringify(dimensions);
    }
    
    return String(dimensions);
  }

  /**
   * Normalise les instructions d'entretien
   */
  private normalizeCareInstructions(product: any): string[] {
    if (product.care_instructions) {
      if (typeof product.care_instructions === 'string') {
        try {
          const instructions = JSON.parse(product.care_instructions);
          if (Array.isArray(instructions)) {
            return instructions.map((i: any) => typeof i === 'string' ? i : (i.text || i.instruction || JSON.stringify(i)));
          }
          if (typeof instructions === 'object') {
            return instructions.text ? [instructions.text] : [JSON.stringify(instructions)];
          }
        } catch {
          return [product.care_instructions];
        }
      }
      if (Array.isArray(product.care_instructions)) {
        return product.care_instructions.map((i: any) => typeof i === 'string' ? i : (i.text || i.instruction || JSON.stringify(i)));
      }
    }
    return [];
  }

  /**
   * Normalise un champ qui peut être un tableau, une string JSON ou une valeur simple
   */
  private normalizeArrayField(value: any): string[] {
    if (!value) return [];
    
    // Si c'est déjà un tableau
    if (Array.isArray(value)) {
      return value.filter(Boolean).map(v => String(v));
    }
    
    // Si c'est une string
    if (typeof value === 'string') {
      const trimmed = value.trim();
      if (!trimmed || trimmed === '[]' || trimmed === '{}') return [];
      
      // Essayer de parser comme JSON
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) {
          return parsed.filter(Boolean).map(v => String(v));
        }
      } catch {
        // Si ce n'est pas du JSON, traiter comme une string simple ou liste CSV
        if (trimmed.includes(',')) {
          return trimmed.split(',').map(v => v.trim()).filter(Boolean);
        }
        return [trimmed];
      }
    }
    
    return [];
  }

  /**
   * Parse les dimensions depuis différents formats possibles
   */
  private parseDimensions(dimensions: any): any {
    if (!dimensions) return undefined;
    
    // Si c'est une string JSON, parser
    if (typeof dimensions === 'string') {
      try {
        return JSON.parse(dimensions);
      } catch {
        return dimensions; // Retourner la string telle quelle
      }
    }
    
    return dimensions;
  }

  /**
   * Parse un champ texte qui peut être un objet JSON avec une propriété 'text'
   */
  private parseTextField(value: any): string | undefined {
    if (!value) return undefined;
    
    // Si c'est déjà une string simple
    if (typeof value === 'string') {
      const trimmed = value.trim();
      if (!trimmed || trimmed === '{}' || trimmed === '[]') return undefined;
      
      // Essayer de parser comme JSON
      try {
        const parsed = JSON.parse(trimmed);
        if (parsed && typeof parsed === 'object' && parsed.text) {
          return parsed.text;
        }
      } catch {
        // Si ce n'est pas du JSON, retourner tel quel
        return trimmed;
      }
      
      return trimmed;
    }
    
    // Si c'est un objet avec une propriété text
    if (typeof value === 'object' && value.text) {
      return value.text;
    }
    
    return undefined;
  }

  loadReviews(): void {
    if (!this.productId) return;

    // Utiliser la méthode getProductReviews du ProductService
    this.productService.getProductReviews(this.productId).subscribe({
      next: (response: any) => {
        const reviewsData = Array.isArray(response) 
          ? response 
          : (response.data?.data || response.data || []);
        this.reviews = reviewsData.map((review: any) => ({
          id: review.id,
          author: (review.user?.first_name || '') + ' ' + (review.user?.last_name || '') || review.user?.name || review.author || 'Anonyme',
          rating: parseFloat(review.rating || '0') || 0,
          date: review.created_at 
            ? new Date(review.created_at).toLocaleDateString('fr-FR', { 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })
            : 'Date inconnue',
          comment: review.comment || review.text || '',
          verified: review.is_verified || review.verified || false
        }));
      },
      error: (error) => {
        console.error('Erreur chargement avis:', error);
        // Ne pas afficher d'erreur si c'est juste qu'il n'y a pas d'avis
        if (error.status !== 404) {
          console.warn('Impossible de charger les avis');
        }
      }
    });
  }

  loadRelatedProducts(): void {
    if (!this.product) return;

    // Essayer d'abord de charger les produits similaires via l'endpoint dédié
    this.productService.getRelatedProducts(this.productId, 4).subscribe({
      next: (response: any) => {
        const products = Array.isArray(response) 
          ? response 
          : (response.data?.data || response.data || []);
        this.relatedProducts = products
          .filter((p: any) => p.id !== this.productId && p.id !== this.product?.id)
          .slice(0, 4)
          .map((product: any) => {
            const images = this.normalizeImages(product.images || product.image_url);
            return {
              id: product.id || product.id,
              name: product.name || 'Produit sans nom',
              price: parseFloat(product.price || '0') || 0,
              oldPrice: product.compareAtPrice || product.compare_at_price || product.compare_price 
                ? parseFloat(product.compareAtPrice || product.compare_at_price || product.compare_price) 
                : undefined,
              image: images.length > 0 ? images[0] : 'https://placehold.co/300x300?text=Produit',
              rating: parseFloat(product.rating || product.average_rating || '0') || 0
            };
          });
      },
      error: (error) => {
        // Si l'endpoint des produits similaires échoue, charger des produits récents
        console.warn('Erreur chargement produits similaires, chargement de produits récents:', error);
        this.productService.getProducts({
          limit: 8,
          status: 'active',
          sort: 'newest'
        }).subscribe({
          next: (response: any) => {
            const products = Array.isArray(response) 
              ? response 
              : (response.data?.data || response.data || []);
            this.relatedProducts = products
              .filter((p: any) => p.id !== this.productId && p.id !== this.product?.id)
              .slice(0, 4)
              .map((product: any) => {
                const images = this.normalizeImages(product.images || product.image_url);
                return {
                  id: product.id || product.id,
                  name: product.name || 'Produit sans nom',
                  price: parseFloat(product.price || '0') || 0,
                  oldPrice: product.compare_price ? parseFloat(product.compare_price) : undefined,
                  image: images.length > 0 ? images[0] : '/assets/images/products/default.jpg',
                  rating: parseFloat(product.rating || product.average_rating || '0') || 0
                };
              });
          },
          error: (err) => {
            console.error('Erreur chargement produits récents:', err);
          }
        });
      }
    });
  }

  selectImage(index: number): void {
    if (this.product) {
      this.selectedImageIndex = index;
      this.selectedImage = this.product.images[index];
    }
  }

  nextImage(): void {
    if (this.product) {
      this.selectedImageIndex = (this.selectedImageIndex + 1) % this.product.images.length;
      this.selectedImage = this.product.images[this.selectedImageIndex];
    }
  }

  previousImage(): void {
    if (this.product) {
      this.selectedImageIndex = this.selectedImageIndex === 0 
        ? this.product.images.length - 1 
        : this.selectedImageIndex - 1;
      this.selectedImage = this.product.images[this.selectedImageIndex];
    }
  }

  selectColor(color: string): void {
    this.selectedColor = color;
  }

  selectSize(size: string): void {
    this.selectedSize = size;
  }

  incrementQuantity(): void {
    if (this.product && this.quantity < this.product.stock) {
      this.quantity++;
    }
  }

  decrementQuantity(): void {
    if (this.quantity > 1) {
      this.quantity--;
    }
  }

  addToCart(): void {
    // Vérifier si le produit a des tailles disponibles et si une taille doit être sélectionnée
    const hasSizes = this.product?.sizes && this.product.sizes.length > 0;
    if (hasSizes && !this.selectedSize) {
      this.toastService.error('Veuillez sélectionner une taille');
      return;
    }

    // Vérifier si l'utilisateur est authentifié
    if (!this.authService.isAuthenticated()) {
      this.toastService.warning('Veuillez vous connecter pour ajouter des articles au panier');
      return;
    }

    if (!this.product) return;

    // Ajouter au panier via le service
    this.cartService.addToCart({
      product_id: this.product.id?.toString() || this.productId,
      quantity: this.quantity
    }).subscribe({
      next: (cartItem) => {
        console.log('✅ Produit ajouté au panier:', cartItem);
        this.toastService.success(`${this.product!.name} ajouté au panier avec succès!`);
      },
      error: (error) => {
        console.error('❌ Erreur lors de l\'ajout au panier:', error);
        const errorMessage = error.error?.message || 'Erreur lors de l\'ajout au panier. Veuillez réessayer.';
        this.toastService.error(errorMessage);
      }
    });
  }

  addToWishlist(): void {
    // Vérifier si l'utilisateur est authentifié
    if (!this.authService.isAuthenticated()) {
      this.toastService.warning('Veuillez vous connecter pour ajouter des articles aux favoris');
      return;
    }

    if (!this.product) return;

    // Ajouter aux favoris via le service
    this.wishlistService.addToWishlist(this.product.id?.toString() || this.productId).subscribe({
      next: (response) => {
        console.log('✅ Produit ajouté aux favoris:', response);
        this.toastService.success(`${this.product!.name} ajouté aux favoris avec succès!`);
      },
      error: (error) => {
        console.error('❌ Erreur lors de l\'ajout aux favoris:', error);
        // Vérifier si c'est un doublon (code 409)
        if (error.status === 409 || error.error?.already_in_wishlist) {
          this.toastService.info(`❤️ ${this.product!.name} est déjà dans vos favoris`);
        } else {
          const errorMessage = error.error?.message || 'Erreur lors de l\'ajout aux favoris. Veuillez réessayer.';
          this.toastService.error(errorMessage);
        }
      }
    });
  }

  setActiveTab(tab: 'description' | 'features' | 'reviews'): void {
    this.activeTab = tab;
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

  getDiscountPercentage(): number {
    if (this.product && this.product.oldPrice && this.product.price) {
      // S'assurer que oldPrice > price pour éviter les pourcentages négatifs ou > 100%
      if (this.product.oldPrice > this.product.price) {
        const discount = ((this.product.oldPrice - this.product.price) / this.product.oldPrice) * 100;
        // Limiter à 100% maximum
        return Math.min(Math.round(discount), 100);
      }
    }
    return 0;
  }

  contactVendor(): void {
    // Vérifier si l'utilisateur est authentifié
      this.authService.isAuthenticated$.subscribe(isAuth => {
      if (!isAuth) {
        this.toastService.warning('Veuillez vous connecter pour contacter le vendeur');
        this.router.navigate(['/login']);
        return;
      }

      if (!this.product) return;

      // Utiliser vendorId du produit (owner_id de la boutique)
      const vendorIdToUse = this.product.vendorId || this.product.store?.owner_id;
      
      if (!vendorIdToUse) {
        this.toastService.error('Impossible de contacter le vendeur. Informations manquantes.');
        return;
      }

      // Créer une nouvelle conversation avec le vendeur
      this.messagingService.startConversation(vendorIdToUse, `Bonjour, j'ai une question concernant ce produit : ${this.product.name}`, this.product.id).subscribe({
        next: (response: any) => {
          const conversation = response.data || response;
          console.log('✅ Conversation créée:', conversation);
          this.toastService.success('Conversation créée avec succès');
          // Naviguer vers la conversation
          this.router.navigate(['/messages', conversation.id || conversation.data?.id]);
        },
        error: (error: any) => {
          console.error('❌ Erreur lors de la création de la conversation:', error);
          const errorMessage = error.error?.message || 'Erreur lors de la création de la conversation. Veuillez réessayer.';
          this.toastService.error(errorMessage);
        }
      });
    });
  }
}