import { Component, OnInit } from '@angular/core';
import { CommonModule, NgIf, NgFor } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CartService } from '../../core/services/cart.service';
import { OrderService } from '../../core/services/order.service';
import { AddressService } from '../../core/services/address.service';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';
import { ImageService } from '../../core/services/image.service';
import { CouponService, CouponValidationResult } from '../../core/services/coupon.service';
import { Cart } from '../../core/models';

interface CartItem {
  id: number;
  name: string;
  price: number;
  image: string;
  quantity: number;
}

interface ShippingAddress {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  country: string;
}

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, NgIf, NgFor],
  templateUrl: './checkout.component.html',
  styleUrls: ['./checkout.component.scss']
})
export class CheckoutComponent implements OnInit {

  currentStep: number = 1;

  // Cart items
  cartItems: CartItem[] = [];
  cart: Cart | null = null;
  userAddresses: any[] = [];
  selectedAddressId: string | null | undefined = null;
  showAddressForm: boolean = false;

  // Shipping info
  shippingAddress: ShippingAddress = {
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    postalCode: '',
    country: 'Togo'
  };

  // Shipping method
  shippingMethod: string = 'standard';
  shippingOptions: any[] = [];
  isLoadingShipping = false;

  // Coupon / Code promo
  couponCode: string = '';
  appliedCoupon: CouponValidationResult | null = null;
  isApplyingCoupon = false;
  couponError: string = '';

  // Payment method
  paymentMethod: string = 'card';
  
  // Card info
  cardInfo = {
    number: '',
    name: '',
    expiry: '',
    cvv: ''
  };

  // Terms
  acceptTerms: boolean = false;

  isProcessing: boolean = false;

  constructor(
    private cartService: CartService,
    private orderService: OrderService,
    private addressService: AddressService,
    private authService: AuthService,
    private router: Router,
    private toastService: ToastService,
    private imageService: ImageService,
    private couponService: CouponService
  ) {}

  ngOnInit(): void {
    // Charger le panier depuis le service
    this.loadCart();
    // Charger les adresses de l'utilisateur
    this.loadAddresses();
    // Charger les options de livraison depuis l'API
    this.loadShippingOptions();
  }

  loadShippingOptions(): void {
    this.isLoadingShipping = true;
    // Options par défaut en cas d'erreur API
    const defaultOptions = [
      { id: 'standard', name: 'Livraison Standard', duration: '3-5 jours', price: 0 },
      { id: 'express', name: 'Livraison Express', duration: '1-2 jours', price: 0 },
      { id: 'pickup', name: 'Retrait chez le créateur', duration: 'Dès que prêt', price: 0 }
    ];
    this.orderService.getShippingOptions ? this.orderService.getShippingOptions().subscribe({
      next: (options) => {
        this.shippingOptions = (Array.isArray(options) && options.length > 0) ? options : defaultOptions;
        if (this.shippingOptions.length > 0) {
          this.shippingMethod = this.shippingOptions[0].id;
        }
        this.isLoadingShipping = false;
      },
      error: () => {
        this.shippingOptions = defaultOptions;
        this.shippingMethod = 'standard';
        this.isLoadingShipping = false;
      }
    }) : (() => {
      this.shippingOptions = defaultOptions;
      this.shippingMethod = 'standard';
      this.isLoadingShipping = false;
    })();
  }

  applyCoupon(): void {
    if (!this.couponCode.trim()) {
      this.couponError = 'Veuillez entrer un code promo';
      return;
    }
    this.isApplyingCoupon = true;
    this.couponError = '';
    const subtotal = this.getSubtotal();
    this.couponService.validateCoupon(this.couponCode, subtotal).subscribe({
      next: (result) => {
        this.isApplyingCoupon = false;
        if (result.valid) {
          this.appliedCoupon = result;
          this.toastService.success(`Code promo appliqué : -${result.discount_amount} FCFA`);
        } else {
          this.couponError = result.message || 'Code promo invalide';
          this.appliedCoupon = null;
        }
      },
      error: (err) => {
        this.isApplyingCoupon = false;
        this.couponError = err?.error?.message || 'Code promo invalide ou expiré';
        this.appliedCoupon = null;
      }
    });
  }

  removeCoupon(): void {
    this.appliedCoupon = null;
    this.couponCode = '';
    this.couponError = '';
  }

  loadCart(): void {
    this.cartService.cart$.subscribe(cart => {
      this.cart = cart;
      if (cart && cart.items) {
        this.cartItems = cart.items.map(item => {
          // Récupérer l'image du produit
          let imageUrl = '';
          if (item.product.image_url) {
            imageUrl = this.imageService.getImageUrl(item.product.image_url, 'product');
          } else if (item.product.images && item.product.images.length > 0) {
            const firstImage = item.product.images[0];
            const imageUrlStr = typeof firstImage === 'string' ? firstImage : (firstImage.url || '');
            imageUrl = this.imageService.getImageUrl(imageUrlStr, 'product');
          } else {
            imageUrl = this.imageService.getDefaultImage('product');
          }

          return {
            id: parseInt(item.id),
            name: item.product.name,
            price: item.unit_price,
            image: imageUrl,
            quantity: item.quantity
          };
        });
        
        // Si le panier est vide, rediriger vers le panier
        if (this.cartItems.length === 0) {
          this.router.navigate(['/cart']);
        }
      } else {
        // Si pas de panier, charger depuis l'API
        this.cartService.loadCartData();
      }
    });

    // Charger le panier si pas déjà chargé
    if (this.authService.isAuthenticated()) {
      this.cartService.loadCartData();
    }
  }

  loadAddresses(): void {
    if (this.authService.isAuthenticated()) {
      this.addressService.getAddresses().subscribe({
        next: (addresses) => {
          this.userAddresses = addresses;
          // Sélectionner l'adresse par défaut si disponible
          const defaultAddress = addresses.find((addr: any) => addr.is_default_shipping);
          if (defaultAddress && defaultAddress.id) {
            this.selectedAddressId = defaultAddress.id || null;
            this.fillAddressFromDefault(defaultAddress);
          }
        },
        error: (error) => {
          console.error('Erreur chargement adresses:', error);
        }
      });
    }
  }

  fillAddressFromDefault(address: any): void {
    this.shippingAddress = {
      firstName: address.first_name || '',
      lastName: address.last_name || '',
      email: this.authService.getCurrentUser()?.email || '',
      phone: address.phone || '',
      address: address.address_line_1 || '',
      city: address.city || '',
      postalCode: address.postal_code || '',
      country: address.country || 'Togo'
    };
  }

  selectAddress(address: any): void {
    this.selectedAddressId = address.id;
    this.fillAddressFromDefault(address);
    this.showAddressForm = false; // Fermer le formulaire si ouvert
  }

  // Navigation entre étapes
  goToStep(step: number): void {
    const targetStep = Math.min(step, 2);

    if (targetStep > this.currentStep) {
      if (this.validateCurrentStep()) {
        this.currentStep = targetStep;
      }
    } else {
      this.currentStep = targetStep;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  nextStep(): void {
    if (this.currentStep < 2 && this.validateCurrentStep()) {
      this.currentStep++;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  previousStep(): void {
    if (this.currentStep > 1) {
      this.currentStep--;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  // Validation
  validateCurrentStep(): boolean {
    switch (this.currentStep) {
      case 1:
        return this.validateShippingInfo();
      case 2:
        return true;
      default:
        return true;
    }
  }

  validateShippingInfo(): boolean {
    const s = this.shippingAddress;
    if (!s.firstName || !s.lastName || !s.email || !s.phone || !s.address || !s.city) {
      alert('Veuillez remplir tous les champs obligatoires');
      return false;
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(s.email)) {
      alert('Adresse email invalide');
      return false;
    }

    return true;
  }

  validatePaymentInfo(): boolean {
    if (!this.acceptTerms) {
      alert('Veuillez accepter les conditions générales');
      return false;
    }

    return true;
  }

  // Calculs
  getSubtotal(): number {
    return this.cart ? this.cart.subtotal : this.cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  }

  getShippingCost(): number {
    const selected = this.shippingOptions.find(opt => opt.id === this.shippingMethod);
    return selected ? selected.price : 0;
  }

  getDiscount(): number {
    if (this.appliedCoupon) {
      return this.appliedCoupon.discount_amount || 0;
    }
    return this.cart ? (this.cart.discount_amount || 0) : 0;
  }

  getTotal(): number {
    return Math.max(0, this.getSubtotal() + this.getShippingCost() - this.getDiscount());
  }

  // Soumettre la commande
  submitOrder(): void {
    if (!this.validateCurrentStep()) return;

    // Lancer directement le processus de paiement
    this.isProcessing = true;
    this.processPaymentAndOrder();
  }

  // Déclencher le paiement directement depuis l'étape Expédition (sans passer par l'étape 3)
  submitOrderFromShippingStep(): void {
    if (this.currentStep !== 2) {
      this.submitOrder();
      return;
    }

    if (!this.validateShippingInfo()) {
      this.currentStep = 1;
      return;
    }

    if (!this.validatePaymentInfo()) {
      return;
    }

    if (this.isProcessing) {
      return;
    }

    this.isProcessing = true;
    this.processPaymentAndOrder();
  }

  // Traiter le paiement et créer la commande
  private processPaymentAndOrder(): void {
    this.createOrder();
  }

  // Créer la commande après paiement réussi
  private createOrder(): void {
    this.isProcessing = true;

    if (!this.cart || this.cartItems.length === 0) {
      this.toastService.error('Votre panier est vide');
      this.isProcessing = false;
      return;
    }

    const actualPaymentMethod = this.resolvePaymentMethod();

    const orderData = {
      items: this.cart.items.map(item => ({
        productId: item.product_id,
        quantity: item.quantity,
        variantName: item.variant?.name,
        customization: item.customization
      })),
      deliveryAddress: {
        first_name: this.shippingAddress.firstName,
        last_name: this.shippingAddress.lastName,
        address_line_1: this.shippingAddress.address,
        city: this.shippingAddress.city,
        postal_code: this.shippingAddress.postalCode,
        country: this.shippingAddress.country,
        phone: this.shippingAddress.phone
      },
      billingAddress: this.selectedAddressId ? { address_id: this.selectedAddressId } : undefined,
      paymentMethod: actualPaymentMethod,
      phoneNumber: this.shippingAddress.phone,
      customerNotes: '',
      deliveryMethod: this.shippingMethod,
      couponCode: this.appliedCoupon?.code || this.cart.coupon_code || undefined
    };

    // Créer la commande via l'API
    this.orderService.createOrder(orderData).subscribe({
      next: (response: any) => {
        const payload = response?.data || response;
        const createdOrder = payload?.order || payload;
        const paymentInfo = payload?.payment || null;

        console.log('✅ Commande créée:', response);
        this.isProcessing = false;

        if (paymentInfo?.paymentUrl) {
          // Paiement en ligne : le panier est CONSERVÉ jusqu'à la confirmation
          // du paiement (si l'utilisateur annule chez FedaPay, il retrouve son panier).
          this.toastService.success('Paiement initié, redirection vers FedaPay...');
          window.location.href = paymentInfo.paymentUrl;
          return;
        }

        // Paiement hors ligne (à la livraison, virement) : vider le panier maintenant
        this.cartService.clearCart().subscribe({
          next: () => {
            console.log('✅ Panier vidé après commande');
          },
          error: (err) => {
            console.error('Erreur vidage panier:', err);
          }
        });

        // Rediriger vers la page de confirmation
        this.router.navigate(['/order-confirmation'], {
          queryParams: { orderId: createdOrder.id }
        });

        this.toastService.success(`Commande ${createdOrder.orderNumber || createdOrder.order_number || createdOrder.id} passée avec succès !`);
      },
      error: (error) => {
        console.error('❌ Erreur création commande:', error);
        this.isProcessing = false;
        
        const errorMessage = error.error?.message || 'Erreur lors de la création de la commande';
        this.toastService.error(errorMessage);
      }
    });
  }

  private resolvePaymentMethod(): string {
    // L'opérateur Mobile Money est choisi directement sur la page FedaPay :
    // aucune double saisie côté AfrikMode.
    return this.paymentMethod;
  }
}