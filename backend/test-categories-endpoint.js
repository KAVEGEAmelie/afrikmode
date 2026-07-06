/**
 * Script pour tester l'endpoint categories directement
 * Usage: node test-categories-endpoint.js
 */

const db = require('./src/config/database');
const { cache, CACHE_KEYS } = require('./src/config/redis');

// Simuler la fonction getAllCategories
async function testGetAllCategories() {
  try {
    const req = {
      query: {
        tree: 'true',
        active: 'true'
      }
    };

    console.log('📋 Test getAllCategories - Query params:', req.query);

    // Vérifier le cache
    const cacheKey = `${CACHE_KEYS.CATEGORIES}:${JSON.stringify(req.query)}`;
    const cachedCategories = await cache.get(cacheKey);
    
    console.log('📋 Cache check:', {
      cacheKey,
      hasCache: !!cachedCategories,
      cacheType: Array.isArray(cachedCategories) ? 'array' : typeof cachedCategories,
      cacheLength: Array.isArray(cachedCategories) ? cachedCategories.length : 'N/A'
    });
    
    if (cachedCategories && Array.isArray(cachedCategories) && cachedCategories.length > 0) {
      console.log('✅ Cache hit, nombre de catégories:', cachedCategories.length);
      return cachedCategories;
    }

    // Construire la requête de base
    let query = db('categories')
      .select([
        'id',
        'name', 
        'slug',
        'description',
        'image_url',
        'icon',
        'parent_id',
        'level',
        'path',
        'sort_order',
        'is_active',
        'featured',
        'show_in_menu',
        'products_count',
        'views_count',
        'meta_title',
        'meta_description',
        'translations',
        'created_at'
      ])
      .whereNull('deleted_at');

    // Log pour debug - compter toutes les catégories AVANT les filtres
    const totalCount = await db('categories').whereNull('deleted_at').count('* as total').first();
    const activeCount = await db('categories').whereNull('deleted_at').where('is_active', true).count('* as total').first();
    console.log('📋 Total catégories (non supprimées):', totalCount?.total || 0);
    console.log('📋 Catégories actives:', activeCount?.total || 0);

    // Appliquer les filtres
    if (req.query.active === 'true') {
      query = query.whereRaw('is_active = ?', [true]);
      console.log('📋 Filtre is_active=true appliqué (whereRaw)');
    }

    // Ordonner par niveau et ordre de tri
    query = query.orderBy('level', 'asc')
                 .orderBy('sort_order', 'asc')
                 .orderBy('name', 'asc');

    // Log la requête SQL pour debug
    const sqlQuery = query.toSQL();
    console.log('📋 SQL Query:', sqlQuery.sql);
    console.log('📋 SQL Bindings:', sqlQuery.bindings);

    const categories = await query;
    console.log('📋 Catégories récupérées:', categories.length);
    
    // Debug supplémentaire : vérifier directement avec une requête simple
    if (categories.length === 0) {
      console.warn('⚠️ Aucune catégorie trouvée avec la requête filtrée!');
      const testQuery = await db('categories')
        .whereNull('deleted_at')
        .where('is_active', true)
        .select('id', 'name', 'is_active')
        .limit(5);
      console.log('📋 Test direct (5 premières):', testQuery.length, testQuery);
    }

    // Formater les résultats
    let formattedCategories = categories.map(category => ({
      id: category.id,
      name: category.name,
      slug: category.slug,
      description: category.description,
      imageUrl: category.image_url,
      icon: category.icon,
      parentId: category.parent_id,
      parent_id: category.parent_id,
      level: category.level,
      path: category.path,
      sortOrder: category.sort_order,
      sort_order: category.sort_order,
      isActive: category.is_active,
      featured: category.featured,
      showInMenu: category.show_in_menu,
      productsCount: category.products_count || 0,
      viewsCount: category.views_count || 0,
      seo: {
        metaTitle: category.meta_title,
        metaDescription: category.meta_description
      },
      translations: category.translations,
      createdAt: category.created_at
    }));

    // Construire l'arbre hiérarchique si demandé
    if (req.query.tree === 'true') {
      const buildCategoryTree = (categories, parentId = null) => {
        const tree = [];
        const children = categories.filter(cat => cat.parent_id === parentId);
        for (const category of children) {
          const categoryNode = {
            ...category,
            children: buildCategoryTree(categories, category.id)
          };
          tree.push(categoryNode);
        }
        return tree.sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));
      };
      
      formattedCategories = buildCategoryTree(formattedCategories);
      console.log('📋 Catégories après buildTree:', formattedCategories.length);
    }

    console.log('📋 Catégories formatées:', formattedCategories.length);
    if (formattedCategories.length === 0) {
      console.warn('⚠️ Aucune catégorie trouvée! Vérifiez les filtres et la base de données.');
    } else {
      console.log('✅ Première catégorie:', formattedCategories[0]?.name);
    }

    return formattedCategories;
  } catch (error) {
    console.error('❌ Erreur:', error);
    throw error;
  }
}

// Exécuter le test
testGetAllCategories()
  .then(categories => {
    console.log('\n✅ Test terminé. Nombre de catégories:', categories.length);
    process.exit(0);
  })
  .catch(error => {
    console.error('\n❌ Erreur lors du test:', error);
    process.exit(1);
  });


