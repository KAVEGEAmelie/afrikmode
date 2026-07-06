require('dotenv').config({ path: './config.env' });
const db = require('./src/config/database');

async function checkAmelieKavege() {
  try {
    console.log('\n🔍 Vérification détaillée - Amelie Kavege\n');

    const userId = '0008f089-e383-4564-8bb9-20524a42b6a5';
    const email = 'kavegeamelie@gmail.com';

    // Récupérer l'utilisateur
    const user = await db('users')
      .where({ id: userId })
      .orWhere({ email: email })
      .first();

    if (!user) {
      console.log('❌ Utilisateur non trouvé');
      return;
    }

    console.log('═══════════════════════════════════════════════════════');
    console.log('👤 INFORMATIONS UTILISATEUR');
    console.log('═══════════════════════════════════════════════════════');
    console.log(`Nom complet : ${user.first_name} ${user.last_name || ''}`);
    console.log(`Email : ${user.email}`);
    console.log(`Téléphone : ${user.phone || 'Non renseigné'}`);
    console.log(`ID : ${user.id}`);
    console.log(`Rôle : ${user.role}`);
    console.log(`Statut compte : ${user.status || 'active'}`);
    console.log(`Email vérifié : ${user.email_verified ? '✅ Oui' : '❌ Non'}`);
    console.log(`Téléphone vérifié : ${user.phone_verified ? '✅ Oui' : '❌ Non'}`);
    console.log(`Date de création : ${user.created_at}`);
    console.log(`Dernière connexion : ${user.last_login || 'Jamais'}`);
    console.log('');

    // Vérifier toutes les boutiques
    const stores = await db('stores')
      .where({ owner_id: user.id })
      .orderBy('created_at', 'desc');

    console.log('═══════════════════════════════════════════════════════');
    console.log(`🏪 BOUTIQUES (${stores.length})`);
    console.log('═══════════════════════════════════════════════════════');

    if (stores.length === 0) {
      console.log('❌ Aucune boutique trouvée\n');
    } else {
      stores.forEach((store, index) => {
        console.log(`\n${index + 1}. ${store.name}`);
        console.log(`   📍 Slug : ${store.slug}`);
        console.log(`   🆔 ID : ${store.id}`);
        console.log(`   📊 Statut : ${store.status}`);
        console.log(`   ✅ Vérifiée : ${store.is_verified ? 'Oui' : 'Non'}`);
        console.log(`   🔢 Numéro candidature : ${store.application_number || 'N/A'}`);
        console.log(`   📧 Email boutique : ${store.email || 'N/A'}`);
        console.log(`   📞 Téléphone boutique : ${store.phone || 'N/A'}`);
        console.log(`   📍 Ville : ${store.city || 'N/A'}`);
        console.log(`   🌍 Pays : ${store.country || 'N/A'}`);
        console.log(`   📅 Créée le : ${store.created_at}`);
        console.log(`   📅 Modifiée le : ${store.updated_at || 'Jamais'}`);
        console.log(`   🗑️  Supprimée : ${store.deleted_at ? `Oui (${store.deleted_at})` : 'Non'}`);
        
        // Vérifier les documents
        if (store.documents) {
          const docs = typeof store.documents === 'string' 
            ? JSON.parse(store.documents) 
            : store.documents;
          console.log(`   📄 Documents : ${Object.keys(docs).length} document(s)`);
          Object.keys(docs).forEach(key => {
            console.log(`      - ${key}: ${docs[key].fileName || 'N/A'}`);
          });
        } else {
          console.log(`   📄 Documents : Aucun`);
        }
      });
    }

    // Vérifier les commandes liées aux boutiques
    console.log('\n═══════════════════════════════════════════════════════');
    console.log('📦 COMMANDES');
    console.log('═══════════════════════════════════════════════════════');
    
    if (stores.length > 0) {
      for (const store of stores) {
        const orders = await db('orders')
          .where({ store_id: store.id })
          .count('* as count')
          .first();
        
        console.log(`Boutique "${store.name}" : ${orders.count} commande(s)`);
      }
    } else {
      console.log('Aucune commande (pas de boutique)');
    }

    // Vérifier les produits
    console.log('\n═══════════════════════════════════════════════════════');
    console.log('🛍️ PRODUITS');
    console.log('═══════════════════════════════════════════════════════');
    
    if (stores.length > 0) {
      for (const store of stores) {
        const products = await db('products')
          .where({ store_id: store.id })
          .whereNull('deleted_at')
          .count('* as count')
          .first();
        
        console.log(`Boutique "${store.name}" : ${products.count} produit(s)`);
      }
    } else {
      console.log('Aucun produit (pas de boutique)');
    }

    // Résumé final
    console.log('\n═══════════════════════════════════════════════════════');
    console.log('📋 RÉSUMÉ');
    console.log('═══════════════════════════════════════════════════════');
    
    const activeStores = stores.filter(s => s.status === 'active' && !s.deleted_at);
    const pendingStores = stores.filter(s => s.status === 'pending' && !s.deleted_at);
    const closedStores = stores.filter(s => (s.status === 'closed' || s.status === 'suspended') && !s.deleted_at);
    
    console.log(`Rôle actuel : ${user.role}`);
    console.log(`Boutiques totales : ${stores.length}`);
    console.log(`  - Actives : ${activeStores.length}`);
    console.log(`  - En attente : ${pendingStores.length}`);
    console.log(`  - Fermées/Suspendues : ${closedStores.length}`);
    
    if (user.role === 'vendor' || activeStores.length > 0) {
      console.log(`\n✅ STATUT : VENDEUR ACTIF`);
      console.log(`   → Peut accéder au dashboard vendeur`);
      console.log(`   → Peut créer des produits`);
      console.log(`   → Peut gérer ses commandes`);
    } else if (pendingStores.length > 0) {
      console.log(`\n⏳ STATUT : CANDIDATURE EN COURS`);
      console.log(`   → En attente d'approbation admin`);
      console.log(`   → Bouton header : "Suivre ma candidature"`);
      console.log(`   → Numéro : ${pendingStores[0].application_number || 'N/A'}`);
    } else {
      console.log(`\n👤 STATUT : CLIENT`);
      console.log(`   → Peut créer une nouvelle boutique`);
      console.log(`   → Bouton header : "Devenir vendeur"`);
    }

    console.log('\n═══════════════════════════════════════════════════════\n');

  } catch (error) {
    console.error('❌ Erreur lors de la vérification:', error);
  } finally {
    await db.destroy();
  }
}

checkAmelieKavege();

