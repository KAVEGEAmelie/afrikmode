/**
 * Script de migration pour corriger les chemins d'images dans la base de données
 * Retire les préfixes 'uploads/' et '/' pour éviter les doublons d'URL
 */

const db = require('../src/config/database');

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

const fixImagePaths = async () => {
  console.log('🔧 Démarrage de la correction des chemins d\'images...\n');

  try {
    // Récupérer tous les produits avec des images
    const products = await db('products')
      .whereNotNull('images')
      .orWhereNotNull('primary_image');

    console.log(`📦 ${products.length} produits trouvés avec des images\n`);

    let updatedCount = 0;
    let errorCount = 0;

    for (const product of products) {
      try {
        let needsUpdate = false;
        const updates = {};

        // Traiter le champ images (JSON array)
        if (product.images) {
          let imagesArray = [];
          
          try {
            imagesArray = typeof product.images === 'string' 
              ? JSON.parse(product.images) 
              : product.images;
          } catch (e) {
            console.warn(`⚠️  Produit ${product.id}: Impossible de parser images`);
            continue;
          }

          if (Array.isArray(imagesArray)) {
            const normalizedImages = imagesArray.map(img => normalizeImagePath(img));
            
            // Vérifier si au moins une image a changé
            const hasChanged = normalizedImages.some((norm, idx) => norm !== imagesArray[idx]);
            
            if (hasChanged) {
              updates.images = JSON.stringify(normalizedImages);
              needsUpdate = true;
              console.log(`📸 Produit ${product.name} (${product.id}):`);
              console.log(`   Avant: ${JSON.stringify(imagesArray)}`);
              console.log(`   Après: ${JSON.stringify(normalizedImages)}`);
            }
          }
        }

        // Traiter le champ primary_image
        if (product.primary_image) {
          const normalizedPrimary = normalizeImagePath(product.primary_image);
          
          if (normalizedPrimary !== product.primary_image) {
            updates.primary_image = normalizedPrimary;
            needsUpdate = true;
            console.log(`🖼️  Produit ${product.name} (${product.id}):`);
            console.log(`   primary_image Avant: ${product.primary_image}`);
            console.log(`   primary_image Après: ${normalizedPrimary}`);
          }
        }

        // Mettre à jour si nécessaire
        if (needsUpdate) {
          await db('products')
            .where('id', product.id)
            .update(updates);
          
          updatedCount++;
          console.log(`✅ Produit mis à jour\n`);
        }

      } catch (error) {
        errorCount++;
        console.error(`❌ Erreur lors du traitement du produit ${product.id}:`, error.message);
      }
    }

    // Traiter aussi les stores
    console.log('\n🏪 Correction des chemins d\'images des boutiques...\n');
    const stores = await db('stores')
      .whereNotNull('logo_url')
      .orWhereNotNull('banner_url');

    let storesUpdated = 0;
    for (const store of stores) {
      try {
        let needsUpdate = false;
        const updates = {};

        if (store.logo_url) {
          const normalized = normalizeImagePath(store.logo_url);
          if (normalized !== store.logo_url) {
            updates.logo_url = normalized;
            needsUpdate = true;
            console.log(`🏪 Boutique ${store.name}: logo_url ${store.logo_url} → ${normalized}`);
          }
        }

        if (store.banner_url) {
          const normalized = normalizeImagePath(store.banner_url);
          if (normalized !== store.banner_url) {
            updates.banner_url = normalized;
            needsUpdate = true;
            console.log(`🏪 Boutique ${store.name}: banner_url ${store.banner_url} → ${normalized}`);
          }
        }

        if (needsUpdate) {
          await db('stores').where('id', store.id).update(updates);
          storesUpdated++;
          console.log(`✅ Boutique mise à jour\n`);
        }
      } catch (error) {
        errorCount++;
        console.error(`❌ Erreur boutique ${store.id}:`, error.message);
      }
    }

    // Traiter aussi les utilisateurs
    console.log('\n👤 Correction des chemins d\'avatars...\n');
    const users = await db('users').whereNotNull('avatar_url');

    let usersUpdated = 0;
    for (const user of users) {
      try {
        const normalized = normalizeImagePath(user.avatar_url);
        if (normalized !== user.avatar_url) {
          await db('users').where('id', user.id).update({ avatar_url: normalized });
          usersUpdated++;
          console.log(`👤 User ${user.email}: avatar_url ${user.avatar_url} → ${normalized}`);
        }
      } catch (error) {
        errorCount++;
        console.error(`❌ Erreur user ${user.id}:`, error.message);
      }
    }

    console.log('\n📊 Résumé:');
    console.log(`   ✅ Produits mis à jour: ${updatedCount}`);
    console.log(`   ✅ Boutiques mises à jour: ${storesUpdated}`);
    console.log(`   ✅ Utilisateurs mis à jour: ${usersUpdated}`);
    console.log(`   ⏭️  Produits inchangés: ${products.length - updatedCount - errorCount}`);
    console.log(`   ❌ Erreurs: ${errorCount}`);
    console.log('\n✨ Migration terminée!');

  } catch (error) {
    console.error('❌ Erreur fatale:', error);
    process.exit(1);
  } finally {
    await db.destroy();
  }
};

// Exécuter le script
fixImagePaths();
