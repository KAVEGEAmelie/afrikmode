const db = require('./src/config/database');

async function checkCartData() {
  try {
    console.log('🔍 Recherche de l\'utilisateur...');
    
    // Trouver l'utilisateur
    const user = await db('users')
      .where({ email: 'kavegeamelie@gmail.com' })
      .first();
    
    if (!user) {
      console.log('❌ Utilisateur non trouvé');
      return;
    }
    
    console.log('✅ Utilisateur trouvé:', {
      id: user.id,
      email: user.email,
      firstName: user.first_name,
      lastName: user.last_name
    });
    
    // Récupérer le panier
    console.log('\n📦 Récupération du panier...');
    const cartItems = await db('cart_items as ci')
      .select([
        'ci.id',
        'ci.user_id',
        'ci.product_id',
        'ci.quantity',
        'ci.created_at',
        'p.name as product_name',
        'p.price as current_price'
      ])
      .leftJoin('products as p', 'ci.product_id', 'p.id')
      .where('ci.user_id', user.id)
      .whereNull('ci.deleted_at');
    
    console.log('\n📊 Items dans le panier:', cartItems.length);
    
    if (cartItems.length > 0) {
      console.log('\nDétails des items:');
      cartItems.forEach((item, index) => {
        console.log(`\n${index + 1}. ${item.product_name || 'Produit supprimé'}`);
        console.log(`   - ID item: ${item.id}`);
        console.log(`   - Produit ID: ${item.product_id}`);
        console.log(`   - Quantité: ${item.quantity}`);
        console.log(`   - Prix unitaire produit: ${item.current_price || 'N/A'} FCFA`);
        console.log(`   - Ajouté le: ${item.created_at}`);
      });
      
      // Calculer le total des quantités
      const totalQuantity = cartItems.reduce((sum, item) => sum + parseInt(item.quantity), 0);
      console.log(`\n📊 TOTAL QUANTITÉS (compteur): ${totalQuantity}`);
      console.log(`📊 NOMBRE D'ITEMS (articles): ${cartItems.length}`);
      
      // Calculer le montant total
      const totalAmount = cartItems.reduce((sum, item) => {
        const price = parseFloat(item.current_price) || 0;
        return sum + (price * parseInt(item.quantity));
      }, 0);
      console.log(`💰 MONTANT TOTAL: ${totalAmount.toFixed(2)} FCFA`);
    } else {
      console.log('⚠️ Aucun item dans le panier');
    }
    
    // Vérifier s'il y a des doublons
    console.log('\n🔍 Vérification des doublons...');
    const productIds = cartItems.map(item => item.product_id);
    const duplicates = productIds.filter((item, index) => productIds.indexOf(item) !== index);
    
    if (duplicates.length > 0) {
      console.log('⚠️ DOUBLONS DÉTECTÉS:', duplicates);
      console.log('Items en double:');
      duplicates.forEach(prodId => {
        const items = cartItems.filter(item => item.product_id === prodId);
        console.log(`\nProduit ${prodId}:`);
        items.forEach(item => {
          console.log(`  - Item ID: ${item.id}, Quantité: ${item.quantity}`);
        });
      });
    } else {
      console.log('✅ Pas de doublons détectés');
    }
    
  } catch (error) {
    console.error('❌ Erreur:', error);
  } finally {
    await db.destroy();
  }
}

checkCartData();
