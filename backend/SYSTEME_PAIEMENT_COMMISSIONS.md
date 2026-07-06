# Système de Paiement et Commissions - AfrikMode

## Vue d'ensemble

Le système de paiement d'AfrikMode fonctionne avec un modèle de marketplace où :
- Le **client** paie la plateforme
- La **plateforme** retient sa commission (10% par défaut)
- Le **vendeur** reçoit 90% du montant une fois la livraison confirmée
- L'**admin** supervise toutes les transactions

## Flux de Paiement

### 1. Commande créée
```
Statut: pending
Payment Status: pending
```
- Client passe commande
- Montant total calculé (produit + livraison + taxes - réductions)
- Commande enregistrée en base de données

### 2. Client effectue le paiement
```
POST /api/payments/initiate
```
**Méthodes acceptées:**
- Mobile Money (MTN Mobile Money, Moov Money)
- Cash on Delivery
- Virement bancaire
- Carte bancaire

**Actions:**
- Créer un enregistrement de paiement
- Statut: `pending` → `processing`
- L'argent est reçu par la plateforme

### 3. Paiement confirmé
```
Payment Status: paid
Order Status: confirmed
```
**Actions automatiques:**
- Notification au vendeur (nouvelle commande)
- Notification au client (paiement reçu)
- L'argent reste sur le compte de la plateforme
- Commission de 10% marquée comme "à retenir"

### 4. Vendeur prépare et expédie
```
Order Status: processing → shipped
```
**Actions:**
- Vendeur met à jour le statut
- Ajout d'un numéro de suivi (optionnel)
- Notification au client (commande expédiée)
- Admin voit la progression

### 5. Client confirme la réception
```
POST /api/orders/:id/confirm-delivery
Order Status: delivered
```
**DÉCLENCHEUR PRINCIPAL:**
```javascript
// orderController.js - confirmDelivery()
const confirmDelivery = asyncHandler(async (req, res) => {
  // 1. Vérifier que c'est bien le client qui confirme
  if (req.user.id !== order.customer_id) {
    throw commonErrors.unauthorized('Seul le client peut confirmer la réception');
  }

  // 2. Mettre à jour la commande
  await db('orders')
    .where({ id: orderId })
    .update({
      status: 'delivered',
      delivered_at: db.fn.now(),
      updated_at: db.fn.now()
    });

  // 3. Marquer le paiement comme complété
  await db('payments')
    .where({ order_id: orderId })
    .update({
      status: 'completed',
      completed_at: db.fn.now()
    });

  // 4. DÉCLENCHER LE VERSEMENT AU VENDEUR
  await processMerchantPayout(order);
  
  // 5. Notifications
  // - Vendeur: "Le client a confirmé la réception"
  // - Admin: "Paiement complété, versement effectué"
});
```

### 6. Versement au vendeur (automatique)
```javascript
async function processMerchantPayout(order) {
  const commission = order.total_amount * 0.10; // 10%
  const merchantAmount = order.total_amount * 0.90; // 90%

  // Enregistrer la transaction dans la table payouts
  await db('vendor_payouts').insert({
    id: generateUUID(),
    vendor_id: order.vendor_id,
    order_id: order.id,
    amount: merchantAmount,
    commission: commission,
    platform_amount: commission,
    status: 'completed',
    payment_method: 'bank_transfer', // ou mobile_money
    processed_at: db.fn.now(),
    created_at: db.fn.now()
  });

  // Mettre à jour le solde du vendeur
  await db('vendor_wallets')
    .where({ vendor_id: order.vendor_id })
    .increment('balance', merchantAmount);

  // Notification au vendeur
  await sendVendorPayoutNotification(order.vendor_id, merchantAmount);
}
```

## Structure des Tables

### Table: orders
```sql
id UUID PRIMARY KEY
order_number VARCHAR UNIQUE
customer_id UUID
store_id UUID
status ENUM ('pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled')
payment_status ENUM ('pending', 'paid', 'failed', 'refunded')
total_amount DECIMAL
delivered_at TIMESTAMP
created_at TIMESTAMP
```

### Table: payments
```sql
id UUID PRIMARY KEY
order_id UUID
amount DECIMAL
status ENUM ('pending', 'processing', 'completed', 'failed', 'refunded')
payment_method VARCHAR
completed_at TIMESTAMP
created_at TIMESTAMP
```

### Table: vendor_payouts
```sql
id UUID PRIMARY KEY
vendor_id UUID
order_id UUID
amount DECIMAL (90% du total)
commission DECIMAL (10% du total)
platform_amount DECIMAL (= commission)
status ENUM ('pending', 'processing', 'completed', 'failed')
payment_method VARCHAR
reference_number VARCHAR
processed_at TIMESTAMP
created_at TIMESTAMP
```

### Table: vendor_wallets
```sql
id UUID PRIMARY KEY
vendor_id UUID
balance DECIMAL (solde actuel)
total_earnings DECIMAL (total gagné)
total_withdrawn DECIMAL (total retiré)
created_at TIMESTAMP
updated_at TIMESTAMP
```

## Rôles et Permissions

### Client (customer)
- ✅ Passer commande
- ✅ Effectuer paiement
- ✅ Confirmer réception
- ✅ Voir ses commandes
- ❌ Voir les commandes des autres

### Vendeur (vendor)
- ✅ Voir ses commandes
- ✅ Mettre à jour statut (processing, shipped)
- ✅ Voir ses revenus
- ✅ Demander retrait de fonds
- ❌ Voir les commandes des autres vendeurs
- ❌ Modifier le montant

### Admin (admin/super_admin)
- ✅ Voir TOUTES les commandes
- ✅ Voir tous les paiements
- ✅ Voir tous les versements vendeurs
- ✅ Gérer les litiges
- ✅ Forcer un versement
- ✅ Rembourser un client
- ✅ Modifier les commissions

## API Endpoints

### Admin - Gestion des commandes
```
GET /api/orders/admin/all
  - Liste de toutes les commandes
  - Filtres: status, payment_status, date_from, date_to, search
  - Retourne: orders + stats (total, pending, delivered, revenue)

GET /api/orders/:id
  - Détails d'une commande
  - Inclut: items, customer, vendor, payment, payout

PUT /api/orders/:id/status
  - Mettre à jour le statut (admin peut tout faire)
```

### Admin - Gestion des paiements
```
GET /api/payments/admin/all
  - Liste de tous les paiements
  - Filtres: status, method, date_from, date_to

POST /api/payments/:id/refund
  - Rembourser un client
  - Créer une transaction inverse
```

### Admin - Gestion des versements
```
GET /api/vendor-payouts/all
  - Liste de tous les versements aux vendeurs
  - Filtres: status, vendor_id, date_from, date_to

POST /api/vendor-payouts/:id/process
  - Forcer un versement manuel

GET /api/vendor-payouts/stats
  - Statistiques: total versé, en attente, par période
```

### Client - Confirmation de livraison
```
POST /api/orders/:id/confirm-delivery
  - Confirmer la réception
  - DÉCLENCHE le versement au vendeur
  - Envoie notifications
```

## Sécurité et Vérifications

### Avant versement vendeur
```javascript
// Vérifications obligatoires
if (order.status !== 'delivered') {
  throw new Error('La commande doit être livrée');
}

if (order.payment_status !== 'paid') {
  throw new Error('Le paiement doit être confirmé');
}

if (order.delivered_at < Date.now() - 30 days) {
  throw new Error('Délai de rétractation dépassé');
}

// Vérifier qu'il n'y a pas de litige en cours
const dispute = await db('disputes')
  .where({ order_id: order.id, status: 'open' })
  .first();

if (dispute) {
  throw new Error('Un litige est en cours');
}
```

### Traçabilité
```javascript
// Toutes les transactions sont loggées
await db('transaction_logs').insert({
  type: 'vendor_payout',
  order_id: order.id,
  vendor_id: vendor.id,
  amount: merchantAmount,
  commission: commission,
  status: 'completed',
  processed_by: 'system', // ou admin.id
  notes: 'Versement automatique après confirmation client',
  created_at: db.fn.now()
});
```

## Dashboard Admin

### Indicateurs clés
1. **Commandes**
   - Total commandes
   - En attente
   - En cours
   - Livrées
   - Annulées

2. **Paiements**
   - Total reçu
   - En attente
   - Complétés
   - Échoués

3. **Versements vendeurs**
   - Total versé aux vendeurs (90%)
   - Commission retenue (10%)
   - En attente de versement
   - Échecs de versement

4. **Revenus plateforme**
   - Commission totale (10% de toutes les commandes livrées)
   - Évolution mensuelle
   - Projection

## Notifications

### Client confirme réception
```
✅ Client → Email + SMS: "Merci d'avoir confirmé la réception"
📧 Vendeur → "Le client a confirmé la réception. Votre paiement a été effectué"
💰 Admin → "Versement effectué: [Vendeur] - [Montant] - Commande #[Num]"
```

### Vendeur reçoit paiement
```
💸 "Vous avez reçu [Montant] pour la commande #[Num]"
💼 "Votre nouveau solde: [Balance]"
📊 "Consulter mes revenus"
```

## Cas particuliers

### Annulation
- Si annulation AVANT expédition → Remboursement intégral client
- Si annulation APRÈS expédition → Litige, décision admin

### Retour produit
- Client demande retour → Statut "return_requested"
- Vendeur accepte → Client renvoie
- Vendeur confirme réception → Remboursement client (aucun versement vendeur)

### Litige
- Client ou vendeur ouvre litige → Versement suspendu
- Admin examine → Décision (remboursement ou versement)
- Résolution → Transaction complétée

## À implémenter

### Priorité 1 (essentiel)
- [ ] Table `vendor_payouts`
- [ ] Table `vendor_wallets`
- [ ] Fonction `processMerchantPayout()`
- [ ] API `POST /api/orders/:id/confirm-delivery`
- [ ] Notifications vendeur (paiement reçu)

### Priorité 2 (important)
- [ ] Dashboard admin - Section "Versements"
- [ ] Page vendeur - "Mes revenus"
- [ ] Système de retrait vendeur
- [ ] Logs de transactions

### Priorité 3 (optionnel)
- [ ] Système de litiges
- [ ] Délai de rétractation (7-30 jours)
- [ ] Versements programmés (batch hebdomadaire)
- [ ] Export comptable

## Configuration

```javascript
// config/payment.js
module.exports = {
  PLATFORM_COMMISSION_RATE: 0.10, // 10%
  VENDOR_COMMISSION_RATE: 0.90,   // 90%
  MINIMUM_PAYOUT_AMOUNT: 5000,    // 5000 FCFA minimum
  PAYOUT_PROCESSING_FEE: 500,     // Frais de transaction
  AUTO_PAYOUT_ENABLED: true,      // Versement auto ou manuel
  DELIVERY_CONFIRMATION_DELAY: 0, // Délai avant versement (jours)
  CHARGEBACK_PERIOD: 30           // Période de rétractation (jours)
};
```

---

**Date de création**: 2 décembre 2025  
**Statut**: En développement  
**Version**: 1.0
