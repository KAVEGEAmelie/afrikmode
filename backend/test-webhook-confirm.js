// Confirmer par webhook signé la commande de test, puis vérifier les statuts
require('dotenv').config({ path: './config.env' });
const crypto = require('crypto');
const tokens = require('/tmp/tokens.json');
const knex = require('knex')(require('./knexfile').development);

const ORDER_ID = process.argv[2];
const BASE = 'http://localhost:3001/api';

(async () => {
  const payment = await knex('payments').where('order_id', ORDER_ID).orderBy('created_at', 'desc').first();
  if (!payment) { console.log('❌ paiement introuvable'); process.exit(1); }

  const event = {
    name: 'transaction.approved',
    entity: {
      id: Number(payment.provider_transaction_id) || payment.provider_transaction_id,
      reference: payment.provider_reference || payment.payment_reference,
      amount: Number(payment.amount),
      status: 'approved',
      custom_metadata: { order_id: ORDER_ID, payment_reference: payment.payment_reference }
    }
  };
  const rawBody = JSON.stringify(event);
  const signature = crypto.createHmac('sha256', process.env.FEDAPAY_WEBHOOK_SECRET).update(rawBody).digest('hex');

  const res = await fetch(BASE + '/payments/webhook/fedapay', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-fedapay-signature': signature },
    body: rawBody
  });
  let data = null; try { data = await res.json(); } catch {}
  console.log('6bis. Webhook signé (HMAC hex du corps brut) :', res.status === 200 ? '✅ accepté' : `❌ HTTP ${res.status} — ${JSON.stringify(data).slice(0, 300)}`);

  await new Promise(r => setTimeout(r, 1500));

  const detail = await fetch(`${BASE}/orders/${ORDER_ID}`, { headers: { Authorization: `Bearer ${tokens.customer}` } });
  const o = (await detail.json())?.data || {};
  console.log('7. Statut après webhook :', `commande=${o.status} | paiement=${o.payment_status || o.paymentStatus}`,
    (o.payment_status || o.paymentStatus) === 'paid' ? '✅' : '⚠️');

  const pay = await knex('payments').where('order_id', ORDER_ID).orderBy('created_at', 'desc').first();
  console.log('   Paiement en base :', `statut=${pay.status} | webhook_verified=${pay.webhook_verified} | commission plateforme=${pay.platform_commission} | part vendeur=${pay.store_payout}`);

  // Vendeur (Kossi, propriétaire des sandales) voit la commande payée
  const vknex = await knex('users').where('email', 'demo.vendeur@afrikmode.com').first();
  const jwt = require('jsonwebtoken');
  const vt = jwt.sign({ userId: vknex.id, role: 'vendor', tenantId: null, iat: Math.floor(Date.now()/1000) }, process.env.JWT_SECRET, { expiresIn: '1h' });
  const vres = await fetch(`${BASE}/vendor/orders`, { headers: { Authorization: `Bearer ${vt}` } });
  const vdata = await vres.json();
  const vlist = vdata?.data?.orders || vdata?.data || [];
  const found = (Array.isArray(vlist) ? vlist : []).find(x => x.id === ORDER_ID);
  console.log('10. Vendeur (Créations Kossi) voit la commande :', found ? `✅ statut=${found.status} | paiement=${found.payment_status || found.paymentStatus}` : `❌ (${Array.isArray(vlist) ? vlist.length : '?'} commandes)`);

  await knex.destroy();
})();
