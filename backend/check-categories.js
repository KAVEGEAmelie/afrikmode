const knex = require('knex');
const knexConfig = require('./knexfile');

const db = knex(knexConfig.development);

async function checkCategories() {
  try {
    console.log('🔍 Vérification des catégories...\n');

    const categories = await db('categories')
      .select('id', 'name', 'slug', 'image_url', 'is_active')
      .whereNull('deleted_at')
      .orderBy('name');

    console.log(`📊 Total des catégories: ${categories.length}\n`);

    categories.forEach((cat, index) => {
      console.log(`${index + 1}. ${cat.name} (${cat.slug})`);
      console.log(`   - ID: ${cat.id}`);
      console.log(`   - Image: ${cat.image_url || 'Aucune'}`);
      console.log(`   - Active: ${cat.is_active ? 'Oui' : 'Non'}`);
      console.log('');
    });

    // Rechercher spécifiquement "anaka"
    const anakaCategory = categories.find(cat =>
      cat.name.toLowerCase().includes('anaka') ||
      cat.slug.toLowerCase().includes('anaka')
    );

    if (anakaCategory) {
      console.log('✅ Catégorie "anaka" trouvée:');
      console.log(JSON.stringify(anakaCategory, null, 2));
    } else {
      console.log('❌ Aucune catégorie "anaka" trouvée');
    }

    // Rechercher "chaussures"
    const chaussuresCategory = categories.find(cat =>
      cat.name.toLowerCase().includes('chaussure') ||
      cat.slug.toLowerCase().includes('chaussure')
    );

    if (chaussuresCategory) {
      console.log('\n✅ Catégorie "chaussures" trouvée:');
      console.log(JSON.stringify(chaussuresCategory, null, 2));
    }

  } catch (error) {
    console.error('❌ Erreur:', error.message);
  } finally {
    await db.destroy();
  }
}

checkCategories();
