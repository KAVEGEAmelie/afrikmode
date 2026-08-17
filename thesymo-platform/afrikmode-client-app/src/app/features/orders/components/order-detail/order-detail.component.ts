// src/app/features/orders/components/order-detail/order-detail.component.ts
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { OrderService } from '../../../../core/services/order.service';
import { PaymentService } from '../../../../core/services/payment.service';
import { TicketService } from '../../../../core/services/ticket.service';
import { ToastService } from '../../../../core/services/toast.service';
import { Order } from '../../../../core/models/order.model';

@Component({
  selector: 'app-order-detail',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './order-detail.component.html',
  styleUrls: ['./order-detail.component.scss']
})
export class OrderDetailComponent implements OnInit {
  
  order: Order | null = null;
  isLoading = true;
  error: string | null = null;
  showCancelModal = false;
  showReturnModal = false;
  showConfirmModal = false;
  cancelReason = '';
  deliveryNotes = '';
  returnReason = '';
  isCancelling = false;
  isConfirming = false;
  isSubmittingReturn = false;
  isContinuingPayment = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private orderService: OrderService,
    private paymentService: PaymentService,
    private ticketService: TicketService,
    private toastService: ToastService
  ) {}

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      const orderId = params['id'];
      if (orderId) {
        this.loadOrder(orderId);
      }
    });
  }

  loadOrder(orderId: string): void {
    this.isLoading = true;
    this.error = null;

    this.orderService.getOrder(orderId).subscribe({
      next: (order) => {
        this.order = order;
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error loading order:', err);
        this.error = 'Erreur lors du chargement de la commande';
        this.isLoading = false;
      }
    });
  }

  goBack(): void {
    this.router.navigate(['/orders']);
  }

  trackOrder(): void {
    if (this.order) {
      this.router.navigate(['/orders', this.order.id, 'tracking']);
    }
  }

  openCancelModal(): void {
    this.showCancelModal = true;
    this.cancelReason = '';
  }

  closeCancelModal(): void {
    this.showCancelModal = false;
    this.cancelReason = '';
  }

  confirmCancel(): void {
    if (!this.order || !this.cancelReason.trim()) {
      this.toastService.warning('Veuillez indiquer une raison pour l\'annulation');
      return;
    }

    this.isCancelling = true;

    this.orderService.cancelOrder(this.order.id, this.cancelReason).subscribe({
      next: () => {
        this.isCancelling = false;
        this.closeCancelModal();
        this.toastService.success('Commande annulée avec succès');
        this.loadOrder(this.order!.id);
      },
      error: (err) => {
        console.error('Error cancelling order:', err);
        this.isCancelling = false;
        this.toastService.error(err?.error?.message || 'Erreur lors de l\'annulation de la commande');
      }
    });
  }

  openReturnModal(): void {
    this.showReturnModal = true;
    this.returnReason = '';
  }

  closeReturnModal(): void {
    this.showReturnModal = false;
    this.returnReason = '';
  }

  submitReturn(): void {
    if (!this.order || !this.returnReason.trim()) {
      this.toastService.warning('Veuillez expliquer la raison du retour');
      return;
    }

    this.isSubmittingReturn = true;

    const orderRef = (this.order as any).order_number || (this.order as any).orderNumber || this.order.id;
    this.ticketService.createTicket({
      subject: `Demande de retour — commande ${orderRef}`,
      description: `Le client demande un retour pour la commande ${orderRef}.\n\nRaison :\n${this.returnReason.trim()}`,
      category: 'refund_request',
      priority: 'high'
    }).subscribe({
      next: () => {
        this.isSubmittingReturn = false;
        this.closeReturnModal();
        this.toastService.success('Demande de retour envoyée ! Notre équipe vous répondra sous 48h.');
      },
      error: (err) => {
        console.error('Error creating return request:', err);
        this.isSubmittingReturn = false;
        this.toastService.error('Erreur lors de l\'envoi de la demande. Veuillez réessayer.');
      }
    });
  }

  confirmDelivery(): void {
    if (!this.order) return;

    this.showConfirmModal = true;
  }

  closeConfirmModal(): void {
    this.showConfirmModal = false;
    this.deliveryNotes = '';
  }

  submitConfirmDelivery(): void {
    if (!this.order) return;

    this.isConfirming = true;

    this.orderService.confirmDelivery(this.order.id, { notes: this.deliveryNotes }).subscribe({
      next: (response) => {
        this.isConfirming = false;
        this.closeConfirmModal();
        this.toastService.success('Livraison confirmée avec succès ! Merci pour votre confiance.');
        this.loadOrder(this.order!.id);
      },
      error: (err) => {
        console.error('Error confirming delivery:', err);
        this.isConfirming = false;
        const errorMsg = err.error?.message || 'Erreur lors de la confirmation';
        this.toastService.error(errorMsg);
      }
    });
  }

  downloadInvoice(): void {
    if (!this.order) return;

    this.orderService.downloadInvoice(this.order.id).subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `facture-${this.order!.order_number}.pdf`;
        link.click();
        window.URL.revokeObjectURL(url);
      },
      error: (err) => {
        console.error('Error downloading invoice:', err);
        this.toastService.error('Erreur lors du téléchargement de la facture');
      }
    });
  }

  printOrder(): void {
    if (!this.order) return;
    window.print();
  }

  reorder(): void {
    if (!this.order) return;

    this.orderService.reorder(this.order.id).subscribe({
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

  continuePayment(): void {
    if (!this.order || !this.canContinuePayment() || this.isContinuingPayment) return;

    const amount = Number(this.order.total || 0);
    if (!Number.isFinite(amount) || amount <= 0) {
      this.toastService.error('Montant de commande invalide pour relancer le paiement');
      return;
    }

    const payload: any = {
      orderId: this.order.id,
      paymentMethod: this.order.payment_method,
      amount,
      currency: this.order.currency || 'FCFA'
    };

    const phoneNumber = this.extractPhoneNumber(this.order);
    if (phoneNumber) {
      payload.phoneNumber = phoneNumber;
    }

    this.isContinuingPayment = true;

    this.paymentService.processPayment(payload).subscribe({
      next: (response: any) => {
        const paymentUrl = response?.data?.paymentUrl || response?.data?.payment_url || response?.paymentUrl || response?.payment_url;

        if (paymentUrl) {
          window.location.href = paymentUrl;
          return;
        }

        this.toastService.error('Paiement relancé, mais le lien de redirection est introuvable.');
        this.isContinuingPayment = false;
      },
      error: (err) => {
        console.error('Error continuing payment:', err);
        const errorMsg = err?.error?.message || 'Impossible de relancer le paiement pour cette commande';
        this.toastService.error(errorMsg);
        this.isContinuingPayment = false;
      }
    });
  }

  getStatusLabel(status: string | undefined): string {
    if (!status) return 'Inconnu';
    const labels: any = {
      'pending': 'En attente',
      'processing': 'En préparation',
      'shipped': 'Expédiée',
      'in_transit': 'En transit',
      'out_for_delivery': 'En cours de livraison',
      'delivered': 'Livrée',
      'cancelled': 'Annulée',
      'returned': 'Retournée'
    };
    return labels[status] || status;
  }

  getStatusColor(status: string | undefined): string {
    if (!status) return '#6c757d';
    const colors: any = {
      'pending': '#ffc107',
      'processing': '#17a2b8',
      'shipped': '#007bff',
      'in_transit': '#6f42c1',
      'out_for_delivery': '#fd7e14',
      'delivered': '#28a745',
      'cancelled': '#dc3545',
      'returned': '#6c757d'
    };
    return colors[status] || '#6c757d';
  }

  getPaymentStatusLabel(status: string | undefined): string {
    if (!status) return 'Inconnu';
    const labels: any = {
      'pending': 'En attente',
      'paid': 'Payé',
      'failed': 'Échoué',
      'refunded': 'Remboursé',
      'partially_refunded': 'Partiellement remboursé',
      'cancelled': 'Annulé'
    };
    return labels[status] || status;
  }

  /**
   * Retourne un statut de paiement cohérent avec le statut de la commande.
   * Une commande annulée ne doit jamais afficher "Paiement en attente".
   */
  getEffectivePaymentStatus(order: any): string {
    if (!order) return 'pending';
    const paymentStatus = order.payment_status;
    if (order.status === 'cancelled') {
      // Si le client avait déjà payé, le paiement est remboursé, sinon annulé.
      return paymentStatus === 'paid' ? 'refunded' : 'cancelled';
    }
    return paymentStatus;
  }

  canCancel(): boolean {
    if (!this.order) return false;
    return this.order.status === 'pending' || this.order.status === 'processing';
  }

  canReturn(): boolean {
    if (!this.order) return false;
    return this.order.status === 'delivered';
  }

  canConfirmDelivery(): boolean {
    console.log('🔍 canConfirmDelivery appelé');
    console.log('  - order existe:', !!this.order);
    if (this.order) {
      console.log('  - order.status:', this.order.status);
      console.log('  - order.confirmed_at:', this.order.confirmed_at);
      console.log('  - Résultat:', (this.order.status === 'shipped' || this.order.status === 'delivered') && !this.order.confirmed_at);
    }
    if (!this.order) return false;
    // Le client peut confirmer dès que la commande est expédiée ou livrée (mais pas encore confirmée)
    return ['shipped', 'in_transit', 'out_for_delivery', 'delivered'].includes(this.order.status) && !this.order.confirmed_at;
  }

  canTrack(): boolean {
    if (!this.order) return false;
    return ['shipped', 'in_transit', 'out_for_delivery', 'delivered'].includes(this.order.status);
  }

  canContinuePayment(): boolean {
    if (!this.order || !this.order.payment_method) return false;

    const isPaymentPending = this.order.payment_status === 'pending' || this.order.payment_status === 'failed';
    const isOrderPayable = this.order.status !== 'cancelled';
    const normalizedMethod = String(this.order.payment_method).toLowerCase();
    const offlineMethods = ['cash_on_delivery', 'bank_transfer'];

    return isPaymentPending && isOrderPayable && !offlineMethods.includes(normalizedMethod);
  }

  formatAddress(address: any): string {
    if (!address) return '';
    const parts = [
      address.address_line_1,
      address.address_line_2,
      address.city,
      address.postal_code,
      address.country
    ].filter(Boolean);
    return parts.join(', ');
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