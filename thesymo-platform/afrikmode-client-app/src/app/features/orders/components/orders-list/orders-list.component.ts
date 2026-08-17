// src/app/features/orders/components/orders-list/orders-list.component.ts
import { Component, OnInit } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { CommonModule, NgIf, NgFor } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { OrderService } from '../../../../core/services/order.service';
import { PaymentService } from '../../../../core/services/payment.service';
import { ToastService } from '../../../../core/services/toast.service';
import { Order } from '../../../../core/models/order.model';

@Component({
  selector: 'app-orders-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, NgIf, NgFor],
  templateUrl: './orders-list.component.html',
  styleUrls: ['./orders-list.component.scss']
})
export class OrdersListComponent implements OnInit {
  
  orders: Order[] = [];
  filteredOrders: Order[] = [];
  isLoading = true;
  error: string | null = null;

  // Filters
  selectedStatus: string = 'all';
  searchQuery: string = '';
  sortBy: 'date' | 'amount' = 'date';
  sortOrder: 'asc' | 'desc' = 'desc';

  // Pagination
  currentPage = 1;
  itemsPerPage = 10;
  totalItems = 0;
  continuingPaymentOrderId: string | null = null;

  // Modale de suppression
  showDeleteModal = false;
  orderToDelete: { id: string; number: string } | null = null;
  isDeleting = false;

  // Status options
  statusOptions = [
    { value: 'all', label: 'Toutes les commandes', icon: 'fa-list', color: '#6c757d' },
    { value: 'pending', label: 'En attente', icon: 'fa-clock', color: '#ffc107' },
    { value: 'processing', label: 'En préparation', icon: 'fa-box-open', color: '#17a2b8' },
    { value: 'shipped', label: 'Expédiée', icon: 'fa-shipping-fast', color: '#007bff' },
    { value: 'in_transit', label: 'En transit', icon: 'fa-truck', color: '#6f42c1' },
    { value: 'out_for_delivery', label: 'En cours de livraison', icon: 'fa-dolly', color: '#fd7e14' },
    { value: 'delivered', label: 'Livrée', icon: 'fa-check-circle', color: '#28a745' },
    { value: 'cancelled', label: 'Annulée', icon: 'fa-times-circle', color: '#dc3545' }
  ];

  constructor(
    private orderService: OrderService,
    private paymentService: PaymentService,
    private toastService: ToastService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadOrders();
  }

  loadOrders(): void {
    this.isLoading = true;
    this.error = null;

    const params = {
      page: this.currentPage,
      per_page: this.itemsPerPage,
      status: this.selectedStatus !== 'all' ? this.selectedStatus : undefined,
      sort_by: this.sortBy,
      sort_order: this.sortOrder
    };

    this.orderService.getOrders(params).subscribe({
      next: (response) => {
        console.log('📦 Orders API response:', response.data);
        
        // Mapper les données de l'API vers le modèle Order
        this.orders = response.data.map((order: any) => {
          const mappedItems = (order.items || []).map((item: any) => {
            console.log('🔍 Mapping item:', item);
            
            // Construire l'URL de l'image
            let imageUrl = 'assets/images/products/default.jpg';
            if (item.imageUrl) {
              imageUrl = item.imageUrl.startsWith('http')
                ? item.imageUrl
                : `http://localhost:3001/uploads/${item.imageUrl.replace(/^\/?uploads\//, '').replace(/^\//, '')}`;
            }
            
            return {
              id: item.productId || item.id || Math.random().toString(),
              product_id: item.productId,
              product: {
                id: item.productId,
                name: item.productName || 'Produit',
                slug: item.productSlug || '',
                image_url: imageUrl,
                images: [imageUrl]
              },
              quantity: item.quantity || 1,
              unit_price: item.unitPrice || 0,
              total_price: item.totalPrice || 0,
              status: item.status || 'pending'
            };
          });
          
          return {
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
            shipping_address: order.shippingAddress || order.shipping_address,
            billing_address: order.billingAddress || order.billing_address,
            payment_method: order.paymentMethod || order.payment_method,
            payment_provider: order.paymentProvider || order.payment_provider,
            tracking_info: order.trackingInfo || order.tracking_info,
            notes: order.notes,
            created_at: this.ensureDateString(order.createdAt || order.created_at),
            updated_at: this.ensureDateString(order.updatedAt || order.updated_at),
            delivered_at: this.ensureDateString(order.deliveredAt || order.delivered_at),
            confirmed_at: this.ensureDateString(order.confirmedAt || order.confirmed_at)
          };
        });
        
        console.log('✅ Mapped orders:', this.orders);
        
        // Vérifier si la réponse a 'total' ou 'total_items' ou utiliser la longueur
        this.totalItems = (response as any).total || (response as any).total_items || response.data.length;
        this.applyFilters();
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error loading orders:', err);
        this.error = 'Erreur lors du chargement des commandes';
        this.isLoading = false;
      }
    });
  }

  applyFilters(): void {
    let filtered = [...this.orders];

    // Search filter
    if (this.searchQuery.trim()) {
      const query = this.searchQuery.toLowerCase();
      filtered = filtered.filter(order => 
        order.order_number.toLowerCase().includes(query) ||
        order.items.some(item => item.product.name.toLowerCase().includes(query))
      );
    }

    this.filteredOrders = filtered;
  }

  onStatusChange(status: string): void {
    this.selectedStatus = status;
    this.currentPage = 1;
    this.loadOrders();
  }

  onSearch(): void {
    this.applyFilters();
  }

  onSort(field: 'date' | 'amount'): void {
    if (this.sortBy === field) {
      this.sortOrder = this.sortOrder === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortBy = field;
      this.sortOrder = 'desc';
    }
    this.loadOrders();
  }

  viewOrder(orderId: string): void {
    this.router.navigate(['/orders', orderId]);
  }

  trackOrder(orderId: string): void {
    this.router.navigate(['/orders', orderId, 'tracking']);
  }

  reorder(orderId: string): void {
    this.orderService.reorder(orderId).subscribe({
      next: () => {
        this.toastService.success('Articles ajoutés au panier !');
        this.router.navigate(['/cart']);
      },
      error: (err) => {
        console.error('Error reordering:', err);
        this.toastService.error('Erreur lors de la recommande');
      }
    });
  }

  downloadInvoice(orderId: string): void {
    this.orderService.downloadInvoice(orderId).subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `facture-${orderId}.pdf`;
        link.click();
        window.URL.revokeObjectURL(url);
      },
      error: (err) => {
        console.error('Error downloading invoice:', err);
        this.toastService.error('Erreur lors du téléchargement de la facture');
      }
    });
  }

  deleteOrder(orderId: string, orderNumber: string): void {
    this.orderToDelete = { id: orderId, number: orderNumber };
    this.showDeleteModal = true;
  }

  closeDeleteModal(): void {
    this.showDeleteModal = false;
    this.orderToDelete = null;
  }

  confirmDeleteOrder(): void {
    if (!this.orderToDelete || this.isDeleting) return;

    this.isDeleting = true;
    this.orderService.deleteOrder(this.orderToDelete.id).subscribe({
      next: () => {
        this.isDeleting = false;
        this.closeDeleteModal();
        this.toastService.success('Commande supprimée avec succès');
        this.loadOrders();
      },
      error: (err) => {
        console.error('Error deleting order:', err);
        this.isDeleting = false;
        const errorMsg = err?.error?.message || 'Erreur lors de la suppression de la commande';
        this.toastService.error(errorMsg);
      }
    });
  }

  canContinuePayment(order: Order): boolean {
    if (!order || !order.payment_method) {
      return false;
    }

    const isPaymentPending = order.payment_status === 'pending' || order.payment_status === 'failed';
    const isOrderPayable = order.status !== 'cancelled';
    const normalizedMethod = String(order.payment_method).toLowerCase();
    const offlineMethods = ['cash_on_delivery', 'bank_transfer'];

    return isPaymentPending && isOrderPayable && !offlineMethods.includes(normalizedMethod);
  }

  continuePayment(order: Order): void {
    if (!this.canContinuePayment(order) || this.continuingPaymentOrderId === order.id) {
      return;
    }

    const amount = Number(order.total || 0);
    if (!Number.isFinite(amount) || amount <= 0) {
      this.toastService.error('Montant de commande invalide pour relancer le paiement');
      return;
    }

    const payload: any = {
      orderId: order.id,
      paymentMethod: order.payment_method,
      amount,
      currency: order.currency || 'FCFA'
    };

    const phoneNumber = this.extractPhoneNumber(order);
    if (phoneNumber) {
      payload.phoneNumber = phoneNumber;
    }

    this.continuingPaymentOrderId = order.id;

    this.paymentService.processPayment(payload).subscribe({
      next: (response: any) => {
        const paymentUrl = response?.data?.paymentUrl || response?.data?.payment_url || response?.paymentUrl || response?.payment_url;

        if (paymentUrl) {
          window.location.href = paymentUrl;
          return;
        }

        this.toastService.error('Paiement relancé, mais le lien de redirection est introuvable.');
        this.loadOrders();
        this.continuingPaymentOrderId = null;
      },
      error: (err) => {
        console.error('Erreur relance paiement:', err);
        const errorMsg = err?.error?.message || 'Impossible de relancer le paiement pour cette commande';
        this.toastService.error(errorMsg);
        this.continuingPaymentOrderId = null;
      }
    });
  }

  onPageChange(page: number): void {
    this.currentPage = page;
    this.loadOrders();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  getStatusLabel(status: string): string {
    const option = this.statusOptions.find(opt => opt.value === status);
    return option ? option.label : status;
  }

  getStatusIcon(status: string): string {
    const option = this.statusOptions.find(opt => opt.value === status);
    return option ? option.icon : 'fa-circle';
  }

  getStatusColor(status: string): string {
    const option = this.statusOptions.find(opt => opt.value === status);
    return option ? option.color : '#6c757d';
  }

  getPaymentStatusLabel(status: string): string {
    const labels: any = {
      'pending': 'En attente',
      'paid': 'Payé',
      'failed': 'Échoué',
      'refunded': 'Remboursé',
      'partially_refunded': 'Partiellement remboursé'
    };
    return labels[status] || status;
  }

  getTotalPages(): number {
    return Math.ceil(this.totalItems / this.itemsPerPage);
  }

  get paginationArray(): number[] {
    const total = this.getTotalPages();
    return Array.from({ length: total }, (_, i) => i + 1);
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

  private extractPhoneNumber(order: Order): string | null {
    try {
      const shippingAddress: any = typeof order.shipping_address === 'string'
        ? JSON.parse(order.shipping_address)
        : order.shipping_address;

      if (!shippingAddress) {
        return null;
      }

      return shippingAddress.phone || shippingAddress.phone_number || null;
    } catch {
      return null;
    }
  }
}