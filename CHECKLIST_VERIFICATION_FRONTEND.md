# ✅ CHECKLIST DE VÉRIFICATION - FRONTEND ANGULAR

---

## 🔍 VÉRIFICATIONS À EFFECTUER

### 1️⃣ FLUX D'INSCRIPTION

**À Tester:**
```
[ ] Accès /register avec utilisateur connecté (GuestGuard fonctionne?)
[ ] Inscription avec email valide → Email de vérification reçu?
[ ] Inscription avec email existant → Erreur 409?
[ ] Password validation: < 6 caractères → Rejeté?
[ ] Terms not accepted → Bouton désactivé?
[ ] Redirection vers /register-success
[ ] Message email visible sur page success
[ ] Lien vérification email cliquable?
[ ] Code OTP reçu par email? (code dynamique?)
[ ] TTL du code OTP (ex: 15 minutes)?
[ ] /verify-email avec code invalide → Erreur?
[ ] /verify-email avec code expiré → Renouveller?
```

---

### 2️⃣ CONNEXION & TOKENS

**À Tester:**
```
[ ] Login avec email + password corrects → Token reçu?
[ ] Token sauvegardé en localStorage?
[ ] Refresh token sauvegardé en localStorage?
[ ] After login → Redirection selon rôle (admin/vendor/customer)?
[ ] Login avec email incorrect → "Email ou mot de passe incorrect"?
[ ] Login avec password incorrect → 401?
[ ] Remember me → Cookie persistant?
[ ] Logout → localStorage vidé?
[ ] Logout → /auth/logout appelé?
[ ] Session expirée (401) → Refresh token appelé?
[ ] Refresh token expiré → Redirection /login?
[ ] Double refresh simultané → Une seule requête?
```

---

### 3️⃣ AUTORISATION & GUARDS

**À Tester:**
```
[ ] /login sans authentification → Accessible?
[ ] /login avec authentification → Redirection accueil?
[ ] /cart sans authentification → Redirection /login?
[ ] /cart avec authentification → Accessible?
[ ] /admin sans role admin → Redirection /unauthorized?
[ ] /vendor/apply sans role vendor → VendorEligibilityGuard?
[ ] Navigation directe URL protégée → Guards effectifs?
```

---

### 4️⃣ PROFIL UTILISATEUR

**À Tester:**
```
[ ] /profile accessible après login?
[ ] /profile/personal-info → Composant charge?
[ ] /profile/personal-info → API /users/profile appelée?
[ ] Modification firstName → Sauvegardé?
[ ] Modification email → Vérification nécessaire?
[ ] /profile/addresses → Liste adresses affichées?
[ ] /profile/addresses → Ajouter adresse (API POST)?
[ ] /profile/addresses → Modifier adresse (API PUT)?
[ ] /profile/addresses → Supprimer adresse (API DELETE)?
[ ] /profile/security → 2FA setup accessible?
[ ] /profile/security → 2FA verify fonctionnel?
[ ] /profile → Avatar upload fonctionnel?
[ ] /profile → Preferences (notifications) sauvegardées?
```

---

### 5️⃣ PANIER

**À Tester:**
```
[ ] Product detail → Bouton "Ajouter au panier"?
[ ] Ajouter produit → API /cart/add appelée?
[ ] Panier → Icône nombre items mis à jour?
[ ] Panier → Quantité modifiable?
[ ] Panier → Produit supprimable?
[ ] Panier → Subtotal = sum(prix*quantité)?
[ ] Panier → Taxes calculées?
[ ] Panier → Frais livraison affichés?
[ ] Panier → Codes promo applicables?
[ ] Panier vide → Message "Panier vide"?
[ ] Panier persistant après rechargement page?
[ ] Panier synchronisé entre onglets?
```

---

### 6️⃣ CHECKOUT

**À Tester:**
```
[ ] /checkout accessible après login?
[ ] Étape 1: Adresse → Préchargée (user default)?
[ ] Étape 1: Adresse → Validation postale?
[ ] Étape 1: Adresse → Ajouter nouvelle?
[ ] Étape 2: Livraison → Options affichées?
[ ] Étape 2: Livraison → Prix mise à jour?
[ ] Étape 3: Paiement → Carte de crédit?
[ ] Étape 3: Paiement → PayPal option?
[ ] Étape 3: Paiement → Mobile Money option?
[ ] Étape 3: Paiement → Validations requises?
[ ] Étape 4: Confirmation → Résumé complet?
[ ] Étape 4: Confirmation → Bouton passer commande?
[ ] Navigation étapes (back/forward)?
[ ] Validation avant chaque étape?
```

---

### 7️⃣ PAIEMENT

**À Tester:**
```
[ ] Paiement carte → Appel API /payments/initiate?
[ ] Paiement avec coupon → Remise appliquée?
[ ] Paiement avec code promo manquant → Service existe?
[ ] Paiement réussi → Commande créée?
[ ] Paiement échoué → Message d'erreur affiché?
[ ] Paiement annulé → Panier conservé?
[ ] Redirection confirmation → /order-confirmation?
[ ] Confirmation → Email reçu?
[ ] Historique paiement accessible (/profile)?
[ ] Remboursement possible (admin)?
```

---

### 8️⃣ COMMANDES

**À Tester:**
```
[ ] /orders → Liste commandes utilisateur?
[ ] /orders → Pagination fonctionnelle?
[ ] /orders/:id → Détail commande?
[ ] Détail → Items avec prix/quantité?
[ ] Détail → Adresse livraison?
[ ] Détail → Statut commande?
[ ] Détail → Statut paiement?
[ ] Détail → Bouton tracker?
[ ] /orders/:id/tracking → Suivi colis?
[ ] Suivi → Mise à jour temps réel?
[ ] Suivi → Notifications push?
[ ] Annulation commande possible?
[ ] Retour/Échange fonctionnel?
```

---

### 9️⃣ WISHLIST & FAVORIS

**À Tester:**
```
[ ] Product detail → Bouton "Ajouter aux favoris"?
[ ] Ajout favorite → API appelée?
[ ] Icône favorite change (heart plein)?
[ ] /profile/wishlist → Favoris affichés?
[ ] Favoris → Supprimable?
[ ] Favoris → Transférer au panier?
[ ] Nombre favoris correct?
[ ] Favoris persistants?
```

---

### 🔟 NOTIFICATIONS & MESSAGERIE

**À Tester:**
```
[ ] /messages → Conversations chargées?
[ ] /messages → Nouvelle conversation?
[ ] Message → Envoi fonctionnel?
[ ] Message → Réception temps réel (WebSocket)?
[ ] Notifications → Icône cloche affichée?
[ ] Notifications → Compteur correct?
[ ] Notifications → Types variés (order, payment, message)?
[ ] Notifications → Marquer comme lue?
[ ] Notifications → Clic redirige vers source?
```

---

### 1️⃣1️⃣ API & BACKEND

**À Vérifier:**
```
[ ] environment.apiUrl pointe vers correct backend?
[ ] CORS configuré côté backend?
[ ] Rate limiting en place?
[ ] Request logging activé (logs)?
[ ] Error logging activé?
[ ] OTP generation côté backend?
[ ] Email sending fonctionnel?
[ ] Database transactions pour commandes?
[ ] Inventory gestion (stock décrément)?
[ ] Payment provider intégration (Stripe/PayPal)?
```

---

### 1️⃣2️⃣ PERFORMANCE

**À Mesurer:**
```
[ ] Bundle size (avec vs sans lazy loading)?
[ ] Temps chargement page accueil?
[ ] Temps chargement page produit?
[ ] Temps réponse API (p50, p95)?
[ ] Nombre requêtes par page?
[ ] Lazy loading des images?
[ ] Cache HTTP fonctionnel?
[ ] Compression gzip activée?
[ ] Web vitals acceptables?
```

---

### 1️⃣3️⃣ SÉCURITÉ

**À Vérifier:**
```
[ ] HTTPS en production?
[ ] Token JWT valide?
[ ] Refresh token HTTPOnly?
[ ] CSRF protection?
[ ] XSS protection (sanitize)?
[ ] SQL injection protection (API côté backend)?
[ ] Validation input côté client ET serveur?
[ ] Secrets (API keys) en variables d'environnement?
[ ] Pas d'expose de données sensibles?
[ ] Rate limiting authentification?
[ ] 2FA fonctionnel?
```

---

### 1️⃣4️⃣ RESPONSIVE & MOBILE

**À Tester:**
```
[ ] Mobile (320px) → Lisible?
[ ] Tablet (768px) → Layout OK?
[ ] Desktop (1920px) → Utilisable?
[ ] Touch interactions (menus, modals)?
[ ] Clavier navigation (accessibility)?
[ ] Zoom et pinch fonctionnels?
[ ] Images responsive?
[ ] Tests sur Chrome, Firefox, Safari?
```

---

### 1️⃣5️⃣ ERREURS COMMUNES

**À Tester:**
```
[ ] Charger page sans internet → Erreur friendly?
[ ] Fermer app et rouvrir → État persistant?
[ ] Double-cliquer bouton → Une seule soumission?
[ ] Naviguer en arrière après logout → /login?
[ ] Rafraîchir page après delete → Données à jour?
[ ] Logout depuis onglet 1 → Onglet 2 aussi logout?
[ ] Erreur 500 backend → Message utilisateur?
[ ] Timeout reqête 5sec → Retry ou erreur?
```

---

## 📋 COMPOSANTS À IMPLÉMENTER

```
URGENT:
[ ] features/profile/components/personal-info/personal-info.component.ts
[ ] features/profile/components/security/security.component.ts
[ ] features/profile/components/addresses/addresses.component.ts
[ ] features/profile/components/order-history/order-history.component.ts

IMPORTANT:
[ ] Coupon service (coupon.service.ts)
[ ] Refresh cart display after order
[ ] Payment error handling component
[ ] Order tracking component
[ ] Return/Refund flow

NICE-TO-HAVE:
[ ] Analytics component
[ ] Recommendation engine
[ ] Live chat widget
[ ] Mobile app (React Native?)
```

---

## 🔄 SERVICES À VÉRIFIER/COMPLÉTER

```
[ ] auth.service.ts - refreshToken logic complet?
[ ] cart.service.ts - Remove item endpoint?
[ ] order.service.ts - Cancel order endpoint?
[ ] payment.service.ts - All payment methods supported?
[ ] address.service.ts - Geocoding function utilisée?
[ ] product.service.ts - Search endpoint mappé?
[ ] review.service.ts - Helpful vote logic?
[ ] notification.service.ts - WebSocket fallback?
[ ] messaging.service.ts - Upload attachments?
[ ] upload.service.ts - File size limit?
```

---

## 📊 LOGS À VÉRIFIER

```
Application Startup:
[ ] Correct API URL logged?
[ ] Interceptors registered?
[ ] Routes loaded?
[ ] Auth state initialized?

Login Flow:
[ ] Request sent log?
[ ] Response received log?
[ ] Token saved log?
[ ] Redirect log?

Error Scenarios:
[ ] 401 logged?
[ ] Refresh token attempt logged?
[ ] Final redirect logged?

API Calls:
[ ] Request method/URL logged?
[ ] Response status logged?
[ ] Error details logged?
```

---

## 🎯 TEST SCENARIOS END-TO-END

### Scénario 1: Nouvel Utilisateur
```
1. Accès homepage
2. Clic "S'inscrire"
3. Remplissage formulaire
4. Clic "Créer compte"
5. Email vérification reçu
6. Clic lien email
7. Saisie code OTP
8. Confirmation email
9. Redirection login
10. Connexion
11. Accueil utilisateur connecté
✅ Vérifier chaque étape
```

### Scénario 2: Achat Produit
```
1. Parcourir produits
2. Sélectionner produit
3. Ajouter au panier
4. Modifier quantité
5. Aller à checkout
6. Saisir adresse
7. Sélectionner livraison
8. Paiement
9. Confirmation
10. Email reçu
11. Commande visible /orders
✅ Vérifier chaque étape
```

### Scénario 3: Avis & Retour
```
1. /orders/:id
2. Écrire avis
3. Noter produit (1-5)
4. Ajouter photos
5. Soumettre
6. Email confirmation
7. Avis visible product page
✅ Vérifier modération?
```

---

## 🚨 PROBLÈMES POTENTIELS À CHERCHER

```
Bug Frontend:
[ ] Panier réinitié au refresh?
[ ] User data stale après update?
[ ] Notifications manquées?
[ ] Erreurs console (non-critical)?
[ ] Memory leaks (souscriptions non fermées)?
[ ] Performance dégradation (lag)?

Bug Backend:
[ ] Commandes dupliquées?
[ ] Inventaire décalé?
[ ] Paiements non confirmés?
[ ] Emails non envoyés?
[ ] Transactions incohérentes?

UX Issues:
[ ] Temps d'attente trop long?
[ ] Messages d'erreur cryptiques?
[ ] Navigation confuse?
[ ] Boutons non cliquables?
[ ] Layout cassé mobile?
```

---

## ✨ MÉTRIQUES À TRACKER

```
Performance:
- Time to Interactive (TTI)
- First Contentful Paint (FCP)
- Cumulative Layout Shift (CLS)
- API response time (p50, p95, p99)

Usability:
- % utilisateurs finissant achat
- Taux abandon panier
- Taux erreurs formulaire
- Support tickets liés aux bugs

Business:
- Conversion rate
- AOV (Average Order Value)
- Customer satisfaction
- Return rate
```

---

**Utiliser cette checklist pour valider production-readiness**
