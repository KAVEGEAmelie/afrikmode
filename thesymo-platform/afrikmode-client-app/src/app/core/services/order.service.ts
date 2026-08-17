// src/app/core/services/order.service.ts
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from '../../../environments/environment';
import { Order, PaginatedResponse, TrackingInfo } from '../models';

@Injectable({
  providedIn: 'root'
})
export class OrderService {
  private baseUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  private getHeaders() {
    const token = localStorage.getItem('auth_token');
    const headers: any = {
      'Content-Type': 'application/json',
      'Accept': 'application/json'
    };
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    return headers;
  }

  private buildParams(params?: any): HttpParams {
    let httpParams = new HttpParams();
    if (params) {
      Object.keys(params).forEach(key => {
        const value = params[key];
        if (value !== null && value !== undefined && value !== '') {
          httpParams = httpParams.set(key, value.toString());
        }
      });
    }
    return httpParams;
  }

  getOrders(params?: any): Observable<PaginatedResponse<Order>> {
    return this.http.get<PaginatedResponse<Order>>(`${this.baseUrl}/orders`, {
      headers: this.getHeaders(),
      params: params ? this.buildParams(params) : undefined
    });
  }

  getOrder(id: string): Observable<Order> {
    return this.http.get<any>(`${this.baseUrl}/orders/${id}`, {
      headers: this.getHeaders()
    }).pipe(
      map(response => {
        const order = response.data || response;
        console.log('📦 Raw order from API:', order);
        
        // Mapper les items avec les images
        const mappedItems = (order.items || []).map((item: any) => {
          let imageUrl = 'assets/images/products/default.jpg';
          if (item.imageUrl) {
            imageUrl = item.imageUrl.startsWith('http')
              ? item.imageUrl
              : `http://localhost:3001/uploads/${item.imageUrl.replace(/^\/?uploads\//, '').replace(/^\//, '')}`;
          }
          
          return {
            id: item.id,
            product_id: item.productId,
            product: {
              id: item.productId,
              name: item.productName,
              slug: item.productSlug || '',
              image_url: imageUrl,
              images: [imageUrl]
            },
            variant_name: item.variantName,
            variant_attributes: item.variantAttributes,
            quantity: item.quantity,
            unit_price: item.unitPrice,
            total_price: item.totalPrice,
            status: item.status
          };
        });
        
        // Mapper la commande complète
        const mappedOrder: Order = {
          id: order.id,
          order_number: order.orderNumber || order.order_number,
          user_id: order.userId || order.user_id,
          status: order.status,
          payment_status: order.paymentStatus || order.payment_status,
          items: mappedItems,
          subtotal: order.subtotal || 0,
          tax_amount: order.taxAmount || order.tax_amount || 0,
          shipping_cost: order.shippingCost || order.shipping_cost || 0,
          discount_amount: order.discountAmount || order.discount_amount || 0,
          total: order.totalAmount || order.total_amount || order.total || 0,
          currency: order.currency || 'FCFA',
          shipping_address: order.deliveryAddress || order.delivery_address || order.shippingAddress || order.shipping_address,
          billing_address: order.billingAddress || order.billing_address,
          payment_method: order.paymentMethod || order.payment_method,
          payment_provider: order.paymentProvider || order.payment_provider,
          tracking_info: order.trackingInfo || order.tracking_info,
          carrier: order.carrier || null,
          tracking_number: order.trackingNumber || order.tracking_number || null,
          tracking_url: order.trackingUrl || order.tracking_url || null,
          estimated_delivery_date: order.estimatedDeliveryDate || order.estimated_delivery_date || null,
          custom_carrier_name: order.customCarrierName || order.custom_carrier_name || null,
          custom_carrier_phone: order.customCarrierPhone || order.custom_carrier_phone || null,
          custom_carrier_email: order.customCarrierEmail || order.custom_carrier_email || null,
          notes: order.customerNotes || order.customer_notes || order.notes,
          created_at: this.ensureDateString(order.createdAt || order.created_at),
          updated_at: this.ensureDateString(order.updatedAt || order.updated_at),
          delivered_at: order.deliveredAt || order.delivered_at || order.actualDeliveryDate || order.actual_delivery_date || null,
          confirmed_at: order.confirmedAt || order.confirmed_at || null
        };
        
        console.log('✅ Mapped order:', mappedOrder);
        return mappedOrder;
      })
    );
  }

  createOrder(orderData: any): Observable<Order> {
    return this.http.post<Order>(`${this.baseUrl}/orders`, orderData, {
      headers: this.getHeaders()
    });
  }

  cancelOrder(id: string, reason?: string): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/orders/${id}/cancel`, { reason }, {
      headers: this.getHeaders()
    });
  }

  deleteOrder(id: string): Observable<any> {
    return this.http.delete<any>(`${this.baseUrl}/orders/${id}`, {
      headers: this.getHeaders()
    });
  }

  confirmDelivery(id: string, data?: { notes?: string }): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/orders/${id}/confirm-delivery`, data || {}, {
      headers: this.getHeaders()
    });
  }

  requestReturn(id: string, items: any[], reason: string): Observable<any> {
    return this.http.post(`${this.baseUrl}/orders/${id}/return`, { items, reason }, {
      headers: this.getHeaders()
    });
  }

  getTrackingInfo(id: string): Observable<TrackingInfo> {
    return this.http.get<any>(`${this.baseUrl}/orders/${id}/tracking`, {
      headers: this.getHeaders()
    }).pipe(
      map(response => {
        const data = response?.data || response || {};
        const tracking: TrackingInfo = {
          carrier: data.carrier || '',
          tracking_number: data.trackingNumber || data.tracking_number || '',
          tracking_url: data.trackingUrl || data.tracking_url || undefined,
          status: data.currentStatus || data.status || '',
          estimated_delivery: data.estimatedDelivery || data.estimatedDeliveryDate || data.estimated_delivery || undefined,
          updates: (data.updates || data.statusHistory || []).map((u: any) => ({
            date: u.date,
            status: u.status,
            description: u.notes || u.description || '',
            location: u.location || null
          }))
        };
        return tracking;
      })
    );
  }

  downloadInvoice(id: string): Observable<Blob> {
    return this.http.get(`${this.baseUrl}/orders/${id}/invoice`, {
      headers: this.getHeaders(),
      responseType: 'blob'
    });
  }

  reorder(id: string): Observable<any> {
    return this.http.post(`${this.baseUrl}/orders/${id}/reorder`, {}, {
      headers: this.getHeaders()
    });
  }

  getShippingOptions(): Observable<any[]> {
    return this.http.get<any[]>(`${this.baseUrl}/orders/shipping/options`, {
      headers: this.getHeaders()
    });
  }

  // Helper pour s'assurer que la date est une chaîne
  private ensureDateString(date: any): string {
    if (!date) return new Date().toISOString();
    if (typeof date === 'string') return date;
    if (date instanceof Date) return date.toISOString();
    if (typeof date === 'object' && date.seconds) {
      // Timestamp Firestore
      return new Date(date.seconds * 1000).toISOString();
    }
    return new Date().toISOString();
  }
}