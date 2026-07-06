import { Injectable } from '@angular/core';

export interface PrintInvoiceData {
  order: {
    id: string;
    reference: string;
    created_at: string;
    status: string;
    payment_status: string;
    payment_method: string;
    tracking_number?: string;
    carrier?: string;
    estimated_delivery?: string;
  };
  customer: {
    name: string;
    email: string;
    phone: string;
  };
  shipping_address: {
    address_line_1: string;
    city: string;
    state?: string;
    postal_code: string;
    country: string;
  };
  items: Array<{
    product_name: string;
    quantity: number;
    price: number;
    image?: string;
  }>;
  subtotal: number;
  shipping_cost: number;
  tax: number;
  total: number;
  vendor: {
    name: string;
    address?: string;
    phone?: string;
    email?: string;
  };
}

@Injectable({
  providedIn: 'root'
})
export class PrintService {

  constructor() { }

  printInvoice(data: PrintInvoiceData): void {
    const printWindow = window.open('', '_blank', 'width=800,height=600');
    
    if (!printWindow) {
      alert('Veuillez autoriser les popups pour imprimer la facture');
      return;
    }

    const html = this.generateInvoiceHTML(data);
    
    printWindow.document.open();
    printWindow.document.write(html);
    printWindow.document.close();

    // Attendre que les images soient chargées avant d'imprimer
    printWindow.onload = () => {
      printWindow.focus();
      setTimeout(() => {
        printWindow.print();
      }, 250);
    };
  }

  private generateInvoiceHTML(data: PrintInvoiceData): string {
    const statusLabels: Record<string, string> = {
      'pending': 'En attente',
      'confirmed': 'Confirmée',
      'processing': 'En préparation',
      'shipped': 'Expédiée',
      'delivered': 'Livrée',
      'cancelled': 'Annulée'
    };

    const paymentStatusLabels: Record<string, string> = {
      'pending': 'En attente',
      'paid': 'Payé',
      'failed': 'Échoué',
      'refunded': 'Remboursé'
    };

    return `
      <!DOCTYPE html>
      <html lang="fr">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Facture ${data.order.reference}</title>
        <style>
          * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
          }

          body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            font-size: 14px;
            line-height: 1.6;
            color: #333;
            padding: 20px;
            max-width: 800px;
            margin: 0 auto;
          }

          .invoice-header {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            margin-bottom: 30px;
            padding-bottom: 20px;
            border-bottom: 3px solid #1976d2;
          }

          .company-info h1 {
            color: #1976d2;
            font-size: 28px;
            margin-bottom: 10px;
          }

          .company-info p {
            margin: 4px 0;
            color: #666;
          }

          .invoice-meta {
            text-align: right;
          }

          .invoice-meta h2 {
            font-size: 24px;
            color: #333;
            margin-bottom: 10px;
          }

          .invoice-meta p {
            margin: 4px 0;
          }

          .invoice-meta strong {
            color: #1976d2;
          }

          .parties {
            display: flex;
            justify-content: space-between;
            margin-bottom: 30px;
          }

          .party-box {
            width: 48%;
            padding: 15px;
            background: #f9f9f9;
            border-radius: 5px;
          }

          .party-box h3 {
            font-size: 16px;
            color: #1976d2;
            margin-bottom: 10px;
            padding-bottom: 8px;
            border-bottom: 1px solid #ddd;
          }

          .party-box p {
            margin: 6px 0;
            font-size: 13px;
          }

          .items-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 20px;
          }

          .items-table thead {
            background: #1976d2;
            color: white;
          }

          .items-table th {
            padding: 12px;
            text-align: left;
            font-weight: 500;
          }

          .items-table td {
            padding: 12px;
            border-bottom: 1px solid #eee;
          }

          .items-table tbody tr:hover {
            background: #f5f5f5;
          }

          .items-table .text-right {
            text-align: right;
          }

          .items-table .text-center {
            text-align: center;
          }

          .totals {
            margin-left: auto;
            width: 300px;
            margin-top: 20px;
          }

          .total-row {
            display: flex;
            justify-content: space-between;
            padding: 10px;
            border-bottom: 1px solid #eee;
          }

          .total-row.final {
            background: #1976d2;
            color: white;
            font-size: 18px;
            font-weight: bold;
            border-bottom: none;
            margin-top: 10px;
          }

          .footer {
            margin-top: 40px;
            padding-top: 20px;
            border-top: 1px solid #ddd;
            text-align: center;
            font-size: 12px;
            color: #666;
          }

          .badge {
            display: inline-block;
            padding: 4px 12px;
            border-radius: 12px;
            font-size: 11px;
            font-weight: 500;
            text-transform: uppercase;
          }

          .badge.pending {
            background: #fff3e0;
            color: #e65100;
          }

          .badge.confirmed {
            background: #e3f2fd;
            color: #0277bd;
          }

          .badge.processing {
            background: #fff9c4;
            color: #f57f17;
          }

          .badge.shipped {
            background: #f3e5f5;
            color: #6a1b9a;
          }

          .badge.delivered {
            background: #e8f5e9;
            color: #2e7d32;
          }

          .badge.paid {
            background: #e8f5e9;
            color: #2e7d32;
          }

          @media print {
            body {
              padding: 0;
            }

            .no-print {
              display: none;
            }
          }
        </style>
      </head>
      <body>
        <!-- En-tête -->
        <div class="invoice-header">
          <div class="company-info">
            <h1>${data.vendor.name}</h1>
            ${data.vendor.address ? `<p>${data.vendor.address}</p>` : ''}
            ${data.vendor.phone ? `<p>Tél: ${data.vendor.phone}</p>` : ''}
            ${data.vendor.email ? `<p>Email: ${data.vendor.email}</p>` : ''}
          </div>
          <div class="invoice-meta">
            <h2>FACTURE</h2>
            <p><strong>${data.order.reference}</strong></p>
            <p>Date: ${new Date(data.order.created_at).toLocaleDateString('fr-FR', {
              day: '2-digit',
              month: 'long',
              year: 'numeric'
            })}</p>
            <p>
              <span class="badge ${data.order.status}">${statusLabels[data.order.status] || data.order.status}</span>
              <span class="badge ${data.order.payment_status}">${paymentStatusLabels[data.order.payment_status] || data.order.payment_status}</span>
            </p>
          </div>
        </div>

        <!-- Parties -->
        <div class="parties">
          <div class="party-box">
            <h3>Client</h3>
            <p><strong>${data.customer.name}</strong></p>
            <p>${data.customer.email}</p>
            ${data.customer.phone ? `<p>${data.customer.phone}</p>` : ''}
          </div>

          <div class="party-box">
            <h3>Adresse de Livraison</h3>
            <p>${data.shipping_address.address_line_1}</p>
            <p>${data.shipping_address.postal_code} ${data.shipping_address.city}</p>
            ${data.shipping_address.state ? `<p>${data.shipping_address.state}</p>` : ''}
            <p>${data.shipping_address.country}</p>
          </div>
        </div>

        <!-- Informations de suivi (si expédié) -->
        ${data.order.tracking_number ? `
          <div style="margin-bottom: 30px; padding: 15px; background: #e3f2fd; border-left: 4px solid #1976d2; border-radius: 4px;">
            <h3 style="color: #1976d2; margin-bottom: 10px; font-size: 16px;">📦 Informations de Livraison</h3>
            <p style="margin: 6px 0;"><strong>Numéro de suivi:</strong> ${data.order.tracking_number}</p>
            ${data.order.carrier ? `<p style="margin: 6px 0;"><strong>Transporteur:</strong> ${data.order.carrier}</p>` : ''}
            ${data.order.estimated_delivery ? `<p style="margin: 6px 0;"><strong>Livraison estimée:</strong> ${new Date(data.order.estimated_delivery).toLocaleDateString('fr-FR')}</p>` : ''}
          </div>
        ` : ''}

        <!-- Articles -->
        <table class="items-table">
          <thead>
            <tr>
              <th>Article</th>
              <th class="text-center">Quantité</th>
              <th class="text-right">Prix Unitaire</th>
              <th class="text-right">Total</th>
            </tr>
          </thead>
          <tbody>
            ${data.items.map(item => `
              <tr>
                <td>${item.product_name}</td>
                <td class="text-center">${item.quantity}</td>
                <td class="text-right">${item.price.toLocaleString('fr-FR')} FCFA</td>
                <td class="text-right">${(item.price * item.quantity).toLocaleString('fr-FR')} FCFA</td>
              </tr>
            `).join('')}
          </tbody>
        </table>

        <!-- Totaux -->
        <div class="totals">
          <div class="total-row">
            <span>Sous-total:</span>
            <strong>${data.subtotal.toLocaleString('fr-FR')} FCFA</strong>
          </div>
          ${data.shipping_cost > 0 ? `
            <div class="total-row">
              <span>Frais de livraison:</span>
              <strong>${data.shipping_cost.toLocaleString('fr-FR')} FCFA</strong>
            </div>
          ` : ''}
          ${data.tax > 0 ? `
            <div class="total-row">
              <span>Taxe:</span>
              <strong>${data.tax.toLocaleString('fr-FR')} FCFA</strong>
            </div>
          ` : ''}
          <div class="total-row final">
            <span>TOTAL:</span>
            <strong>${data.total.toLocaleString('fr-FR')} FCFA</strong>
          </div>
        </div>

        <!-- Pied de page -->
        <div class="footer">
          <p>Mode de paiement: ${data.order.payment_method}</p>
          ${data.order.tracking_number ? `<p style="margin-top: 10px; font-weight: bold;">Suivi: ${data.order.tracking_number}</p>` : ''}
          <p style="margin-top: 20px;">Merci pour votre confiance !</p>
          <p>AfrikMode - Votre boutique de mode africaine en ligne</p>
        </div>
      </body>
      </html>
    `;
  }
}
