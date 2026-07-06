require('dotenv').config({ path: './config.env' });
const db = require('./src/config/database');

async function testEndpoint() {
  try {
    console.log('\n🔍 Test de l\'endpoint /api/stores/my/status pour Amelie\n');

    const userId = '0008f089-e383-4564-8bb9-20524a42b6a5';

    // Simuler ce que fait l'endpoint
    const stores = await db('stores')
      .select([
        'id',
        'name',
        'slug',
        'status',
        'is_verified',
        'application_number',
        'created_at'
      ])
      .where({ owner_id: userId })
      .whereNull('deleted_at')
      .orderBy('created_at', 'desc');

    console.log(`📊 Boutiques trouvées : ${stores.length}`);
    stores.forEach(store => {
      console.log(`  - ${store.name} : ${store.status} (${store.application_number || 'N/A'})`);
    });

    // Déterminer le statut global pour le bouton
    let buttonStatus = 'none';
    let buttonText = 'Devenir vendeur';
    let buttonRoute = '/vendor/apply';
    let latestStore = null;

    if (stores.length > 0) {
      latestStore = stores[0];
      
      // Simuler un utilisateur customer
      const userRole = 'customer'; // Amelie est customer
      
      if (userRole === 'vendor' || userRole === 'admin' || userRole === 'super_admin') {
        const activeStore = stores.find(s => s.status === 'active');
        if (activeStore) {
          buttonStatus = 'active';
          buttonText = 'Mon Dashboard';
          buttonRoute = '/vendor/dashboard';
        } else {
          const pendingStore = stores.find(s => s.status === 'pending');
          if (pendingStore) {
            buttonStatus = 'pending';
            buttonText = 'Suivre ma candidature';
            buttonRoute = `/vendor/application-status?number=${pendingStore.application_number || ''}`;
          }
        }
      } else {
        // Utilisateur customer - vérifier le statut de la dernière boutique
        console.log(`\n🔍 Dernière boutique : ${latestStore.name}`);
        console.log(`   Statut : ${latestStore.status}`);
        console.log(`   Numéro : ${latestStore.application_number || 'N/A'}`);
        
        if (latestStore.status === 'pending') {
          buttonStatus = 'pending';
          buttonText = 'Suivre ma candidature';
          buttonRoute = `/vendor/application-status?number=${latestStore.application_number || ''}`;
          console.log(`\n✅ Devrait retourner : buttonStatus = 'pending'`);
        } else if (latestStore.status === 'active') {
          buttonStatus = 'active';
          buttonText = 'Mon Dashboard';
          buttonRoute = '/vendor/dashboard';
        }
      }
    }

    console.log('\n═══════════════════════════════════════════════════════');
    console.log('📤 RÉPONSE SIMULÉE DE L\'ENDPOINT');
    console.log('═══════════════════════════════════════════════════════');
    console.log(JSON.stringify({
      success: true,
      data: {
        buttonStatus,
        buttonText,
        buttonRoute,
        storesCount: stores.length,
        stores: stores.map(store => ({
          id: store.id,
          name: store.name,
          slug: store.slug,
          status: store.status,
          isVerified: store.is_verified,
          applicationNumber: store.application_number,
          createdAt: store.created_at
        })),
        latestStore: latestStore ? {
          id: latestStore.id,
          name: latestStore.name,
          status: latestStore.status,
          applicationNumber: latestStore.application_number
        } : null
      }
    }, null, 2));

    console.log('\n✅ Test terminé\n');

  } catch (error) {
    console.error('❌ Erreur:', error);
  } finally {
    await db.destroy();
  }
}

testEndpoint();

