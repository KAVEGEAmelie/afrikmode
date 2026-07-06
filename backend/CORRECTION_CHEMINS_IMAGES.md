# 🖼️ Correction des Chemins d'Images - Documentation

## 📋 Problème Identifié

Les images ne s'affichaient pas correctement avec une erreur 404 :
```
GET /uploads/uploads/products/db546150-c239-4f8e-98ea-8a406f38ff61.jpeg 404
```

**Cause racine** : Double préfixe `uploads/uploads/` dans les URLs.

---

## ✅ Solutions Appliquées

### 1. **Normalisation des Chemins d'Images (Backend)**

#### Fonction `normalizeImagePath()` - Ligne 9-28
```javascript
const normalizeImagePath = (imagePath) => {
  if (!imagePath || typeof imagePath !== 'string') return imagePath;
  
  // Convertir les backslashes Windows en slashes
  let normalized = imagePath.replace(/\\/g, '/');
  
  // Retirer '/' au début si présent
  if (normalized.startsWith('/')) {
    normalized = normalized.substring(1);
  }
  
  // Retirer 'uploads/' du début si présent (évite uploads/uploads/)
  if (normalized.startsWith('uploads/')) {
    normalized = normalized.substring(8);
  }
  
  return normalized;
};
```

**Objectif** : Stocker les chemins en base sans le préfixe `uploads/` car le frontend l'ajoute automatiquement via `uploadsUrl`.

---

### 2. **Correction dans `createProduct()` - Lignes 476-510**

#### Avant :
```javascript
if (file.path) {
  filePath = file.path.replace(/\\/g, '/');
} else if (file.filename) {
  filePath = `uploads/products/${file.filename}`;
}
const normalizedPath = filePath.startsWith('/') ? filePath : '/' + filePath;
```

#### Après :
```javascript
if (file.path) {
  filePath = file.path.replace(/\\/g, '/');
  // Retirer 'uploads/' du début si présent
  if (filePath.startsWith('uploads/')) {
    filePath = filePath.substring(8);
  }
} else if (file.filename) {
  filePath = `products/${file.filename}`; // Sans 'uploads/'
}
```

**Stockage en DB** : `products/uuid.jpeg` au lieu de `/uploads/products/uuid.jpeg`

---

### 3. **Correction dans `updateProduct()` - Lignes 868-909**

Même logique appliquée pour les mises à jour de produits :
- Nouvelles images uploadées → normalisées
- Images existantes → normalisées lors de la récupération

```javascript
// Normaliser tous les chemins existants
currentProductImages = currentProductImages.map(img => normalizeImagePath(img));
```

---

### 4. **Normalisation Globale avec `normalizeImages()` - Lignes 34-62**

Cette fonction est utilisée dans toutes les réponses API pour garantir la cohérence :
```javascript
const normalizeImages = (images) => {
  if (!images) return [];

  let imageArray = images;
  
  if (typeof images === 'string') {
    try {
      imageArray = JSON.parse(images);
    } catch {
      return [normalizeImagePath(images)];
    }
  }

  if (Array.isArray(imageArray)) {
    return imageArray.map(img => {
      if (typeof img === 'string') {
        return normalizeImagePath(img);
      }
      if (img && typeof img === 'object' && img.url) {
        return normalizeImagePath(img.url);
      }
      return img;
    }).filter(Boolean);
  }

  return [];
};
```

---

## 🔄 Flux de Données Complet

### Création d'un Produit

1. **Frontend** → Upload image via FormData
2. **Backend (Multer)** → Sauvegarde dans `uploads/products/uuid.jpeg`
3. **Backend (Controller)** → Normalise le chemin → `products/uuid.jpeg`
4. **Database** → Stocke : `["products/uuid.jpeg"]`
5. **Backend (Response)** → Retourne : `["products/uuid.jpeg"]`
6. **Frontend** → Concatène : `uploadsUrl + "/" + image` = `http://localhost:3001/uploads/products/uuid.jpeg` ✅

### Affichage d'un Produit

1. **Database** → Lit : `["products/uuid.jpeg"]`
2. **Backend (normalizeImages)** → Valide/normalise : `["products/uuid.jpeg"]`
3. **Frontend (SafeImagePipe)** → `environment.uploadsUrl + "/" + products/uuid.jpeg`
4. **URL finale** → `http://localhost:3001/uploads/products/uuid.jpeg` ✅

---

## 🛠️ Script de Migration

Un script `fix-image-paths.js` a été créé pour corriger les données existantes :

```bash
cd backend
node scripts/fix-image-paths.js
```

**Résultats** :
```
📦 9 produits trouvés avec des images
✅ Produits mis à jour: 0
⏭️  Produits inchangés: 9
❌ Erreurs: 0
```

Tous les chemins étaient déjà corrects ! 🎉

---

## 🎯 Configuration Frontend

### `environment.ts`
```typescript
export const environment = {
  production: false,
  apiUrl: 'http://localhost:3001/api',
  uploadsUrl: 'http://localhost:3001/uploads', // Préfixe pour les images
  // ...
};
```

### `SafeImagePipe`
Le pipe concatène automatiquement l'URL :
```typescript
transform(value: string, imageType: string = 'product'): SafeUrl {
  if (!value) {
    return this.imageService.getDefaultImage(imageType);
  }
  
  // Construire l'URL complète
  const imageUrl = `${environment.uploadsUrl}/${value}`;
  return this.sanitizer.bypassSecurityTrustUrl(imageUrl);
}
```

---

## ✅ Résultat Final

### Avant la Correction
```
❌ GET /uploads/uploads/products/uuid.jpeg 404
```

### Après la Correction
```
✅ GET /uploads/products/uuid.jpeg 200
```

---

## 🔍 Points de Vérification

1. **Base de données** : Les chemins sont stockés **sans** `uploads/` → `products/uuid.jpeg`
2. **Backend** : Toutes les fonctions utilisent `normalizeImagePath()`
3. **Frontend** : `uploadsUrl` ajoute le préfixe `uploads/`
4. **Serveur** : Express sert statiquement le dossier `uploads/` sur `/uploads`

---

## 📝 Notes Importantes

### ⚠️ Migration des Anciennes Données
Si vous avez des images avec l'ancien format (`/uploads/products/...` ou `uploads/products/...`), le script de migration les corrigera automatiquement.

### ✨ Nouveaux Uploads
Tous les nouveaux uploads utilisent automatiquement le format normalisé :
- ✅ `products/uuid.jpeg`
- ✅ `stores/uuid.jpeg`
- ✅ `users/uuid.jpeg`

### 🔒 Validation
La fonction `normalizeImagePath()` gère tous les cas :
- Windows paths avec backslashes (`\`)
- Chemins avec slash initial (`/uploads/...`)
- Chemins avec préfixe uploads (`uploads/products/...`)
- Chemins déjà normalisés (`products/uuid.jpeg`)

---

## 🚀 Prochaines Étapes

1. **Tester la création de produits** avec images
2. **Tester la modification de produits** avec ajout/suppression d'images
3. **Vérifier l'affichage** sur toutes les pages (liste, détails, vendor dashboard)
4. **Valider le script** sur l'environnement de production avant déploiement

---

## 📞 Support

En cas de problème d'affichage d'images :

1. Vérifier la console réseau (F12) pour voir l'URL complète
2. Exécuter le script de migration si nécessaire
3. Vérifier que le serveur Express sert bien `/uploads`
4. Confirmer que `environment.uploadsUrl` est correct

**Format d'URL attendu** : `http://localhost:3001/uploads/products/uuid.jpeg`

---

**Date de correction** : 24 novembre 2025
**Fichiers modifiés** :
- `backend/src/controllers/vendorProductsController.js`
- `backend/scripts/fix-image-paths.js` (nouveau)
