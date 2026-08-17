import { Injectable } from '@angular/core';
import { Observable, forkJoin, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { ApiService } from './api.service';

export interface VendorDashboard {
  stats: {
    totalSales: number;
    totalOrders: number;
    totalProducts: number;
    pendingOrders: number;
    activeCustomers: number;
    averageRating: number;
    revenueGrowth: number;
    ordersGrowth: number;
    productsGrowth: number;
  };
  recentActivities: any[];
  topProducts: any[];
  revenueChart: any;
  ordersChart: any;
}

export interface VendorProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  storeName: string;
  description: string;
  address: string;
  city: string;
  country: string;
  status: string;
  isVerified: boolean;
  avatar?: string;
  createdAt: string;
  updatedAt: string;
}

export interface VendorProduct {
  id: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  category: string;
  images: string[];
  status: string;
  createdAt: string;
  updatedAt: string;
  views?: number;
  sales?: number;
  averageRating?: number;
}

export interface VendorOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  total: number;
  status: string;
  items: any[];
  createdAt: string;
  updatedAt: string;
}

@Injectable({
  providedIn: 'root'
})
export class VendorService {
  constructor(
    private apiService: ApiService,
    private http: HttpClient
  ) {}

  // Dashboard
  getDashboard(): Observable<VendorDashboard> {
    return this.apiService.get<any>('vendor/dashboard').pipe(
      map((response: any) => {
        // L'API retourne { data: { stats: {...}, ... } }
        return response.data || response;
      })
    );
  }

  // Profil vendeur
  getProfile(): Observable<VendorProfile> {
    return this.apiService.get<VendorProfile>('vendor/profile');
  }

  updateProfile(profile: Partial<VendorProfile>): Observable<VendorProfile> {
    return this.apiService.put<VendorProfile>('vendor/profile', profile);
  }

  // Produits
  getProducts(params?: { page?: number; limit?: number; status?: string; category?: string; search?: string }): Observable<{ products: VendorProduct[], total: number }> {
    // Par défaut, charger 50 produits par page pour de meilleures performances
    const queryParams = {
      page: params?.page || 1,
      limit: params?.limit || 50,
      ...(params?.status && { status: params.status }),
      ...(params?.category && { category: params.category }),
      ...(params?.search && { search: params.search })
    };
    
    return this.apiService.get<any>('vendor/products', queryParams).pipe(
      map((response: any) => {
        // Adapter la réponse du backend à la structure attendue par le frontend
        if (response.success && response.data) {
          return {
            products: response.data.products || [],
            total: response.data.pagination?.total || 0
          };
        }
        return { products: [], total: 0 };
      })
    );
  }

  getProduct(id: string): Observable<VendorProduct> {
    return this.apiService.get<VendorProduct>(`vendor/products/${id}`);
  }

  createProduct(productData: any): Observable<VendorProduct> {
    // Utiliser FormData pour envoyer les images
    const formData = this.createProductFormData(productData);
    const token = localStorage.getItem('auth_token') || localStorage.getItem('access_token');
    const headers = new HttpHeaders({
      'Authorization': token ? `Bearer ${token}` : ''
      // Ne pas définir Content-Type pour FormData
    });

    return this.http.post<any>(`${environment.apiUrl}/vendor/products`, formData, { headers }).pipe(
      map((response: any) => {
        if (response.success && response.data) {
          return response.data;
        }
        return response;
      })
    );
  }

  updateProduct(id: string, productData: any): Observable<VendorProduct> {
    // Utiliser FormData pour envoyer les images
    const formData = this.createProductFormData(productData);
    const token = localStorage.getItem('auth_token') || localStorage.getItem('access_token');
    const headers = new HttpHeaders({
      'Authorization': token ? `Bearer ${token}` : ''
    });

    return this.http.put<any>(`${environment.apiUrl}/vendor/products/${id}`, formData, { headers }).pipe(
      map((response: any) => {
        if (response.success && response.data) {
          return response.data;
        }
        return response;
      })
    );
  }

  /**
   * Crée un FormData à partir des données du produit
   */
  private createProductFormData(productData: any): FormData {
    const formData = new FormData();

    // Données de base
    if (productData.name) formData.append('name', productData.name);
    if (productData.description) formData.append('description', productData.description);
    if (productData.shortDescription) formData.append('short_description', productData.shortDescription);
    if (productData.price) formData.append('price', productData.price.toString());
    if (productData.compareAtPrice) formData.append('compare_at_price', productData.compareAtPrice.toString());
    if (productData.sku) formData.append('sku', productData.sku);
    if (productData.status) formData.append('status', productData.status);
    if (productData.category) formData.append('category', productData.category);
    if (productData.stockQuantity !== undefined) formData.append('stock_quantity', productData.stockQuantity.toString());

    // Propriétés africaines
    if (productData.fabricType) formData.append('fabric_type', productData.fabricType);
    if (productData.genderTarget) formData.append('gender_target', productData.genderTarget);
    if (productData.ageGroup) formData.append('age_group', productData.ageGroup);
    if (productData.season) formData.append('season', productData.season);
    if (productData.occasion) formData.append('occasion', productData.occasion);
    if (productData.culturalSignificance) formData.append('cultural_significance', productData.culturalSignificance);

    // Artisan
    if (productData.artisanName) formData.append('artisan_name', productData.artisanName);
    if (productData.artisanStory) formData.append('artisan_story', productData.artisanStory);
    if (productData.artisanLocation) formData.append('artisan_location', productData.artisanLocation);

    // Booleans
    if (productData.handmade !== undefined) formData.append('handmade', productData.handmade.toString());
    if (productData.customizable !== undefined) formData.append('customizable', productData.customizable.toString());
    if (productData.featured !== undefined) formData.append('featured', productData.featured.toString());

    // Arrays
    if (productData.colorsAvailable && Array.isArray(productData.colorsAvailable)) {
      formData.append('colors_available', JSON.stringify(productData.colorsAvailable));
    }
    if (productData.sizesAvailable && Array.isArray(productData.sizesAvailable)) {
      formData.append('sizes_available', JSON.stringify(productData.sizesAvailable));
    }
    if (productData.materials && Array.isArray(productData.materials)) {
      formData.append('materials', JSON.stringify(productData.materials));
    }
    if (productData.tags && Array.isArray(productData.tags)) {
      formData.append('tags', JSON.stringify(productData.tags));
    }

    // Dimensions
    if (productData.weight) formData.append('weight', productData.weight.toString());
    if (productData.dimensions) {
      formData.append('dimensions', JSON.stringify(productData.dimensions));
    }

    // Instructions
    if (productData.careInstructions) formData.append('care_instructions', productData.careInstructions);

    // SEO
    if (productData.metaTitle) formData.append('meta_title', productData.metaTitle);
    if (productData.metaDescription) formData.append('meta_description', productData.metaDescription);

    // Images - fichiers uploadés
    if (productData.imageFiles && Array.isArray(productData.imageFiles) && productData.imageFiles.length > 0) {
      productData.imageFiles.forEach((file: File) => {
        if (file) {
          formData.append('images', file);
        }
      });
    }

    // Images existantes (pour les mises à jour)
    if (productData.existingImages !== undefined) {
      formData.append('existing_images', JSON.stringify(productData.existingImages || []));
    }

    return formData;
  }

  deleteProduct(id: string): Observable<any> {
    return this.apiService.delete<any>(`vendor/products/${id}`);
  }

  uploadProductImages(productId: string, files: File[]): Observable<any> {
    const formData = new FormData();
    files.forEach(file => {
      formData.append('product_images', file);
    });

    const token = localStorage.getItem('auth_token') || localStorage.getItem('access_token');
    const headers = new HttpHeaders({
      'Authorization': token ? `Bearer ${token}` : ''
    });

    return this.http.post<any>(`${environment.apiUrl}/vendor/products/${productId}/images`, formData, {
      headers
    });
  }

  exportProducts(params?: any): Observable<Blob> {
    const token = localStorage.getItem('auth_token') || localStorage.getItem('access_token');
    const headers = new HttpHeaders({
      'Authorization': token ? `Bearer ${token}` : ''
    });

    return this.http.get(`${environment.apiUrl}/vendor/products/export`, {
      headers,
      params: { ...params, format: 'csv' },
      responseType: 'blob'
    });
  }

  // Commandes
  getOrders(params?: any): Observable<{ orders: VendorOrder[], total: number }> {
    return this.apiService.get<any>('vendor/orders', params).pipe(
      map((response: any) => {
        // L'API retourne { data: { orders: [...], pagination: {...} } }
        if (response.data) {
          return {
            orders: response.data.orders || [],
            total: response.data.pagination?.total || 0
          };
        }
        // Fallback si la structure est différente
        return {
          orders: response.orders || [],
          total: response.total || 0
        };
      })
    );
  }

  getOrder(id: string): Observable<VendorOrder> {
    return this.apiService.get<VendorOrder>(`vendor/orders/${id}`);
  }

  updateOrderStatus(id: string, status: string, additionalData?: any): Observable<VendorOrder> {
    const payload = { 
      status,
      ...additionalData 
    };
    return this.apiService.put<VendorOrder>(`vendor/orders/${id}/status`, payload);
  }

  updateOrderShipping(id: string, shippingData: any): Observable<VendorOrder> {
    const payload: any = {
      status: 'shipped',
      tracking_number: shippingData.trackingNumber,
      carrier: shippingData.carrier,
      shipping_date: shippingData.shippingDate,
      tracking_url: shippingData.trackingUrl,
      estimated_delivery_date: shippingData.estimatedDelivery,
      notes: shippingData.notes
    };
    // Informations du livreur sélectionné (livreur personnel ou entreprise)
    if (shippingData.carrierObj) {
      payload.custom_carrier_name = shippingData.carrierObj.name;
      payload.custom_carrier_phone = shippingData.carrierObj.whatsapp || shippingData.carrierObj.phone || null;
      payload.custom_carrier_email = shippingData.carrierObj.email || null;
    }
    return this.apiService.put<VendorOrder>(`vendor/orders/${id}/status`, payload);
  }

  exportOrders(params?: any): Observable<Blob> {
    const token = localStorage.getItem('auth_token') || localStorage.getItem('access_token');
    const headers = new HttpHeaders({
      'Authorization': token ? `Bearer ${token}` : ''
    });

    return this.http.get(`${environment.apiUrl}/vendor/orders/export`, {
      headers,
      params: { ...params, format: params?.format || 'csv' },
      responseType: 'blob'
    });
  }

  // Finances
  getFinances(params?: any): Observable<any> {
    return this.apiService.get<any>('vendor/finances/revenue', params);
  }

  getBalance(): Observable<any> {
    return this.apiService.get<any>('vendor/finances/balance');
  }

  getTransactions(params?: any): Observable<any> {
    return this.apiService.get<any>('vendor/finances/transactions', params);
  }

  getPayouts(params?: any): Observable<any> {
    return this.apiService.get<any>('vendor/finances/payouts', params);
  }

  requestPayout(data: any): Observable<any> {
    return this.apiService.post<any>('vendor/finances/payouts/request', data);
  }

  cancelPayout(payoutId: string): Observable<any> {
    return this.apiService.post<any>(`vendor/finances/payouts/${payoutId}/cancel`, {});
  }

  getPaymentMethods(): Observable<any> {
    return this.apiService.get<any>('vendor/finances/payment-methods');
  }

  addPaymentMethod(data: any): Observable<any> {
    return this.apiService.post<any>('vendor/finances/payment-methods', data);
  }

  exportFinancialData(params?: any): Observable<Blob> {
    const token = localStorage.getItem('auth_token') || localStorage.getItem('access_token');
    const headers = new HttpHeaders({
      'Authorization': token ? `Bearer ${token}` : ''
    });

    return this.http.get(`${environment.apiUrl}/vendor/finances/export`, {
      headers,
      params: { ...params, format: 'csv' },
      responseType: 'blob'
    });
  }

  getRevenueChart(params?: any): Observable<any> {
    return this.apiService.get<any>('vendor/finances/revenue-chart', params);
  }

  // Analytics
  getAnalytics(params?: any): Observable<any> {
    return this.apiService.get<any>('vendor/analytics', params);
  }

  getAnalyticsDashboard(params?: any): Observable<any> {
    return this.apiService.get<any>('vendor/analytics/dashboard', params);
  }

  getSalesReport(params?: any): Observable<any> {
    return this.apiService.get<any>('vendor/analytics/sales', params);
  }

  getProductsReport(params?: any): Observable<any> {
    return this.apiService.get<any>('vendor/analytics/products', params);
  }

  getCustomersReport(params?: any): Observable<any> {
    return this.apiService.get<any>('vendor/analytics/customers', params);
  }

  getTrafficReport(params?: any): Observable<any> {
    return this.apiService.get<any>('vendor/analytics/traffic', params);
  }

  getConversionsReport(params?: any): Observable<any> {
    return this.apiService.get<any>('vendor/analytics/conversions', params);
  }

  // Messages
  getMessages(params?: any): Observable<any> {
    return this.apiService.get<any>('vendor/messages', params);
  }

  getConversationMessages(conversationId: string): Observable<any> {
    return this.apiService.get<any>(`vendor/messages/conversations/${conversationId}`);
  }

  replyToConversation(conversationId: string, message: string): Observable<any> {
    return this.apiService.post<any>(`vendor/messages/conversations/${conversationId}/send`, { message });
  }

  sendMessage(message: any): Observable<any> {
    return this.apiService.post<any>('vendor/messages', message);
  }

  // Notifications
  getNotifications(params?: any): Observable<any> {
    return this.apiService.get<any>('vendor/notifications', params);
  }

  markNotificationAsRead(id: string): Observable<any> {
    return this.apiService.put<any>(`vendor/notifications/${id}/read`, {});
  }

  markAllNotificationsAsRead(): Observable<any> {
    return this.apiService.put<any>('vendor/notifications/read-all', {});
  }

  // Avis
  getReviews(params?: any): Observable<any> {
    return this.apiService.get<any>('vendor/reviews', params);
  }

  replyToReview(reviewId: string, reply: string): Observable<any> {
    return this.apiService.post<any>(`vendor/reviews/${reviewId}/reply`, { reply });
  }

  // Stock
  getInventory(params?: any): Observable<any> {
    return this.apiService.get<any>('vendor/inventory', params);
  }

  updateStock(productId: string, stock: number): Observable<any> {
    return this.apiService.put<any>(`vendor/products/${productId}/stock`, { stock });
  }

  // Livraison
  getShippingMethods(): Observable<any> {
    return forkJoin({
      carriers: this.apiService.get<any>('vendor/shipping/carriers').pipe(catchError(() => of(null))),
      zones: this.apiService.get<any>('vendor/shipping/zones').pipe(catchError(() => of(null)))
    }).pipe(
      map(({ carriers, zones }: any) => ({
        carriers: carriers?.data?.carriers || carriers?.carriers || [],
        zones: zones?.data?.zones || zones?.zones || []
      }))
    );
  }

  updateShippingMethod(methodId: string, data: any): Observable<any> {
    return this.apiService.put<any>(`vendor/shipping/zones/${methodId}`, data);
  }

  // Fidélité
  getLoyaltyProgram(): Observable<any> {
    return this.apiService.get<any>('vendor/loyalty/program').pipe(
      map((res: any) => res?.data || res)
    );
  }

  updateLoyaltyProgram(data: any): Observable<any> {
    return this.apiService.put<any>('vendor/loyalty/program', data);
  }

  // Marketing Campaigns
  getMarketingCampaigns(params?: any): Observable<any> {
    return this.apiService.get<any>('vendor/marketing/campaigns', params);
  }

  createMarketingCampaign(campaign: any): Observable<any> {
    return this.apiService.post<any>('vendor/marketing/campaigns', campaign);
  }

  updateMarketingCampaign(id: string, campaign: any): Observable<any> {
    return this.apiService.put<any>(`vendor/marketing/campaigns/${id}`, campaign);
  }

  deleteMarketingCampaign(id: string): Observable<any> {
    return this.apiService.delete<any>(`vendor/marketing/campaigns/${id}`);
  }

  // Coupons
  getCoupons(params?: any): Observable<any> {
    return this.apiService.get<any>('vendor/marketing/coupons', params);
  }

  createCoupon(coupon: any): Observable<any> {
    return this.apiService.post<any>('vendor/marketing/coupons', coupon);
  }

  toggleCouponStatus(id: string): Observable<any> {
    return this.apiService.patch<any>(`vendor/marketing/coupons/${id}/toggle`, {});
  }

  getMarketingStats(): Observable<any> {
    return this.apiService.get<any>('vendor/marketing/stats');
  }

  // Email Marketing
  getEmailCampaigns(): Observable<any> {
    return this.apiService.get<any>('vendor/email-marketing/campaigns');
  }

  createEmailCampaign(campaign: any): Observable<any> {
    return this.apiService.post<any>('vendor/email-marketing/campaigns', campaign);
  }

  updateEmailCampaign(id: string, campaign: any): Observable<any> {
    return this.apiService.put<any>(`vendor/email-marketing/campaigns/${id}`, campaign);
  }

  deleteEmailCampaign(id: string): Observable<any> {
    return this.apiService.delete<any>(`vendor/email-marketing/campaigns/${id}`);
  }

  sendEmailCampaign(id: string): Observable<any> {
    return this.apiService.post<any>(`vendor/email-marketing/campaigns/${id}/send`, {});
  }

  getSubscribers(): Observable<any> {
    return this.apiService.get<any>('vendor/email-marketing/subscribers');
  }

  // Paramètres
  getSettings(): Observable<any> {
    return this.apiService.get<any>('vendor/settings');
  }

  updateSettings(settings: any): Observable<any> {
    return this.apiService.put<any>('vendor/settings', settings);
  }

  // Upload de pièces jointes pour les messages
  uploadMessageAttachment(formData: FormData): Observable<any> {
    // Utiliser directement HttpClient pour FormData (pas besoin de Content-Type header)
    const token = localStorage.getItem('auth_token') || localStorage.getItem('access_token');
    const headers = new HttpHeaders({
      'Authorization': token ? `Bearer ${token}` : ''
      // Ne pas définir Content-Type, le navigateur le fera automatiquement pour FormData
    });
    
    return this.http.post<any>(`${environment.apiUrl}/vendor/messages/attachments`, formData, {
      headers
    });
  }
}

