// Test E2E : flux de commande complet (panier → commande → FedaPay → webhook → historique → suivi)
const tokens = require('/tmp/tokens.json');
const crypto = require('crypto');
require('dotenv').config({ path: './config.env' });

const BASE = 'http://localhost:3001/api';

async function req(method, path, token, body, rawHeaders) {
  const headers = { 'Content-Type': 'application/json', ...(rawHeaders || {}) };
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const res = await fetch(BASE + path, { method, headers, body: body ? JSON.stringify(body) : undefined });
  let data = null;
  try { data = await res.json(); } catch {}
  return { status: res.status, data };
}

(async () => {
  const ct = tokens.customer;

  // 1. PANIER : vider puis ajouter un produit
  const cart0 = await req('GET', '/cart', ct);
  for (const item of (cart0.data?.data?.items || [])) {
    await req('DELETE', `/cart/${item.id}`, ct);
  }
  const prods = await req('GET', '/products?search=Sandales&limit=1&status=active', ct);
  const product = prods.data?.data?.[0];
  const add = await req('POST', '/cart', ct, { product_id: product.id, quantity: 2 });
  const cart1 = await req('GET', '/cart', ct);
  const items = cart1.data?.data?.items || [];
  console.log('1. Panier :', items.length === 1 ? `✅ ${product.name} x2 — total ${cart1.data?.data?.total ?? '?'} FCFA` : `❌ ${JSON.stringify(cart1.data).slice(0, 200)}`);

  // 2. OPTIONS DE LIVRAISON
  const ship = await req('GET', '/orders/shipping/options', ct);
  const options = ship.data?.data || [];
  console.log('2. Options de livraison :', ship.status === 200 ? `✅ ${JSON.stringify(options).slice(0, 160)}` : `❌ HTTP ${ship.status}`);

  // 3. CRÉATION DE COMMANDE (paiement mobile money → FedaPay)
  const order = await req('POST', '/orders', ct, {
    items: [{ productId: product.id, quantity: 2 }],
    deliveryAddress: {
      full_name: 'Awa Démo',
      address: 'Quartier Tokoin, Rue 12',
      city: 'Lomé',
      country: 'Togo',
      phone: '+22890112233'
    },
    paymentMethod: 'mobile_money',
    deliveryMethod: 'standard'
  });
  const orderData = order.data?.data || {};
  const createdOrder = orderData.order || orderData;
  const orderId = createdOrder.id;
  const paymentUrl = orderData.payment?.paymentUrl || orderData.paymentUrl || orderData.payment_url || createdOrder.paymentUrl;
  console.log('3. Commande créée :', [200, 201].includes(order.status) && orderId ? `✅ ${createdOrder.order_number || createdOrder.orderNumber || orderId}` : `❌ HTTP ${order.status} — ${JSON.stringify(order.data).slice(0, 400)}`);

  // 4. REDIRECTION FEDAPAY réelle
  const isFedapay = typeof paymentUrl === 'string' && paymentUrl.includes('fedapay');
  console.log('4. URL de paiement FedaPay :', isFedapay ? `✅ ${paymentUrl.slice(0, 70)}…` : `❌ ${JSON.stringify(orderData).slice(0, 400)}`);
  if (isFedapay) {
    const page = await fetch(paymentUrl, { redirect: 'follow' });
    console.log('   Page FedaPay accessible :', page.status === 200 ? '✅ HTTP 200' : `❌ HTTP ${page.status}`);
  }
  if (!orderId) process.exit(1);

  // 5. Statut initial de la commande (en attente de paiement)
  const detail1 = await req('GET', `/orders/${orderId}`, ct);
  const o1 = detail1.data?.data || {};
  console.log('5. Statut initial :', detail1.status === 200 ? `✅ statut=${o1.status} / paiement=${o1.payment_status || o1.paymentStatus}` : `❌ HTTP ${detail1.status}`);

  // 6. WEBHOOK FEDAPAY signé (simulation de la confirmation serveur→serveur)
  const knex = require('knex')(require('./knexfile').development);
  const payment = await knex('payments').where('order_id', orderId).orderBy('created_at', 'desc').first();
  console.log('6. Paiement en base :', payment ? `✅ ref=${payment.payment_reference} | transaction FedaPay=${payment.provider_transaction_id || 'n/a'}` : '❌ absent');

  if (payment) {
    const event = {
      name: 'transaction.approved',
      entity: {
        id: Number(payment.provider_transaction_id) || payment.provider_transaction_id,
        reference: payment.provider_reference || payment.payment_reference,
        amount: Number(payment.amount),
        status: 'approved',
        custom_metadata: { order_id: orderId, payment_reference: payment.payment_reference }
      }
    };
    const rawBody = JSON.stringify(event);
    const ts = Math.floor(Date.now() / 1000);
    const signature = crypto.createHmac('sha256', process.env.FEDAPAY_WEBHOOK_SECRET).update(`${ts}.${rawBody}`).digest('hex');
    const res = await fetch(BASE + '/payments/webhook/fedapay', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-fedapay-signature': `t=${ts},s=${signature}` },
      body: rawBody
    });
    let wdata = null; try { wdata = await res.json(); } catch {}
    console.log('   Webhook signé accepté :', res.status === 200 ? '✅' : `❌ HTTP ${res.status} — ${JSON.stringify(wdata).slice(0, 250)}`);

    // 7. La commande passe en payée (source de vérité = webhook)
    await new Promise(r => setTimeout(r, 1500));
    const detail2 = await req('GET', `/orders/${orderId}`, ct);
    const o2 = detail2.data?.data || {};
    const paid = (o2.payment_status || o2.paymentStatus) === 'paid';
    console.log('7. Commande confirmée par webhook :', paid ? `✅ statut=${o2.status} / paiement=paid` : `⚠️ statut=${o2.status} / paiement=${o2.payment_status || o2.paymentStatus}`);
  }

  // 8. HISTORIQUE CLIENT
  const hist = await req('GET', '/orders', ct);
  const myOrders = hist.data?.data || [];
  const inHist = myOrders.some(o => o.id === orderId);
  console.log('8. Historique des commandes :', inHist ? `✅ ${myOrders.length} commande(s), la nouvelle y figure` : `❌`);

  // 9. SUIVI DE LIVRAISON (timeline)
  const track = await req('GET', `/orders/${orderId}/tracking`, ct);
  console.log('9. Suivi de livraison :', track.status === 200 ? `✅ ${JSON.stringify(track.data?.data || track.data).slice(0, 220)}` : `❌ HTTP ${track.status} — ${JSON.stringify(track.data).slice(0, 200)}`);

  // 10. VENDEUR voit la commande
  const vorders = await req('GET', '/vendor/orders', tokens.vendor);
  const vlist = vorders.data?.data?.orders || vorders.data?.data || [];
  const vFound = (Array.isArray(vlist) ? vlist : []).some(o => o.id === orderId);
  console.log('10. Vendeur voit la nouvelle commande :', vFound ? '✅' : `⚠️ non trouvée dans ${Array.isArray(vlist) ? vlist.length : '?'} commandes`);

  await knex.destroy();
  console.log('\nCommande de test :', orderId);
})();
