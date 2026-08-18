# 🚀 GUIDE D'INSTALLATION COMPLÈTE — AfrikMode

Ce guide permet d'installer le projet **à l'identique** sur un nouvel ordinateur : mêmes comptes, mêmes produits, mêmes boutiques, mêmes images.

---

## 📦 Ce qui est inclus dans ce dépôt GitHub

| Élément | Emplacement | Contenu |
|---|---|---|
| Code backend (Node/Express) | `backend/` | API complète, port 3001 |
| Code frontend (Angular 20) | `thesymo-platform/afrikmode-client-app/` | Interface, port 4200 |
| **Sauvegarde de la base de données** | `database-backup/afrikmode_db.sql` | Tous les utilisateurs, produits, commandes, paiements |
| **Images produits/boutiques** | `backend/uploads/` | 148 fichiers (~24 Mo) |
| Modèle de configuration | `backend/config.env.example` | À copier en `config.env` |

⚠️ **NON inclus** (secrets, à copier par clé USB depuis l'ancien ordinateur) :
- `backend/config.env` (le vrai, avec les mots de passe)
- `backend/firebase-service-account.json`

---

## 🛠️ Prérequis sur le nouvel ordinateur

- **Node.js** v20+ (v24 recommandé)
- **PostgreSQL** 14+
- **Git**
- (optionnel) **ngrok** pour l'accès mobile

---

## 📋 Installation pas à pas

### Étape 1 — Cloner le projet

```bash
git clone https://github.com/KAVEGEAmelie/afrikmode.git
cd afrikmode
```

### Étape 2 — Installer les dépendances

```bash
cd backend && npm install
cd ../thesymo-platform/afrikmode-client-app && npm install
cd ../..
```

### Étape 3 — Restaurer la base de données ⭐ (C'EST CE QUI REMPLIT LES PAGES !)

Si les pages sont vides (accueil, produits, admin…), c'est que cette étape n'a pas été faite.

```bash
# 1. Créer la base (mot de passe postgres demandé)
createdb -U postgres afrikmode_db

# 2. Restaurer TOUTES les données (produits, comptes, commandes...)
psql -U postgres -d afrikmode_db < database-backup/afrikmode_db.sql
```

> Si `createdb` échoue avec "base existe déjà", supprimer d'abord :
> `dropdb -U postgres afrikmode_db` puis recommencer.

**Vérification :**
```bash
psql -U postgres -d afrikmode_db -c "SELECT count(*) FROM products;"
# Doit afficher : 44
```

### Étape 4 — Configuration backend

```bash
cd backend
cp config.env.example config.env
```

Puis ouvrir `config.env` et remplir les valeurs `<A_REMPLIR>` :
- `DB_PASSWORD` → le mot de passe PostgreSQL du nouvel ordinateur
- `JWT_SECRET`, `REFRESH_TOKEN_SECRET`, `SESSION_SECRET` → copier depuis l'ancien PC (ou inventer des chaînes longues aléatoires — mais alors tout le monde devra se reconnecter)
- `MAIL_USER` / `MAIL_PASS` → compte Gmail `amekentreprise@gmail.com` + mot de passe d'application
- `FEDAPAY_SECRET_KEY` → clé sandbox FedaPay

Copier aussi `firebase-service-account.json` (clé USB) dans `backend/`.

### Étape 5 — Lancer le projet

```bash
# Terminal 1 — Backend
cd backend
node src/server.js
# Vérifier : http://localhost:3001/api/health doit répondre

# Terminal 2 — Frontend
cd thesymo-platform/afrikmode-client-app
npx ng serve
# Ouvrir : http://localhost:4200
```

### Étape 6 (optionnel) — ngrok pour montrer sur téléphone

```bash
# Le frontend doit être lancé avec :
npx ng serve --port 4200 --host 0.0.0.0 --allowed-hosts

# Puis dans un autre terminal :
ngrok http 4200
```

---

## 👤 COMPTES DE CONNEXION

### Comptes principaux (les tiens)

| Rôle | Email | Remarque |
|---|---|---|
| 👑 **Admin** | `manager@afrikmode.com` | Marie Kouassi — compte admin principal |
| 👑 Admin | `amekentreprise@gmail.com` | Admin AfrikMode (compte email de la plateforme) |
| 🏪 **Vendeur** | `ameliekavege8@gmail.com` | Amélie KAVEGE — boutique **Afro Essence** |
| 🛒 **Client** | `moijuste755@gmail.com` | Juste MOI — compte client de démo |
| 🛒 Client | `kavegesamuel@gmail.com` | Samuel KAVEGE |

> Mots de passe : ceux que tu as définis toi-même (inchangés, ils sont dans la base restaurée).

### Comptes de test (mot de passe : `AfrikMode2024!`)

| Rôle | Email |
|---|---|
| Admin | `admin@test.com` |
| Vendeur | `vendor@test.com` |
| Client | `customer@test.com` |

### Comptes de démonstration (données fictives)

- Vendeurs : `fatou@afrikstyle.tg`, `koffi@bogolan.tg`, `aisha@elegancetogo.com`
- Clients : `client1@test.com`, `client2@test.com`, `client3@test.com`, `international@test.com`
- Admin régional : `regional@afrikmode.com`

---

## 📊 DONNÉES INCLUSES DANS LA SAUVEGARDE

| Donnée | Quantité |
|---|---|
| Utilisateurs | 20 |
| Boutiques | 2 (**Afro Essence** ✅ active, **Boutique Test Démo** ✅ active) |
| Catégories | 27 |
| Produits | 44 (dont « Vetement femme classe » 100 FCFA, « Duo Enfants "Gala" »…) |
| Commandes | 10 (dont AFM-20260803-2907 livrée+confirmée pour la démo retrait) |

**État financier vendeur (Afro Essence / Amélie)** :
- Solde disponible : **1 200 FCFA** (prêt pour la démo « Demande de retrait »)
- Historique retraits : 1500 FCFA versé, 400 FCFA versé, 2×90 FCFA versés, 1 annulé
- Moyen de paiement : Mobile Money TMoney `+228 92 23 60 69` (actif)

**Démo soutenance — parcours de l'argent** :
1. Client `moijuste755@gmail.com` achète → paiement FedaPay sandbox
2. Vendeur `ameliekavege8@gmail.com` → Finances → « Demande de retrait » (frais : max(2%, 100 FCFA), plafonné 10%)
3. Admin `manager@afrikmode.com` → Finances → Versements → Approuver
   - < 1000 FCFA : approbation manuelle automatique
   - FedaPay sandbox refuse les transferts (« Opération non autorisée ») → bouton **« Approuver en manuel »** dans le dialogue
4. Fil d'actualité admin : « 💸 Demande de retrait de X FCFA par [vendeur] »

---

## 🖼️ GESTION DES IMAGES — COMMENT ÇA MARCHE

### Architecture

1. Les fichiers images sont stockés dans **`backend/uploads/`** (inclus dans ce dépôt : produits, boutiques, avatars)
2. Le backend les sert sur **`http://localhost:3001/uploads/...`**
3. En base de données, les chemins sont stockés de 2 façons (historique) :
   - `products/mon-image.jpg` (sans préfixe)
   - `/uploads/products/mon-image.jpg` (avec préfixe)
4. Le frontend **normalise** les deux formats avant d'ajouter `http://localhost:3001/uploads/` :
   ```ts
   imagePath.replace(/^\/?uploads\//, '').replace(/^\//, '')
   ```

### Fichiers frontend qui gèrent les images (déjà corrigés, ne pas retoucher)

- `src/app/core/services/image.service.ts` — service central
- `src/app/core/services/order.service.ts`
- `src/app/features/cart/cart.component.ts`
- `src/app/features/orders/orders-list/orders-list.component.ts`
- `order-history.component.ts`, `vendor-orders.component.ts`

### Si les images ne s'affichent pas sur le nouvel ordinateur

1. **Vérifier que le dossier existe** : `ls backend/uploads/products | head` → doit lister des fichiers
2. **Backend lancé ?** Tester une image directement : ouvrir `http://localhost:3001/uploads/products/<nom-fichier>` dans le navigateur
3. **Vider le cache navigateur** : `Ctrl+Shift+R`
4. Vérifier `UPLOADS_URL=http://localhost:3001/uploads` dans `config.env`
5. Vérifier `uploadsUrl: 'http://localhost:3001/uploads'` dans `src/environments/environment.ts`

---

## 🔄 METTRE À JOUR LA SAUVEGARDE (avant de changer d'ordinateur)

Après avoir ajouté des produits/commandes sur un ordinateur, ré-exporter et pousser :

```bash
cd ~/Bureau/N/porjets/porjet-thesymo   # (chemin du projet)
PGPASSWORD=<mot_de_passe> pg_dump -U postgres -h localhost afrikmode_db > database-backup/afrikmode_db.sql
git add -A
git commit -m "Mise à jour sauvegarde base de données + images"
git push origin main
```

Sur l'autre ordinateur ensuite :
```bash
git pull
dropdb -U postgres afrikmode_db && createdb -U postgres afrikmode_db
psql -U postgres -d afrikmode_db < database-backup/afrikmode_db.sql
```

---

## 🆘 DÉPANNAGE RAPIDE

| Problème | Solution |
|---|---|
| Pages toutes vides | La base n'est pas restaurée → Étape 3 |
| Images cassées | Voir section Images ci-dessus |
| `password authentication failed` | Corriger `DB_PASSWORD` dans `config.env` |
| Backend ne démarre pas | `config.env` manquant ou incomplet |
| Port 3001 occupé | `pkill -f "node src/server.js"` puis relancer |
| Frontend erreur de compilation | `rm -rf node_modules && npm install` |
| Email non reçu | Vérifier le dossier **Spam** ; le lien de vérification est aussi affiché dans les logs serveur |
| Connexion impossible après changement de `JWT_SECRET` | Normal, se reconnecter simplement |
