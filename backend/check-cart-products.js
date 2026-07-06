// Script pour vérifier les produits dans le panier et leur statut
const { Client } = require('pg');
require('dotenv').config({ path: './config.env' });

async function checkCartProducts() {
  const client = new Client({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD
  });

  try {
    await client.connect();
    console.log('✅ Connecté à la base de données\n');

    // Trouver l'utilisateur
    const userEmail = 'kavegeamelie@gmail.com';
    const userResult = await client.query(
      `SELECT id, first_name, last_name, email FROM users WHERE email = $1`,
      [userEmail]
    );

    if (userResult.rows.length === 0) {
      console.log('❌ Utilisateur non trouvé');
      return;
    }

    const user = userResult.rows[0];
    console.log(`👤 Utilisateur: ${user.first_name} ${user.last_name} (${user.id})\n`);

    // Récupérer les items du panier avec détails des produits
    const cartQuery = `
      SELECT 
        ci.id as cart_item_id,
        ci.quantity,
        ci.created_at,
        p.id as product_id,
        p.name as product_name,
        p.price as product_price,
        p.stock_quantity,
        p.status,
        p.images,
        (ci.quantity * p.price) as subtotal
      FROM cart_items ci
      JOIN products p ON ci.product_id = p.id
      WHERE ci.user_id = $1
      ORDER BY ci.created_at DESC
    `;

    const cartResult = await client.query(cartQuery, [user.id]);

    console.log(`🛒 Articles dans le panier: ${cartResult.rows.length}\n`);

    if (cartResult.rows.length === 0) {
      console.log('⚠️ Le panier est vide');
      return;
    }

    let totalQuantity = 0;
    let totalAmount = 0;

    cartResult.rows.forEach((item, index) => {
      console.log(`\n📦 Article ${index + 1}:`);
      console.log(`   ID: ${item.product_id}`);
      console.log(`   Nom: ${item.product_name}`);
      console.log(`   Prix unitaire: ${parseFloat(item.product_price).toLocaleString()} FCFA`);
      console.log(`   Quantité: ${item.quantity}`);
      console.log(`   Sous-total: ${parseFloat(item.subtotal).toLocaleString()} FCFA`);
      console.log(`   Stock: ${item.stock_quantity}`);
      console.log(`   Statut: ${item.status}`);
      
      // Vérifier les images
      let images = [];
      if (item.images) {
        try {
          images = typeof item.images === 'string' ? JSON.parse(item.images) : item.images;
          console.log(`   Images: ${Array.isArray(images) ? images.length : 0} image(s)`);
          if (Array.isArray(images) && images.length > 0) {
            console.log(`   Première image: ${images[0]}`);
          }
        } catch (e) {
          console.log(`   Images: Erreur parsing JSON`);
        }
      } else {
        console.log(`   Images: Aucune`);
      }

      totalQuantity += item.quantity;
      totalAmount += parseFloat(item.subtotal);
    });

    console.log(`\n${'='.repeat(50)}`);
    console.log(`📊 RÉSUMÉ:`);
    console.log(`   Nombre d'articles: ${cartResult.rows.length}`);
    console.log(`   Quantité totale: ${totalQuantity}`);
    console.log(`   Montant total: ${totalAmount.toLocaleString()} FCFA`);
    console.log(`${'='.repeat(50)}`);

    // Vérifier s'il y a des produits avec statut != 'active'
    const inactiveProducts = cartResult.rows.filter(item => item.status !== 'active');
    if (inactiveProducts.length > 0) {
      console.log(`\n⚠️ ATTENTION: ${inactiveProducts.length} produit(s) avec statut != 'active':`);
      inactiveProducts.forEach(item => {
        console.log(`   - ${item.product_name}: ${item.status}`);
      });
    }

  } catch (error) {
    console.error('❌ Erreur:', error.message);
  } finally {
    await client.end();
  }
}

checkCartProducts();
