# 🔧 GUIDE IMPLÉMENTATION - COMPOSANTS & SERVICES MANQUANTS

---

## 📝 COMPOSANTS À IMPLÉMENTER (URGENT)

### 1. Personal Info Component

**Fichier:** `features/profile/components/personal-info/personal-info.component.ts`

```typescript
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { UserService } from '../../../../core/services/user.service';
import { ToastService } from '../../../../core/services/toast.service';

@Component({
  selector: 'app-personal-info',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="personal-info-container">
      <h2>Informations Personnelles</h2>
      
      <form [formGroup]="personalForm" (ngSubmit)="onSubmit()">
        <div class="form-group">
          <label>Prénom</label>
          <input type="text" formControlName="first_name" class="form-control">
        </div>
        
        <div class="form-group">
          <label>Nom</label>
          <input type="text" formControlName="last_name" class="form-control">
        </div>
        
        <div class="form-group">
          <label>Email</label>
          <input type="email" formControlName="email" class="form-control">
          <small>*Nécessite vérification</small>
        </div>
        
        <div class="form-group">
          <label>Téléphone</label>
          <input type="tel" formControlName="phone" class="form-control">
        </div>
        
        <div class="form-group">
          <label>Date de naissance</label>
          <input type="date" formControlName="date_of_birth" class="form-control">
        </div>
        
        <div class="form-group">
          <label>Genre</label>
          <select formControlName="gender" class="form-control">
            <option value="">Non spécifié</option>
            <option value="male">Homme</option>
            <option value="female">Femme</option>
            <option value="other">Autre</option>
          </select>
        </div>
        
        <button type="submit" class="btn btn-primary" [disabled]="isLoading">
          {{ isLoading ? 'Sauvegarde...' : 'Sauvegarder' }}
        </button>
      </form>
    </div>
  `,
  styles: [`
    .personal-info-container { padding: 20px; max-width: 600px; }
    .form-group { margin-bottom: 15px; }
    label { display: block; margin-bottom: 5px; font-weight: 500; }
    input, select { width: 100%; padding: 10px; border: 1px solid #ccc; }
    .btn { padding: 10px 20px; cursor: pointer; }
  `]
})
export class PersonalInfoComponent implements OnInit {
  personalForm: FormGroup;
  isLoading = false;

  constructor(
    private fb: FormBuilder,
    private userService: UserService,
    private toastService: ToastService
  ) {
    this.personalForm = this.fb.group({
      first_name: ['', Validators.required],
      last_name: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      phone: [''],
      date_of_birth: [''],
      gender: ['']
    });
  }

  ngOnInit(): void {
    this.loadUserData();
  }

  private loadUserData(): void {
    this.userService.getProfile().subscribe({
      next: (user) => {
        this.personalForm.patchValue({
          first_name: user.first_name,
          last_name: user.last_name,
          email: user.email,
          phone: user.phone,
          date_of_birth: user.date_of_birth,
          gender: user.gender
        });
      },
      error: (err) => {
        this.toastService.error('Erreur chargement profil');
      }
    });
  }

  onSubmit(): void {
    if (!this.personalForm.valid) return;
    
    this.isLoading = true;
    this.userService.updateProfile(this.personalForm.value).subscribe({
      next: () => {
        this.isLoading = false;
        this.toastService.success('✅ Profil mis à jour');
      },
      error: (err) => {
        this.isLoading = false;
        this.toastService.error('Erreur mise à jour');
      }
    });
  }
}
```

---

### 2. Security Component (2FA)

**Fichier:** `features/profile/components/security/security.component.ts`

```typescript
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../../core/services/auth.service';
import { ToastService } from '../../../../core/services/toast.service';

@Component({
  selector: 'app-security',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="security-container">
      <h2>Sécurité du Compte</h2>
      
      <!-- Change Password -->
      <div class="section">
        <h3>Changer le mot de passe</h3>
        <form (ngSubmit)="changePassword()">
          <input type="password" [(ngModel)]="passwordForm.current" 
                 name="current" placeholder="Mot de passe actuel">
          <input type="password" [(ngModel)]="passwordForm.new" 
                 name="new" placeholder="Nouveau mot de passe">
          <input type="password" [(ngModel)]="passwordForm.confirm" 
                 name="confirm" placeholder="Confirmer mot de passe">
          <button type="submit" class="btn btn-primary">Changer</button>
        </form>
      </div>
      
      <!-- 2FA Setup -->
      <div class="section">
        <h3>Authentification à Deux Facteurs</h3>
        <p *ngIf="twoFAEnabled">✅ 2FA Activé</p>
        <p *ngIf="!twoFAEnabled">❌ 2FA Désactivé</p>
        
        <button *ngIf="!twoFAEnabled" 
                (click)="setup2FA()" 
                class="btn btn-success">
          Activer 2FA
        </button>
        
        <button *ngIf="twoFAEnabled" 
                (click)="disable2FA()" 
                class="btn btn-danger">
          Désactiver 2FA
        </button>
        
        <!-- 2FA Setup Modal -->
        <div *ngIf="showSetup2FA" class="modal">
          <h4>Scanner le code QR avec Google Authenticator</h4>
          <img [src]="qrCode" alt="QR Code">
          <p>Code: {{ twoFASecret }}</p>
          <input type="text" [(ngModel)]="twoFACode" placeholder="Code 6 chiffres">
          <button (click)="verify2FA()" class="btn btn-primary">Vérifier</button>
          <button (click)="showSetup2FA = false" class="btn btn-secondary">Annuler</button>
        </div>
      </div>
      
      <!-- Sessions -->
      <div class="section">
        <h3>Sessions Actives</h3>
        <div *ngFor="let session of sessions" class="session-item">
          <p>{{ session.device }} - {{ session.ip }}</p>
          <button (click)="revokeSession(session.id)" class="btn btn-small">Déconnecter</button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .security-container { max-width: 600px; padding: 20px; }
    .section { margin: 30px 0; padding: 20px; border: 1px solid #eee; }
    .modal { background: #f5f5f5; padding: 20px; margin: 10px 0; }
    input { width: 100%; padding: 10px; margin: 5px 0; }
    .btn { padding: 10px 15px; margin: 5px; cursor: pointer; }
  `]
})
export class SecurityComponent implements OnInit {
  passwordForm = { current: '', new: '', confirm: '' };
  twoFAEnabled = false;
  showSetup2FA = false;
  qrCode: string | null = null;
  twoFASecret = '';
  twoFACode = '';
  sessions: any[] = [];

  constructor(
    private authService: AuthService,
    private toastService: ToastService
  ) {}

  ngOnInit(): void {
    this.loadSessions();
  }

  changePassword(): void {
    // Implémenter changement mot de passe
  }

  setup2FA(): void {
    this.authService.setup2FA().subscribe({
      next: (response) => {
        this.twoFASecret = response.secret;
        this.qrCode = response.qr_code;
        this.showSetup2FA = true;
      },
      error: (err) => this.toastService.error('Erreur setup 2FA')
    });
  }

  verify2FA(): void {
    this.authService.verify2FA({ code: this.twoFACode }).subscribe({
      next: () => {
        this.toastService.success('✅ 2FA activé');
        this.twoFAEnabled = true;
        this.showSetup2FA = false;
      },
      error: (err) => this.toastService.error('Code incorrect')
    });
  }

  disable2FA(): void {
    // Implémenter désactivation 2FA
  }

  loadSessions(): void {
    // Charger sessions actives
  }

  revokeSession(sessionId: string): void {
    // Révoquer session
  }
}
```

---

### 3. Addresses Component

**Fichier:** `features/profile/components/addresses/addresses.component.ts`

```typescript
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AddressService } from '../../../../core/services/address.service';
import { ToastService } from '../../../../core/services/toast.service';
import { Address } from '../../../../core/models';

@Component({
  selector: 'app-addresses',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="addresses-container">
      <h2>Mes Adresses</h2>
      
      <div class="addresses-list">
        <div *ngFor="let address of addresses" class="address-card">
          <h4>{{ address.label || address.type }}</h4>
          <p>{{ address.first_name }} {{ address.last_name }}</p>
          <p>{{ address.address_line_1 }}<br>{{ address.address_line_2 }}</p>
          <p>{{ address.postal_code }} {{ address.city }}, {{ address.country }}</p>
          <p>{{ address.phone }}</p>
          
          <div class="actions">
            <button (click)="editAddress(address)" class="btn btn-edit">Modifier</button>
            <button (click)="deleteAddress(address.id)" class="btn btn-delete">Supprimer</button>
            <button *ngIf="!address.is_default" 
                    (click)="setDefault(address.id, address.type)" 
                    class="btn btn-primary">
              Par défaut
            </button>
          </div>
        </div>
      </div>
      
      <button (click)="showAddForm = true" class="btn btn-add">+ Ajouter adresse</button>
      
      <!-- Add/Edit Form -->
      <div *ngIf="showAddForm" class="modal">
        <h3>{{ editingId ? 'Modifier' : 'Ajouter' }} Adresse</h3>
        <form [formGroup]="addressForm" (ngSubmit)="saveAddress()">
          <input formControlName="first_name" placeholder="Prénom">
          <input formControlName="last_name" placeholder="Nom">
          <input formControlName="phone" placeholder="Téléphone">
          <input formControlName="address_line_1" placeholder="Adresse">
          <input formControlName="address_line_2" placeholder="Complément">
          <input formControlName="postal_code" placeholder="Code postal">
          <input formControlName="city" placeholder="Ville">
          <select formControlName="country">
            <option *ngFor="let country of countries" [value]="country">{{ country }}</option>
          </select>
          <select formControlName="type">
            <option value="shipping">Livraison</option>
            <option value="billing">Facturation</option>
          </select>
          
          <button type="submit" class="btn btn-primary">Sauvegarder</button>
          <button type="button" (click)="showAddForm = false" class="btn btn-secondary">Annuler</button>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .addresses-container { max-width: 800px; padding: 20px; }
    .addresses-list { display: grid; gap: 15px; margin: 20px 0; }
    .address-card { border: 1px solid #ddd; padding: 15px; border-radius: 8px; }
    .actions { margin-top: 10px; display: flex; gap: 10px; }
    .btn { padding: 8px 12px; cursor: pointer; }
    .modal { background: #f5f5f5; padding: 20px; margin: 20px 0; }
    input, select { width: 100%; padding: 10px; margin: 5px 0; }
  `]
})
export class AddressesComponent implements OnInit {
  addresses: Address[] = [];
  addressForm: FormGroup;
  showAddForm = false;
  editingId: string | null = null;
  countries: string[] = ['Togo', 'Bénin', 'Côte d\'Ivoire', 'Ghana', 'Cameroun'];

  constructor(
    private fb: FormBuilder,
    private addressService: AddressService,
    private toastService: ToastService
  ) {
    this.addressForm = this.fb.group({
      first_name: ['', Validators.required],
      last_name: ['', Validators.required],
      phone: ['', Validators.required],
      address_line_1: ['', Validators.required],
      address_line_2: [''],
      postal_code: [''],
      city: ['', Validators.required],
      country: ['Togo', Validators.required],
      type: ['shipping', Validators.required],
      is_default: [false]
    });
  }

  ngOnInit(): void {
    this.loadAddresses();
  }

  loadAddresses(): void {
    this.addressService.getAddresses().subscribe({
      next: (addresses) => this.addresses = addresses,
      error: (err) => this.toastService.error('Erreur chargement adresses')
    });
  }

  editAddress(address: Address): void {
    this.editingId = address.id || null;
    this.addressForm.patchValue(address);
    this.showAddForm = true;
  }

  saveAddress(): void {
    if (!this.addressForm.valid) return;

    const data = this.addressForm.value;
    
    if (this.editingId) {
      this.addressService.updateAddress(this.editingId, data).subscribe({
        next: () => {
          this.toastService.success('✅ Adresse mise à jour');
          this.loadAddresses();
          this.showAddForm = false;
        },
        error: (err) => this.toastService.error('Erreur mise à jour')
      });
    } else {
      this.addressService.createAddress(data).subscribe({
        next: () => {
          this.toastService.success('✅ Adresse ajoutée');
          this.loadAddresses();
          this.showAddForm = false;
        },
        error: (err) => this.toastService.error('Erreur création')
      });
    }
  }

  deleteAddress(id: string | undefined): void {
    if (!id) return;
    if (confirm('Êtes-vous sûr?')) {
      this.addressService.deleteAddress(id).subscribe({
        next: () => {
          this.toastService.success('✅ Adresse supprimée');
          this.loadAddresses();
        },
        error: (err) => this.toastService.error('Erreur suppression')
      });
    }
  }

  setDefault(id: string | undefined, type: string): void {
    if (!id) return;
    this.addressService.setDefaultAddress(id, type as 'shipping' | 'billing').subscribe({
      next: () => {
        this.loadAddresses();
      },
      error: (err) => this.toastService.error('Erreur')
    });
  }
}
```

---

## 🛠️ SERVICES À AJOUTER

### 1. Coupon Service

**Fichier:** `core/services/coupon.service.ts`

```typescript
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { BaseService } from './base.service';

export interface Coupon {
  id: string;
  code: string;
  discount_type: 'percentage' | 'fixed';
  discount_value: number;
  min_amount?: number;
  max_usage?: number;
  current_usage: number;
  expiry_date?: string;
  active: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class CouponService extends BaseService {

  validateCoupon(code: string): Observable<Coupon> {
    return this.post<Coupon>('/coupons/validate', { code });
  }

  applyCoupon(cartId: string, code: string): Observable<any> {
    return this.post(`/carts/${cartId}/apply-coupon`, { code });
  }

  removeCoupon(cartId: string): Observable<any> {
    return this.post(`/carts/${cartId}/remove-coupon`, {});
  }

  getCouponDiscount(code: string, subtotal: number): Observable<any> {
    return this.post('/coupons/calculate-discount', { code, subtotal });
  }
}
```

---

### 2. Tax Service

**Fichier:** `core/services/tax.service.ts`

```typescript
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { BaseService } from './base.service';

@Injectable({
  providedIn: 'root'
})
export class TaxService extends BaseService {

  calculateTax(items: any[], address: any): Observable<any> {
    return this.post('/tax/calculate', { items, address });
  }

  getTaxRate(country: string, city?: string): Observable<number> {
    return this.get<number>('/tax/rate', { country, city });
  }
}
```

---

### 3. Shipping Service

**Fichier:** `core/services/shipping.service.ts`

```typescript
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { BaseService } from './base.service';

export interface ShippingMethod {
  id: string;
  name: string;
  description: string;
  price: number;
  estimated_days: number;
  icon?: string;
}

@Injectable({
  providedIn: 'root'
})
export class ShippingService extends BaseService {

  getShippingMethods(address: any, items: any[]): Observable<ShippingMethod[]> {
    return this.post<ShippingMethod[]>('/shipping/methods', { address, items });
  }

  calculateShipping(method: string, weight: number, address: any): Observable<number> {
    return this.post<number>('/shipping/calculate', { method, weight, address });
  }

  trackOrder(orderNumber: string): Observable<any> {
    return this.get(`/shipping/track/${orderNumber}`);
  }

  getShippingLabel(orderId: string): Observable<any> {
    return this.post(`/shipping/${orderId}/label`, {});
  }
}
```

---

## 🔌 MODÈLES À AJOUTER/COMPLÉTER

### Ajouter à `core/models/index.ts`:

```typescript
export * from './api-response.model';
export * from './address.model';
export * from './cart.model';
export * from './category.model';
export * from './notification.model';
export * from './order.model';
export * from './payment.model';
export * from './review.model';
export * from './store.model';
export * from './ticket.model';
export * from './product.model';
export * from './user.model';
// ➕ Ajouter:
export * from './coupon.model';
export * from './shipping.model';
export * from './tax.model';
```

### Créer `coupon.model.ts`:

```typescript
export interface Coupon {
  id: string;
  code: string;
  discount_type: 'percentage' | 'fixed';
  discount_value: number;
  min_amount?: number;
  max_usage?: number;
  current_usage: number;
  expiry_date?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface CouponValidation {
  valid: boolean;
  coupon: Coupon;
  discount_amount: number;
  message?: string;
}
```

---

## 📋 INTÉGRATION DANS CHECKOUT

**Modification `checkout.component.ts`:**

```typescript
// Ajouter:
constructor(
  private paymentSimulationService: PaymentSimulationService,
  private cartService: CartService,
  private orderService: OrderService,
  private addressService: AddressService,
  private authService: AuthService,
  private router: Router,
  private toastService: ToastService,
  private imageService: ImageService,
  private couponService: CouponService, // ➕ NOUVEAU
  private shippingService: ShippingService, // ➕ NOUVEAU
  private taxService: TaxService // ➕ NOUVEAU
) {}

// Ajouter méthode:
applyCoupon(): void {
  const code = prompt('Code coupon:');
  if (!code) return;
  
  this.couponService.applyCoupon(this.cart!.id, code).subscribe({
    next: (response) => {
      this.cart = response.cart;
      this.toastService.success(`✅ Coupon appliqué: -${response.discount_amount}`);
    },
    error: (err) => this.toastService.error('Coupon invalide')
  });
}

// Modifier calculateTotals:
calculateTotals(): void {
  if (!this.cart) return;
  
  // Calculer taxes
  this.taxService.calculateTax(
    this.cart.items,
    this.shippingAddress
  ).subscribe({
    next: (tax) => {
      this.cart!.tax_amount = tax;
      this.updateTotals();
    }
  });
}
```

---

## 🚀 ORDRE D'IMPLÉMENTATION

```
1. Personal Info Component (1-2h)
   - Formulaire avec validation
   - Chargement données utilisateur
   - Sauvegarde modifications

2. Addresses Component (2-3h)
   - Liste adresses
   - CRUD opérations
   - Adresse par défaut

3. Security Component (2-3h)
   - Change password
   - 2FA setup
   - Sessions management

4. Coupon Service (1h)
   - Validation coupon
   - Application panier
   - Calcul remise

5. Shipping Service (1-2h)
   - Méthodes livraison
   - Calcul frais
   - Suivi

6. Tax Service (1h)
   - Calcul taxes
   - Par région/pays
   - Affichage détails

7. Intégration Checkout (2h)
   - Ajouter services
   - Recalculer totaux
   - Afficher détails

✅ TOTAL: ~12-15 heures
```

---

## 🧪 TESTING (Après implémentation)

```
Personal Info:
[ ] Load existing data
[ ] Update field
[ ] Validation errors
[ ] Submit + success

Addresses:
[ ] List all
[ ] Add new
[ ] Edit existing
[ ] Delete
[ ] Set default

Security:
[ ] Change password
[ ] Setup 2FA
[ ] Verify code
[ ] Sessions list
[ ] Revoke session

Coupon:
[ ] Valid coupon
[ ] Invalid coupon
[ ] Expired coupon
[ ] Min amount not met
[ ] Success message

Checkout Integration:
[ ] Shipping methods appear
[ ] Tax calculated
[ ] Coupon applied
[ ] Totals updated
[ ] Order created
```

---

**Utiliser ce guide pour implémenter les composants manquants**
