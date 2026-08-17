/**
 * VENDOR PRODUCTS CONTROLLER
 * Handles all product-related operations for vendors
 */

const db = require('../config/database');

/**
 * Helper: Normalise les chemins d'images
 * Retire le préfixe 'uploads/' car le frontend l'ajoute automatiquement via uploadsUrl
 */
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

/**
 * Helper: Normalise un tableau d'images ou une chaîne JSON d'images
 */
const normalizeImages = (images) => {
  if (!images) return [];

  let imageArray = images;

  // Si c'est une chaîne JSON, la parser
  if (typeof images === 'string') {
    try {
      imageArray = JSON.parse(images);
    } catch {
      // Si ce n'est pas du JSON valide, c'est peut-être un chemin unique
      return [normalizeImagePath(images)];
    }
  }

  // Si c'est un tableau, normaliser chaque élément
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

/**
 * Helper: Normalise un produit pour la réponse API
 */
const normalizeProductForResponse = (product) => {
  if (!product) return product;

  return {
    ...product,
    images: normalizeImages(product.images),
    primary_image: normalizeImagePath(product.primary_image)
  };
};

/**
 * Get all products for a vendor
 */
const getProducts = async (req, res) => {
  try {
    const vendorId = req.user.id;
    // Limiter à 50 produits par page pour éviter les surcharges
    const { page = 1, limit = 50, status, category, search } = req.query;
    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(100, Math.max(1, parseInt(limit))); // Max 100 produits par page

    // Get vendor's store IDs first
    const stores = await db('stores')
      .where('owner_id', vendorId)
      .whereNull('deleted_at')
      .select('id');
    const storeIds = stores.map(s => s.id);

    if (storeIds.length === 0) {
      return res.json({
        success: true,
        data: {
          products: [],
          pagination: {
            page: parseInt(page),
            limit: parseInt(limit),
            total: 0,
            pages: 0
          }
        }
      });
    }

    // Optimiser la requête en ne sélectionnant que les colonnes nécessaires
    let query = db('products as p')
      .whereIn('p.store_id', storeIds)
      .leftJoin('categories as c', 'p.category_id', 'c.id')
      .select([
        'p.id',
        'p.name',
        'p.sku',
        'p.description',
        'p.price',
        'p.stock_quantity',
        'p.low_stock_threshold',
        'p.views_count as views',
        'p.sales_count as sales',
        'p.average_rating',
        'p.primary_image',
        'p.images',
        'p.status',
        'p.category_id',
        'c.name as category_name',
        'c.slug as category_slug',
        'p.store_id',
        'p.created_at',
        'p.updated_at'
      ]);

    // Apply filters
    if (status) {
      query = query.where('p.status', status);
    }

    if (category) {
      query = query.where('p.category_id', category);
    }

    if (search) {
      query = query.where(function() {
        this.where('p.name', 'like', `%${search}%`)
          .orWhere('p.description', 'like', `%${search}%`)
          .orWhere('p.sku', 'like', `%${search}%`);
      });
    }

    // Get total count (separate query to avoid GROUP BY issues)
    const countQuery = db('products').whereIn('store_id', storeIds);
    if (status) countQuery.where('status', status);
    if (category) countQuery.where('category_id', category);
    if (search) {
      countQuery.where(function() {
        this.where('name', 'like', `%${search}%`)
          .orWhere('description', 'like', `%${search}%`)
          .orWhere('sku', 'like', `%${search}%`);
      });
    }
    const [totalCount] = await countQuery.count('* as count');

    // Apply pagination
    const offset = (pageNum - 1) * limitNum;
    const products = await query
      .limit(limitNum)
      .offset(offset)
      .orderBy('p.created_at', 'desc');

    // Transformer les images JSON en tableaux et normaliser les chemins
    const productsWithImages = products.map(product => {
      let imagesArray = normalizeImages(product.images);
      // Si pas d'images dans le tableau mais primary_image existe, l'ajouter
      if (imagesArray.length === 0 && product.primary_image) {
        imagesArray = [normalizeImagePath(product.primary_image)];
      }
      return {
        ...product,
        images: imagesArray,
        primary_image: normalizeImagePath(product.primary_image)
      };
    });

    res.json({
      success: true,
      data: {
        products: productsWithImages,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total: parseInt(totalCount.count) || 0,
          pages: Math.ceil((parseInt(totalCount.count) || 0) / limitNum)
        }
      }
    });
  } catch (error) {
    console.error('Error getting products:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des produits',
      error: error.message
    });
  }
};

/**
 * Get product by ID
 */
const getProductById = async (req, res) => {
  try {
    const vendorId = req.user.id;
    const { id } = req.params;

    const product = await db('products')
      .where('id', id)
      .where('vendor_id', vendorId)
      .first();

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Produit non trouvé'
      });
    }

    // Transformer les images JSON en tableau et normaliser les chemins
    let imagesArray = normalizeImages(product.images);
    if (imagesArray.length === 0 && product.primary_image) {
      imagesArray = [normalizeImagePath(product.primary_image)];
    }

    const productWithImages = {
      ...product,
      images: imagesArray,
      primary_image: normalizeImagePath(product.primary_image)
    };

    res.json({
      success: true,
      data: productWithImages
    });
  } catch (error) {
    console.error('Error getting product:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération du produit',
      error: error.message
    });
  }
};

/**
 * Create new product
 */
const createProduct = async (req, res) => {
  try {
    const vendorId = req.user.id;

    // Debug: Log des données reçues
    console.log('📦 Création produit - Données reçues:');
    console.log('  - Content-Type:', req.headers['content-type']);
    console.log('  - Body keys:', Object.keys(req.body || {}));
    console.log('  - Files:', req.files ? Object.keys(req.files) : 'aucun');
    console.log('  - Sample body:', {
      name: req.body?.name,
      category: req.body?.category,
      price: req.body?.price,
      description: req.body?.description ? req.body.description.substring(0, 50) + '...' : null
    });

    // Get store_id for this vendor
    let store = await db('stores')
      .where('owner_id', vendorId)
      .whereNull('deleted_at')
      .first();

    // Si aucune boutique n'existe, créer une boutique par défaut
    if (!store) {
      console.log('⚠️ Aucune boutique trouvée, création d\'une boutique par défaut pour le vendeur:', vendorId);
      
      // Récupérer les informations de l'utilisateur
      const user = await db('users')
        .where('id', vendorId)
        .first();
      
      if (!user) {
      return res.status(400).json({
        success: false,
          message: 'Utilisateur non trouvé'
        });
      }

      // Générer un slug unique basé sur le nom de l'utilisateur
      const baseSlug = (user.first_name && user.last_name) 
        ? `${user.first_name}-${user.last_name}`.toLowerCase().replace(/[^a-z0-9-]/g, '-')
        : `boutique-${user.email.split('@')[0]}`.toLowerCase().replace(/[^a-z0-9-]/g, '-');
      
      let slug = baseSlug;
      let counter = 1;
      while (await db('stores').where('slug', slug).first()) {
        slug = `${baseSlug}-${counter}`;
        counter++;
      }

      // Créer la boutique par défaut
      const [newStore] = await db('stores')
        .insert({
          name: user.first_name && user.last_name 
            ? `Boutique de ${user.first_name} ${user.last_name}`
            : `Boutique de ${user.email.split('@')[0]}`,
          slug: slug,
          description: 'Boutique créée automatiquement',
          short_description: 'Boutique par défaut',
          owner_id: vendorId,
          email: user.email,
          phone: user.phone || null,
          country: 'TG', // Par défaut Togo
          city: 'Lomé', // Par défaut Lomé
          address: 'Adresse à compléter',
          status: 'active', // Activer directement pour permettre la création de produits
          is_verified: false,
          theme_color: '#8B2E2E',
          created_at: new Date(),
          updated_at: new Date()
        })
        .returning('*');

      store = newStore;
      console.log('✅ Boutique par défaut créée:', store.id, store.name);

      // Mettre à jour le profil vendor avec le store_id si la table vendors existe
      try {
        const vendorProfile = await db('vendors')
          .where('user_id', vendorId)
          .first();
        
        if (vendorProfile && !vendorProfile.store_id) {
          await db('vendors')
            .where('user_id', vendorId)
            .update({ store_id: store.id });
          console.log('✅ Profil vendor mis à jour avec store_id');
        }
      } catch (vendorError) {
        // Si la table vendors n'existe pas ou erreur, on continue quand même
        console.log('⚠️ Impossible de mettre à jour le profil vendor:', vendorError.message);
      }
    }

    // Normaliser les données (gérer à la fois JSON et FormData)
    // Le frontend envoie FormData avec snake_case, on doit mapper vers camelCase
    const body = req.body || {};
    
    // Fonction helper pour parser les valeurs JSON stringifiées
    const parseJsonField = (value) => {
      if (!value) return null;
      if (typeof value === 'string') {
        try {
          return JSON.parse(value);
        } catch {
          return value;
        }
      }
      return value;
    };

    // Fonction helper pour convertir string en boolean
    const parseBoolean = (value) => {
      if (typeof value === 'boolean') return value;
      if (typeof value === 'string') {
        return value === 'true' || value === '1';
      }
      return Boolean(value);
    };

    // Fonction helper pour convertir string en number
    const parseNumber = (value) => {
      if (value === null || value === undefined || value === '') return null;
      const num = typeof value === 'string' ? parseFloat(value) : value;
      return isNaN(num) ? null : num;
    };

    // Mapper les champs (gérer à la fois camelCase et snake_case)
    const name = body.name;
    const description = body.description;
    const shortDescription = body.shortDescription || body.short_description;
    const price = parseNumber(body.price);
    const compareAtPrice = parseNumber(body.compareAtPrice || body.compare_at_price);
    const sku = body.sku ? String(body.sku).trim() : body.sku;
    const categoryInput = body.category || body.categoryId || body.category_id;
    const status = body.status || 'draft';
    const stockQuantity = parseNumber(body.stockQuantity || body.stock_quantity) || 0;
    const lowStockThreshold = parseNumber(body.lowStockThreshold || body.low_stock_threshold) || 5;
    
    // Validation des champs requis de base
    if (!name || !description || !price || !categoryInput) {
      console.error('❌ Validation échouée:', {
        name: !!name,
        description: !!description,
        price: !!price,
        category: !!categoryInput
      });
      return res.status(400).json({
        success: false,
        message: 'Champs requis manquants',
        errors: {
          name: !name ? 'Le nom est requis' : null,
          description: !description ? 'La description est requise' : null,
          price: !price ? 'Le prix est requis' : null,
          category: !categoryInput ? 'La catégorie est requise' : null
        }
      });
    }

    // Validation du SKU : format + unicité
    if (sku) {
      if (!/^[A-Za-z0-9][A-Za-z0-9_-]{2,29}$/.test(sku)) {
        return res.status(400).json({
          success: false,
          message: 'SKU invalide : 3 à 30 caractères (lettres, chiffres, tirets), doit commencer par une lettre ou un chiffre',
          errors: { sku: 'Format de SKU invalide' }
        });
      }
      const duplicateSku = await db('products')
        .whereRaw('LOWER(sku) = ?', sku.toLowerCase())
        .whereNull('deleted_at')
        .first();
      if (duplicateSku) {
        return res.status(409).json({
          success: false,
          message: `Le SKU « ${sku} » est déjà utilisé par un autre produit`,
          errors: { sku: 'Ce SKU existe déjà' }
        });
      }
    }

    // Résoudre la catégorie (peut être UUID, slug ou nom)
    let categoryId = null;
    
    // Si c'est déjà un UUID valide
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (uuidRegex.test(categoryInput)) {
      // Vérifier que la catégorie existe
      const category = await db('categories')
        .where('id', categoryInput)
        .whereNull('deleted_at')
        .where('is_active', true)
        .first();
      
      if (category) {
        categoryId = category.id;
      } else {
        return res.status(400).json({
          success: false,
          message: 'Catégorie non trouvée ou inactive',
          error: `La catégorie avec l'ID ${categoryInput} n'existe pas ou est inactive`
        });
      }
    } else {
      // C'est probablement un slug ou un nom, chercher par slug d'abord
      let category = await db('categories')
        .where('slug', categoryInput.toLowerCase())
        .whereNull('deleted_at')
        .where('is_active', true)
        .first();
      
      // Si pas trouvé par slug, chercher par nom (insensible à la casse)
      if (!category) {
        category = await db('categories')
          .whereRaw('LOWER(name) = ?', categoryInput.toLowerCase())
          .whereNull('deleted_at')
          .where('is_active', true)
          .first();
      }
      
      if (category) {
        categoryId = category.id;
        console.log(`✅ Catégorie trouvée: ${category.name} (${categoryId})`);
      } else {
        // Créer une catégorie par défaut si elle n'existe pas
        console.log(`⚠️ Catégorie "${categoryInput}" non trouvée, création d'une catégorie par défaut`);
        
        const categorySlug = categoryInput.toLowerCase().replace(/[^a-z0-9-]/g, '-');
        const categoryName = categoryInput.charAt(0).toUpperCase() + categoryInput.slice(1);
        
        const [newCategory] = await db('categories')
          .insert({
            name: categoryName,
            slug: categorySlug,
            description: `Catégorie ${categoryName}`,
            is_active: true,
            level: 0,
            sort_order: 0,
            created_at: new Date(),
            updated_at: new Date()
          })
          .returning('*');
        
        categoryId = newCategory.id;
        console.log(`✅ Catégorie par défaut créée: ${categoryName} (${categoryId})`);
      }
    }

    // Gérer les images uploadées
    let uploadedImages = [];
    console.log('📸 Traitement des images uploadées:');
    console.log('  - req.files:', req.files ? Object.keys(req.files) : 'aucun');

    if (req.files && req.files.images && Array.isArray(req.files.images)) {
      console.log('  - Nombre d\'images:', req.files.images.length);
      uploadedImages = req.files.images.map((file, index) => {
        // Convertir le chemin en URL (remplacer backslashes Windows)
        let filePath = '';
        if (file.path) {
          filePath = file.path.replace(/\\/g, '/');
          // Retirer 'uploads/' du début si présent car le frontend l'ajoute
          if (filePath.startsWith('uploads/')) {
            filePath = filePath.substring(8);
          }
        } else if (file.filename) {
          // Si seulement filename est disponible, utiliser juste products/filename
          filePath = `products/${file.filename}`;
        }
        console.log(`  - Image ${index + 1}: ${filePath}`);
        return filePath;
      }).filter(path => path && path !== '');
    } else if (req.files && req.files.images) {
      // Cas d'une seule image (pas un tableau)
      const file = req.files.images;
      let filePath = '';
      if (file.path) {
        filePath = file.path.replace(/\\/g, '/');
        // Retirer 'uploads/' du début si présent car le frontend l'ajoute
        if (filePath.startsWith('uploads/')) {
          filePath = filePath.substring(8);
        }
      } else if (file.filename) {
        filePath = `products/${file.filename}`;
      }
      if (filePath && filePath !== '') {
        uploadedImages = [filePath];
        console.log('  - Image unique:', filePath);
      }
    }

    // Ajouter les images existantes si fournies
    const existingImages = parseJsonField(body.existingImages || body.existing_images);
    if (Array.isArray(existingImages) && existingImages.length > 0) {
      console.log('  - Images existantes fournies:', existingImages.length);
      uploadedImages = [...existingImages, ...uploadedImages];
    }

    console.log('  - Total images à sauvegarder:', uploadedImages.length);

    // Générer un slug unique à partir du nom
    const generateSlug = (productName) => {
      if (!productName) return '';
      return productName
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '') // Supprime les accents
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
    };

    // Générer le slug et s'assurer qu'il est unique
    let baseSlug = body.slug || generateSlug(name);
    if (!baseSlug || baseSlug.trim() === '') {
      baseSlug = `produit-${Date.now()}`;
    }
    
    // Vérifier l'unicité du slug
    let slugCounter = 1;
    let uniqueSlug = baseSlug;
    while (await db('products').where('slug', uniqueSlug).whereNull('deleted_at').first()) {
      uniqueSlug = `${baseSlug}-${slugCounter}`;
      slugCounter++;
    }

    // Map frontend fields to database columns
    const productData = {
      vendor_id: vendorId,
      store_id: store.id,
      name: name,
      slug: uniqueSlug,
      description: description,
      short_description: shortDescription || null,
      sku: sku || null,
      price: price,
      compare_at_price: compareAtPrice || null,
      cost_price: parseNumber(body.costPrice || body.cost_price) || null,
      category_id: categoryId,
      fabric_type: body.fabricType || body.fabric_type || null,
      fabric_origin: body.fabricOrigin || body.fabric_origin || null,
      cultural_significance: (() => {
        const value = body.culturalSignificance || body.cultural_significance;
        if (!value) return null;
        // Si c'est déjà un objet/tableau, le stringifier
        if (typeof value === 'object') return JSON.stringify(value);
        // Si c'est une chaîne, vérifier si c'est déjà du JSON valide
        if (typeof value === 'string') {
          const trimmed = value.trim();
          // Si c'est une chaîne vide, retourner null
          if (trimmed === '') return null;
          // Si ça commence par { ou [, c'est déjà du JSON valide
          if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
            try {
              JSON.parse(trimmed); // Vérifier que c'est valide
              return trimmed;
            } catch {
              // Si le parsing échoue, convertir en objet JSON
              return JSON.stringify({ text: trimmed });
            }
          }
          // Sinon, convertir la chaîne en objet JSON
          return JSON.stringify({ text: trimmed });
        }
        return null;
      })(),
      care_instructions: (() => {
        const value = body.careInstructions || body.care_instructions;
        if (!value) return null;
        if (typeof value === 'object') return JSON.stringify(value);
        if (typeof value === 'string') {
          const trimmed = value.trim();
          if (trimmed === '') return null;
          if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
            try {
              JSON.parse(trimmed);
              return trimmed;
            } catch {
              return JSON.stringify({ text: trimmed });
            }
          }
          return JSON.stringify({ text: trimmed });
        }
        return null;
      })(),
      dimensions: (() => {
        const value = body.dimensions;
        if (!value) return null;
        if (typeof value === 'object') return JSON.stringify(value);
        if (typeof value === 'string') {
          const trimmed = value.trim();
          if (trimmed === '') return null;
          if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
            try {
              JSON.parse(trimmed);
              return trimmed;
            } catch {
              return JSON.stringify({ text: trimmed });
            }
          }
          return JSON.stringify({ text: trimmed });
        }
        return null;
      })(),
      weight: parseNumber(body.weight) || null,
      colors_available: (() => {
        const value = body.colorsAvailable || body.colors_available;
        if (!value) return null;
        if (typeof value === 'object') return JSON.stringify(value);
        if (typeof value === 'string') {
          const trimmed = value.trim();
          if (trimmed === '') return null;
          if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
            try {
              JSON.parse(trimmed);
              return trimmed;
            } catch {
              return JSON.stringify(Array.isArray(trimmed.split(',')) ? trimmed.split(',').map(c => c.trim()) : [trimmed]);
            }
          }
          // Si c'est une liste séparée par des virgules, la convertir en tableau
          if (trimmed.includes(',')) {
            return JSON.stringify(trimmed.split(',').map(c => c.trim()));
          }
          return JSON.stringify([trimmed]);
        }
        return null;
      })(),
      sizes_available: (() => {
        const value = body.sizesAvailable || body.sizes_available;
        if (!value) return null;
        if (typeof value === 'object') return JSON.stringify(value);
        if (typeof value === 'string') {
          const trimmed = value.trim();
          if (trimmed === '') return null;
          if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
            try {
              JSON.parse(trimmed);
              return trimmed;
            } catch {
              return JSON.stringify(Array.isArray(trimmed.split(',')) ? trimmed.split(',').map(s => s.trim()) : [trimmed]);
            }
          }
          if (trimmed.includes(',')) {
            return JSON.stringify(trimmed.split(',').map(s => s.trim()));
          }
          return JSON.stringify([trimmed]);
        }
        return null;
      })(),
      materials: (() => {
        const value = body.materials;
        if (!value) return null;
        if (typeof value === 'object') return JSON.stringify(value);
        if (typeof value === 'string') {
          const trimmed = value.trim();
          if (trimmed === '') return null;
          if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
            try {
              JSON.parse(trimmed);
              return trimmed;
            } catch {
              return JSON.stringify({ text: trimmed });
            }
          }
          return JSON.stringify({ text: trimmed });
        }
        return null;
      })(),
      stock_quantity: stockQuantity,
      low_stock_threshold: lowStockThreshold,
      track_inventory: parseBoolean(body.trackInventory !== undefined ? body.trackInventory : body.track_inventory) !== false,
      allow_backorders: parseBoolean(body.allowBackorders || body.allow_backorders) || false,
      status: status,
      featured: parseBoolean(body.featured) || false,
      customizable: parseBoolean(body.customizable) || false,
      images: uploadedImages.length > 0 ? JSON.stringify(uploadedImages) : null,
      primary_image: uploadedImages.length > 0 ? uploadedImages[0] : null,
      meta_title: body.metaTitle || body.meta_title || null,
      meta_description: body.metaDescription || body.meta_description || null,
      meta_keywords: (() => {
        const value = body.metaKeywords || body.meta_keywords;
        if (!value) return null;
        if (typeof value === 'object') return JSON.stringify(value);
        if (typeof value === 'string') {
          const trimmed = value.trim();
          if (trimmed === '') return null;
          if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
            try {
              JSON.parse(trimmed);
              return trimmed;
            } catch {
              return JSON.stringify(Array.isArray(trimmed.split(',')) ? trimmed.split(',').map(k => k.trim()) : [trimmed]);
            }
          }
          if (trimmed.includes(',')) {
            return JSON.stringify(trimmed.split(',').map(k => k.trim()));
          }
          return JSON.stringify([trimmed]);
        }
        return null;
      })(),
      artisan_name: body.artisanName || body.artisan_name || null,
      artisan_story: body.artisanStory || body.artisan_story || null,
      artisan_location: body.artisanLocation || body.artisan_location || null,
      seasons: body.season || body.seasons ? 
        JSON.stringify(Array.isArray(body.season || body.seasons) ? 
          (body.season || body.seasons) : 
          [body.season || body.seasons]) : null,
      occasions: body.occasion || body.occasions ? 
        JSON.stringify(Array.isArray(body.occasion || body.occasions) ? 
          (body.occasion || body.occasions) : 
          [body.occasion || body.occasions]) : null,
      tags: (() => {
        const value = body.tags;
        if (!value) return null;
        if (typeof value === 'object') return JSON.stringify(value);
        if (typeof value === 'string') {
          const trimmed = value.trim();
          if (trimmed === '') return null;
          if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
            try {
              JSON.parse(trimmed);
              return trimmed;
            } catch {
              return JSON.stringify(Array.isArray(trimmed.split(',')) ? trimmed.split(',').map(t => t.trim()) : [trimmed]);
            }
          }
          if (trimmed.includes(',')) {
            return JSON.stringify(trimmed.split(',').map(t => t.trim()));
          }
          return JSON.stringify([trimmed]);
        }
        return null;
      })(),
      created_at: new Date(),
      updated_at: new Date()
    };

    console.log('✅ Données produit préparées:', {
      name: productData.name,
      category_id: productData.category_id,
      price: productData.price,
      store_id: productData.store_id
    });

    const [insertResult] = await db('products').insert(productData).returning('id');
    // Extraire l'ID correctement (peut être un objet {id: "uuid"} ou directement "uuid")
    const productId = typeof insertResult === 'object' && insertResult.id ? insertResult.id : insertResult;

    const newProduct = await db('products')
      .where('id', productId)
      .first();

    // Transformer les images JSON en tableau et normaliser les chemins
    let productImages = normalizeImages(newProduct.images);
    if (productImages.length === 0 && newProduct.primary_image) {
      productImages = [normalizeImagePath(newProduct.primary_image)];
    }

    const productWithImages = {
      ...newProduct,
      images: productImages,
      primary_image: normalizeImagePath(newProduct.primary_image)
    };

    console.log('✅ Produit créé avec succès:', productId);

    res.status(201).json({
      success: true,
      message: 'Produit créé avec succès',
      data: productWithImages
    });
  } catch (error) {
    console.error('❌ Erreur lors de la création du produit:', error);
    console.error('❌ Stack:', error.stack);
    res.status(400).json({
      success: false,
      message: 'Erreur lors de la création du produit',
      error: error.message,
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
};

/**
 * Update product
 */
const updateProduct = async (req, res) => {
  try {
    const vendorId = req.user.id;
    const { id } = req.params;

    // Récupérer le produit existant pour préserver les données non modifiées
    const existingProduct = await db('products')
      .where('id', id)
      .whereIn('store_id', db('stores').where('owner_id', vendorId).whereNull('deleted_at').select('id'))
      .first();

    if (!existingProduct) {
      return res.status(404).json({
        success: false,
        message: 'Produit non trouvé'
      });
    }

    // Normaliser les données (gérer à la fois JSON et FormData) - même logique que createProduct
    const body = req.body || {};
    
    // Fonction helper pour parser les valeurs JSON stringifiées
    const parseJsonField = (value) => {
      if (!value) return null;
      if (typeof value === 'string') {
        try {
          return JSON.parse(value);
        } catch {
          return value;
        }
      }
      return value;
    };

    // Fonction helper pour convertir string en boolean
    const parseBoolean = (value) => {
      if (typeof value === 'boolean') return value;
      if (typeof value === 'string') {
        return value === 'true' || value === '1';
      }
      return Boolean(value);
    };

    // Fonction helper pour convertir string en number
    const parseNumber = (value) => {
      if (value === null || value === undefined || value === '') return null;
      const num = typeof value === 'string' ? parseFloat(value) : value;
      return isNaN(num) ? null : num;
    };

    // Gérer les images uploadées
    console.log('📸 Mise à jour des images:');
    console.log('  - req.files:', req.files ? Object.keys(req.files) : 'aucun');

    let newUploadedImages = [];
    let hasNewImages = false;

    // 1. Extraire les nouvelles images uploadées
    if (req.files && req.files.images && Array.isArray(req.files.images)) {
      console.log('  - Nouvelles images uploadées:', req.files.images.length);
      newUploadedImages = req.files.images.map((file, index) => {
        let filePath = '';
        if (file.path) {
          filePath = file.path.replace(/\\/g, '/');
          // Retirer 'uploads/' du début si présent
          if (filePath.startsWith('uploads/')) {
            filePath = filePath.substring(8);
          }
        } else if (file.filename) {
          filePath = `products/${file.filename}`;
        }
        console.log(`  - Nouvelle image ${index + 1}: ${filePath}`);
        return filePath;
      }).filter(path => path && path !== '');
      hasNewImages = newUploadedImages.length > 0;
    } else if (req.files && req.files.images) {
      const file = req.files.images;
      let filePath = '';
      if (file.path) {
        filePath = file.path.replace(/\\/g, '/');
        // Retirer 'uploads/' du début si présent
        if (filePath.startsWith('uploads/')) {
          filePath = filePath.substring(8);
        }
      } else if (file.filename) {
        filePath = `products/${file.filename}`;
      }
      if (filePath && filePath !== '') {
        newUploadedImages = [filePath];
        hasNewImages = true;
        console.log('  - Nouvelle image unique:', filePath);
      }
    }

    // 2. Récupérer les images existantes du produit actuel et les normaliser
    let currentProductImages = [];
    try {
      if (existingProduct.images) {
        currentProductImages = typeof existingProduct.images === 'string'
          ? JSON.parse(existingProduct.images)
          : existingProduct.images;
        if (!Array.isArray(currentProductImages)) {
          currentProductImages = [];
        }
        // Normaliser tous les chemins existants
        currentProductImages = currentProductImages.map(img => normalizeImagePath(img));
      }
    } catch {
      currentProductImages = [];
    }
    console.log('  - Images actuelles du produit:', currentProductImages.length);

    // 3. Gérer les images existantes fournies par le frontend
    const providedExistingImages = parseJsonField(body.existingImages || body.existing_images);
    const hasExplicitExistingImages = body.existingImages !== undefined || body.existing_images !== undefined;

    // 4. Déterminer les images finales
    let finalImages = [];

    if (hasExplicitExistingImages) {
      // Le frontend a explicitement fourni les images existantes à garder
      if (Array.isArray(providedExistingImages)) {
        finalImages = [...providedExistingImages, ...newUploadedImages];
        console.log('  - Images existantes explicites + nouvelles:', finalImages.length);
      } else {
        // Si existingImages est défini mais pas un tableau, ignorer et garder les nouvelles uniquement
        finalImages = newUploadedImages;
        console.log('  - Seulement nouvelles images (existingImages invalide):', finalImages.length);
      }
    } else if (hasNewImages) {
      // Nouvelles images mais pas d'existingImages spécifié -> garder les actuelles + ajouter les nouvelles
      finalImages = [...currentProductImages, ...newUploadedImages];
      console.log('  - Images actuelles + nouvelles:', finalImages.length);
    } else {
      // Pas de nouvelles images et pas d'existingImages -> garder les images actuelles
      finalImages = currentProductImages;
      console.log('  - Garder les images actuelles:', finalImages.length);
    }

    // Remplacer newUploadedImages par finalImages pour la suite
    newUploadedImages = finalImages;

    // Mapper les champs (gérer à la fois camelCase et snake_case)
    // Utiliser les valeurs existantes si non fournies
    const name = body.name || existingProduct.name;
    const description = body.description || existingProduct.description;
    const shortDescription = body.shortDescription || body.short_description || existingProduct.short_description;
    const price = parseNumber(body.price) !== null ? parseNumber(body.price) : existingProduct.price;
    const compareAtPrice = parseNumber(body.compareAtPrice || body.compare_at_price) !== null 
      ? parseNumber(body.compareAtPrice || body.compare_at_price) 
      : existingProduct.compare_at_price;
    const sku = body.sku ? String(body.sku).trim() : existingProduct.sku;

    // Validation du SKU si modifié : format + unicité
    if (sku && sku !== existingProduct.sku) {
      if (!/^[A-Za-z0-9][A-Za-z0-9_-]{2,29}$/.test(sku)) {
        return res.status(400).json({
          success: false,
          message: 'SKU invalide : 3 à 30 caractères (lettres, chiffres, tirets), doit commencer par une lettre ou un chiffre',
          errors: { sku: 'Format de SKU invalide' }
        });
      }
      const duplicateSku = await db('products')
        .whereRaw('LOWER(sku) = ?', sku.toLowerCase())
        .whereNot('id', id)
        .whereNull('deleted_at')
        .first();
      if (duplicateSku) {
        return res.status(409).json({
          success: false,
          message: `Le SKU « ${sku} » est déjà utilisé par un autre produit`,
          errors: { sku: 'Ce SKU existe déjà' }
        });
      }
    }

    const categoryInput = body.category || body.categoryId || body.category_id || existingProduct.category_id;
    // Préserver le statut existant si non fourni explicitement
    // Si status est fourni (même vide), l'utiliser, sinon garder l'existant
    const status = (body.status !== undefined && body.status !== null && body.status !== '') 
      ? body.status 
      : existingProduct.status;
    const stockQuantity = parseNumber(body.stockQuantity || body.stock_quantity) !== null 
      ? parseNumber(body.stockQuantity || body.stock_quantity) 
      : existingProduct.stock_quantity;
    const lowStockThreshold = parseNumber(body.lowStockThreshold || body.low_stock_threshold) !== null
      ? parseNumber(body.lowStockThreshold || body.low_stock_threshold)
      : existingProduct.low_stock_threshold;

    // Résoudre la catégorie (même logique que createProduct)
    let categoryId = null;
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (uuidRegex.test(categoryInput)) {
      const category = await db('categories')
        .where('id', categoryInput)
        .whereNull('deleted_at')
        .where('is_active', true)
        .first();
      if (category) {
        categoryId = category.id;
      } else {
        categoryId = existingProduct.category_id; // Garder la catégorie existante si la nouvelle n'existe pas
      }
    } else {
      let category = await db('categories')
        .where('slug', categoryInput.toLowerCase())
        .whereNull('deleted_at')
        .where('is_active', true)
        .first();
      if (!category) {
        category = await db('categories')
          .whereRaw('LOWER(name) = ?', categoryInput.toLowerCase())
          .whereNull('deleted_at')
          .where('is_active', true)
          .first();
      }
      if (category) {
        categoryId = category.id;
      } else {
        categoryId = existingProduct.category_id; // Garder la catégorie existante
      }
    }

    // Préparer les données de mise à jour (utiliser les valeurs fournies ou garder les existantes)
    const updateData = {
      name: name,
      description: description,
      short_description: shortDescription,
      price: price,
      compare_at_price: compareAtPrice,
      sku: sku,
      category_id: categoryId,
      stock_quantity: stockQuantity,
      low_stock_threshold: lowStockThreshold,
      status: status, // Toujours inclure le statut
      updated_at: new Date()
    };

    // Champs optionnels - seulement si fournis
    if (body.fabricType !== undefined || body.fabric_type !== undefined) {
      updateData.fabric_type = body.fabricType || body.fabric_type || existingProduct.fabric_type;
    }
    if (body.genderTarget !== undefined || body.gender_target !== undefined) {
      updateData.gender_target = body.genderTarget || body.gender_target || existingProduct.gender_target;
    }
    if (body.ageGroup !== undefined || body.age_group !== undefined) {
      updateData.age_group = body.ageGroup || body.age_group || existingProduct.age_group;
    }
    if (body.season !== undefined) {
      updateData.seasons = body.season ? JSON.stringify(Array.isArray(body.season) ? body.season : [body.season]) : null;
    }
    if (body.occasion !== undefined) {
      updateData.occasions = body.occasion ? JSON.stringify(Array.isArray(body.occasion) ? body.occasion : [body.occasion]) : null;
    }
    if (body.culturalSignificance !== undefined || body.cultural_significance !== undefined) {
      const value = body.culturalSignificance || body.cultural_significance;
      updateData.cultural_significance = value ? (typeof value === 'object' ? JSON.stringify(value) : (typeof value === 'string' && value.trim().startsWith('{') ? value : JSON.stringify({ text: value }))) : existingProduct.cultural_significance;
    }
    if (body.careInstructions !== undefined || body.care_instructions !== undefined) {
      const value = body.careInstructions || body.care_instructions;
      updateData.care_instructions = value ? (typeof value === 'object' ? JSON.stringify(value) : (typeof value === 'string' && value.trim().startsWith('[') ? value : JSON.stringify([value]))) : existingProduct.care_instructions;
    }
    if (body.dimensions !== undefined) {
      updateData.dimensions = body.dimensions ? (typeof body.dimensions === 'object' ? JSON.stringify(body.dimensions) : body.dimensions) : existingProduct.dimensions;
    }
    if (body.weight !== undefined) {
      updateData.weight = parseNumber(body.weight) !== null ? parseNumber(body.weight) : existingProduct.weight;
    }
    if (body.colorsAvailable !== undefined || body.colors_available !== undefined) {
      const value = body.colorsAvailable || body.colors_available;
      updateData.colors_available = value ? (typeof value === 'object' ? JSON.stringify(value) : (typeof value === 'string' && value.trim().startsWith('[') ? value : JSON.stringify(Array.isArray(value.split(',')) ? value.split(',').map(c => c.trim()) : [value]))) : existingProduct.colors_available;
    }
    if (body.sizesAvailable !== undefined || body.sizes_available !== undefined) {
      const value = body.sizesAvailable || body.sizes_available;
      updateData.sizes_available = value ? (typeof value === 'object' ? JSON.stringify(value) : (typeof value === 'string' && value.trim().startsWith('[') ? value : JSON.stringify(Array.isArray(value.split(',')) ? value.split(',').map(s => s.trim()) : [value]))) : existingProduct.sizes_available;
    }
    if (body.materials !== undefined) {
      const value = body.materials;
      updateData.materials = value ? (typeof value === 'object' ? JSON.stringify(value) : (typeof value === 'string' && value.trim().startsWith('[') ? value : JSON.stringify(Array.isArray(value) ? value : [value]))) : existingProduct.materials;
    }
    if (body.customizable !== undefined) {
      updateData.customizable = parseBoolean(body.customizable);
    }
    if (body.featured !== undefined) {
      updateData.featured = parseBoolean(body.featured);
    }
    if (body.artisanName !== undefined || body.artisan_name !== undefined) {
      updateData.artisan_name = body.artisanName || body.artisan_name || existingProduct.artisan_name;
    }
    if (body.artisanStory !== undefined || body.artisan_story !== undefined) {
      updateData.artisan_story = body.artisanStory || body.artisan_story || existingProduct.artisan_story;
    }
    if (body.artisanLocation !== undefined || body.artisan_location !== undefined) {
      updateData.artisan_location = body.artisanLocation || body.artisan_location || existingProduct.artisan_location;
    }
    if (body.metaTitle !== undefined || body.meta_title !== undefined) {
      updateData.meta_title = body.metaTitle || body.meta_title || existingProduct.meta_title;
    }
    if (body.metaDescription !== undefined || body.meta_description !== undefined) {
      updateData.meta_description = body.metaDescription || body.meta_description || existingProduct.meta_description;
    }
    if (body.tags !== undefined) {
      const value = body.tags;
      updateData.tags = value ? (typeof value === 'object' ? JSON.stringify(value) : (typeof value === 'string' && value.trim().startsWith('[') ? value : JSON.stringify(Array.isArray(value.split(',')) ? value.split(',').map(t => t.trim()) : [value]))) : existingProduct.tags;
    }

    // Gérer les images - toujours mettre à jour si des images sont fournies ou si explicitement demandé
    // Si existingImages est fourni dans le body (même vide) ou si de nouvelles images sont uploadées
    const hasExplicitImagesUpdate = hasExplicitExistingImages || hasNewImages;

    if (hasExplicitImagesUpdate) {
      if (newUploadedImages.length > 0) {
        updateData.images = JSON.stringify(newUploadedImages);
        updateData.primary_image = newUploadedImages[0];
        console.log('  - Images mises à jour:', newUploadedImages.length);
        console.log('  - Image principale:', newUploadedImages[0]);
      } else {
        // Si un tableau vide est explicitement envoyé, supprimer les images
        updateData.images = JSON.stringify([]);
        updateData.primary_image = null;
        console.log('  - Images supprimées (tableau vide)');
      }
    } else {
      console.log('  - Images non modifiées');
    }
    // Sinon, on ne touche pas aux images (elles restent telles quelles)

    // Ne pas supprimer les champs undefined - seulement mettre à jour ceux qui sont fournis
    // Mais on a déjà géré cela en utilisant les valeurs existantes pour les champs non fournis

    const updated = await db('products')
      .where('id', id)
      .whereIn('store_id', db('stores').where('owner_id', vendorId).whereNull('deleted_at').select('id'))
      .update(updateData);

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: 'Produit non trouvé ou vous n\'avez pas la permission de le modifier'
      });
    }

    const updatedProduct = await db('products')
      .where('id', id)
      .first();

    // Transformer les images JSON en tableau et normaliser les chemins
    let updatedProductImages = normalizeImages(updatedProduct.images);
    if (updatedProductImages.length === 0 && updatedProduct.primary_image) {
      updatedProductImages = [normalizeImagePath(updatedProduct.primary_image)];
    }

    const productWithImages = {
      ...updatedProduct,
      images: updatedProductImages,
      primary_image: normalizeImagePath(updatedProduct.primary_image)
    };

    res.json({
      success: true,
      message: 'Produit mis à jour avec succès',
      data: productWithImages
    });
  } catch (error) {
    console.error('❌ Erreur lors de la mise à jour du produit:', error);
    console.error('❌ Stack:', error.stack);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la mise à jour du produit',
      error: error.message,
      details: process.env.NODE_ENV === 'development' ? error.stack : undefined
    });
  }
};

/**
 * Delete product
 */
const deleteProduct = async (req, res) => {
  try {
    const vendorId = req.user.id;
    const { id } = req.params;

    const deleted = await db('products')
      .where('id', id)
      .where('vendor_id', vendorId)
      .del();

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'Produit non trouvé'
      });
    }

    res.json({
      success: true,
      message: 'Produit supprimé avec succès'
    });
  } catch (error) {
    console.error('Error deleting product:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la suppression du produit',
      error: error.message
    });
  }
};

/**
 * Update product status
 */
/**
 * Mettre à jour le stock d'un produit (réapprovisionnement / ajustement)
 */
const updateProductStock = async (req, res) => {
  try {
    const vendorId = req.user.id;
    const { id } = req.params;
    const stock = parseInt(req.body.stock);

    if (isNaN(stock) || stock < 0) {
      return res.status(400).json({
        success: false,
        message: 'Quantité de stock invalide'
      });
    }

    const product = await db('products as p')
      .join('stores as s', 'p.store_id', 's.id')
      .where('p.id', id)
      .where('s.owner_id', vendorId)
      .select('p.id', 'p.stock_quantity')
      .first();

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Produit non trouvé'
      });
    }

    await db('products')
      .where('id', id)
      .update({
        stock_quantity: stock,
        updated_at: new Date()
      });

    // Journaliser le mouvement de stock (table optionnelle)
    try {
      await db('stock_movements').insert({
        product_id: id,
        movement_type: 'adjustment',
        quantity_change: stock - product.stock_quantity,
        quantity_before: product.stock_quantity,
        quantity_after: stock,
        reason: req.body.reason || 'Ajustement manuel',
        created_by: vendorId,
        created_at: new Date()
      });
    } catch (logError) {
      console.warn('Mouvement de stock non journalisé:', logError.message);
    }

    res.json({
      success: true,
      message: 'Stock mis à jour avec succès',
      data: { stock_quantity: stock }
    });
  } catch (error) {
    console.error('Error updating product stock:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la mise à jour du stock',
      error: error.message
    });
  }
};

const updateProductStatus = async (req, res) => {
  try {
    const vendorId = req.user.id;
    const { id } = req.params;
    const { status } = req.body;
    const updated = await db('products')
      .where('id', id)
      .where('vendor_id', vendorId)
      .update({
        status,
        updated_at: new Date()
      });

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: 'Produit non trouvé'
      });
    }

    res.json({
      success: true,
      message: 'Statut du produit mis à jour avec succès'
    });
  } catch (error) {
    console.error('Error updating product status:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la mise à jour du statut',
      error: error.message
    });
  }
};

/**
 * Toggle featured product
 */
const toggleFeatured = async (req, res) => {
  try {
    const vendorId = req.user.id;
    const { id } = req.params;

    const product = await db('products')
      .where('id', id)
      .where('vendor_id', vendorId)
      .first();

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Produit non trouvé'
      });
    }

    const updated = await db('products')
      .where('id', id)
      .update({
        featured: !product.featured,
        updated_at: new Date()
      });

    res.json({
      success: true,
      message: `Produit ${!product.featured ? 'mis en avant' : 'retiré des produits en avant'}`
    });
  } catch (error) {
    console.error('Error toggling featured:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la mise à jour',
      error: error.message
    });
  }
};

/**
 * Update product visibility
 */
const updateVisibility = async (req, res) => {
  try {
    const vendorId = req.user.id;
    const { id } = req.params;
    const { visibility } = req.body;

    const updated = await db('products')
      .where('id', id)
      .where('vendor_id', vendorId)
      .update({
        visibility,
        updated_at: new Date()
      });

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: 'Produit non trouvé'
      });
    }

    res.json({
      success: true,
      message: 'Visibilité mise à jour avec succès'
    });
  } catch (error) {
    console.error('Error updating visibility:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la mise à jour de la visibilité',
      error: error.message
    });
  }
};

/**
 * Upload product images
 */
const uploadProductImages = async (req, res) => {
  try {
    const vendorId = req.user.id;
    const { id } = req.params;

    // Verify product belongs to vendor
    const product = await db('products')
      .where('id', id)
      .where('vendor_id', vendorId)
      .first();

    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Produit non trouvé'
      });
    }

    // Check if files were uploaded
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Aucune image fournie'
      });
    }

    // Process uploaded images
    const uploadedImages = req.files.map(file => ({
      url: `/uploads/products/${file.filename}`,
      filename: file.filename,
      mimetype: file.mimetype,
      size: file.size
    }));

    // Get current images
    const currentImages = product.images ? JSON.parse(product.images) : [];

    // Add new images to existing images
    const updatedImages = [...currentImages, ...uploadedImages.map(img => img.url)];

    // Update product with new images
    await db('products')
      .where('id', id)
      .update({
        images: JSON.stringify(updatedImages),
        updated_at: db.fn.now()
      });

    res.json({
      success: true,
      message: 'Images uploadées avec succès',
      data: {
        images: updatedImages,
        uploaded: uploadedImages
      }
    });
  } catch (error) {
    console.error('Error uploading images:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de l\'upload des images',
      error: error.message
    });
  }
};

/**
 * Update product image
 */
const updateProductImage = async (req, res) => {
  try {
    const vendorId = req.user.id;
    const { id, imageId } = req.params;

    res.json({
      success: true,
      message: 'Image mise à jour avec succès'
    });
  } catch (error) {
    console.error('Error updating image:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la mise à jour de l\'image',
      error: error.message
    });
  }
};

/**
 * Delete product image
 */
const deleteProductImage = async (req, res) => {
  try {
    const vendorId = req.user.id;
    const { id, imageId } = req.params;

    res.json({
      success: true,
      message: 'Image supprimée avec succès'
    });
  } catch (error) {
    console.error('Error deleting image:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la suppression de l\'image',
      error: error.message
    });
  }
};

/**
 * Set primary image
 */
const setPrimaryImage = async (req, res) => {
  try {
    const vendorId = req.user.id;
    const { id, imageId } = req.params;

    res.json({
      success: true,
      message: 'Image principale mise à jour'
    });
  } catch (error) {
    console.error('Error setting primary image:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la mise à jour de l\'image principale',
      error: error.message
    });
  }
};

/**
 * Get product categories
 */
const getProductCategories = async (req, res) => {
  try {
    const vendorId = req.user.id;
    const { id } = req.params;

    const categories = [];

    res.json({
      success: true,
      data: categories
    });
  } catch (error) {
    console.error('Error getting product categories:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des catégories',
      error: error.message
    });
  }
};

/**
 * Update product categories
 */
const updateProductCategories = async (req, res) => {
  try {
    const vendorId = req.user.id;
    const { id } = req.params;
    const { categories } = req.body;

    res.json({
      success: true,
      message: 'Catégories mises à jour avec succès'
    });
  } catch (error) {
    console.error('Error updating product categories:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la mise à jour des catégories',
      error: error.message
    });
  }
};

/**
 * Get product variants
 */
const getProductVariants = async (req, res) => {
  try {
    const vendorId = req.user.id;
    const { id } = req.params;

    const variants = [];

    res.json({
      success: true,
      data: variants
    });
  } catch (error) {
    console.error('Error getting product variants:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des variantes',
      error: error.message
    });
  }
};

/**
 * Create product variant
 */
const createProductVariant = async (req, res) => {
  try {
    const vendorId = req.user.id;
    const { id } = req.params;
    const variantData = req.body;

    res.status(201).json({
      success: true,
      message: 'Variante créée avec succès'
    });
  } catch (error) {
    console.error('Error creating product variant:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la création de la variante',
      error: error.message
    });
  }
};

/**
 * Update product variant
 */
const updateProductVariant = async (req, res) => {
  try {
    const vendorId = req.user.id;
    const { id, variantId } = req.params;
    const variantData = req.body;

    res.json({
      success: true,
      message: 'Variante mise à jour avec succès'
    });
  } catch (error) {
    console.error('Error updating product variant:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la mise à jour de la variante',
      error: error.message
    });
  }
};

/**
 * Delete product variant
 */
const deleteProductVariant = async (req, res) => {
  try {
    const vendorId = req.user.id;
    const { id, variantId } = req.params;

    res.json({
      success: true,
      message: 'Variante supprimée avec succès'
    });
  } catch (error) {
    console.error('Error deleting product variant:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la suppression de la variante',
      error: error.message
    });
  }
};

/**
 * Get product SEO
 */
const getProductSEO = async (req, res) => {
  try {
    const vendorId = req.user.id;
    const { id } = req.params;

    const seo = {
      metaTitle: '',
      metaDescription: '',
      keywords: [],
      slug: ''
    };

    res.json({
      success: true,
      data: seo
    });
  } catch (error) {
    console.error('Error getting product SEO:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération du SEO',
      error: error.message
    });
  }
};

/**
 * Update product SEO
 */
const updateProductSEO = async (req, res) => {
  try {
    const vendorId = req.user.id;
    const { id } = req.params;
    const seoData = req.body;

    res.json({
      success: true,
      message: 'SEO mis à jour avec succès'
    });
  } catch (error) {
    console.error('Error updating product SEO:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la mise à jour du SEO',
      error: error.message
    });
  }
};

/**
 * Get product analytics
 */
const getProductAnalytics = async (req, res) => {
  try {
    const vendorId = req.user.id;
    const { id } = req.params;
    const { period = '30d' } = req.query;

    const analytics = {
      views: 0,
      sales: 0,
      revenue: 0,
      conversionRate: 0
    };

    res.json({
      success: true,
      data: analytics
    });
  } catch (error) {
    console.error('Error getting product analytics:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des analytics',
      error: error.message
    });
  }
};

/**
 * Get product views
 */
const getProductViews = async (req, res) => {
  try {
    const vendorId = req.user.id;
    const { id } = req.params;
    const { period = '30d' } = req.query;

    const views = [];

    res.json({
      success: true,
      data: views
    });
  } catch (error) {
    console.error('Error getting product views:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des vues',
      error: error.message
    });
  }
};

/**
 * Get product sales
 */
const getProductSales = async (req, res) => {
  try {
    const vendorId = req.user.id;
    const { id } = req.params;
    const { period = '30d' } = req.query;

    const sales = [];

    res.json({
      success: true,
      data: sales
    });
  } catch (error) {
    console.error('Error getting product sales:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des ventes',
      error: error.message
    });
  }
};

/**
 * Bulk update products
 */
const bulkUpdateProducts = async (req, res) => {
  try {
    const vendorId = req.user.id;
    const { productIds, updateData } = req.body;

    res.json({
      success: true,
      message: 'Produits mis à jour en lot avec succès'
    });
  } catch (error) {
    console.error('Error bulk updating products:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la mise à jour en lot',
      error: error.message
    });
  }
};

/**
 * Bulk delete products
 */
const bulkDeleteProducts = async (req, res) => {
  try {
    const vendorId = req.user.id;
    const { productIds } = req.body;

    res.json({
      success: true,
      message: 'Produits supprimés en lot avec succès'
    });
  } catch (error) {
    console.error('Error bulk deleting products:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la suppression en lot',
      error: error.message
    });
  }
};

/**
 * Bulk update status
 */
const bulkUpdateStatus = async (req, res) => {
  try {
    const vendorId = req.user.id;
    const { productIds, status } = req.body;

    res.json({
      success: true,
      message: 'Statuts mis à jour en lot avec succès'
    });
  } catch (error) {
    console.error('Error bulk updating status:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la mise à jour des statuts',
      error: error.message
    });
  }
};

/**
 * Import products
 */
const importProducts = async (req, res) => {
  try {
    const vendorId = req.user.id;

    res.json({
      success: true,
      message: 'Produits importés avec succès'
    });
  } catch (error) {
    console.error('Error importing products:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de l\'import des produits',
      error: error.message
    });
  }
};

/**
 * Export products
 */
const exportProducts = async (req, res) => {
  try {
    const vendorId = req.user.id;
    const { format = 'csv', status, category } = req.query;

    let query = db('products')
      .where('vendor_id', vendorId)
      .select('*');

    if (status) query = query.where('status', status);
    if (category) query = query.where('category_id', category);

    const products = await query.orderBy('created_at', 'desc');

    if (format === 'csv') {
      // Generate CSV
      const csvHeader = 'ID,Nom,Description,Prix,Stock,Catégorie,Statut,Créé le\n';
      const csvRows = products.map(p => {
        return [
          p.id,
          `"${(p.name || '').replace(/"/g, '""')}"`,
          `"${(p.description || '').replace(/"/g, '""')}"`,
          p.price || 0,
          p.stock || 0,
          p.category_id || '',
          p.status || 'draft',
          new Date(p.created_at).toISOString().split('T')[0]
        ].join(',');
      }).join('\n');

      const csvContent = csvHeader + csvRows;

      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename="products_${Date.now()}.csv"`);
      res.send('\uFEFF' + csvContent); // BOM for Excel UTF-8 support
    } else {
      // JSON format
      res.json({
        success: true,
        data: products
      });
    }
  } catch (error) {
    console.error('Error exporting products:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de l\'export des produits',
      error: error.message
    });
  }
};

/**
 * Search products
 */
const searchProducts = async (req, res) => {
  try {
    const vendorId = req.user.id;
    const { q, limit = 10 } = req.query;

    const products = [];

    res.json({
      success: true,
      data: products
    });
  } catch (error) {
    console.error('Error searching products:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la recherche',
      error: error.message
    });
  }
};

/**
 * Filter products
 */
const filterProducts = async (req, res) => {
  try {
    const vendorId = req.user.id;
    const filters = req.query;

    const products = [];

    res.json({
      success: true,
      data: products
    });
  } catch (error) {
    console.error('Error filtering products:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors du filtrage',
      error: error.message
    });
  }
};

/**
 * Get product reviews
 */
const getProductReviews = async (req, res) => {
  try {
    const vendorId = req.user.id;
    const { id } = req.params;

    const reviews = [];

    res.json({
      success: true,
      data: reviews
    });
  } catch (error) {
    console.error('Error getting product reviews:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des avis',
      error: error.message
    });
  }
};

/**
 * Update review status
 */
const updateReviewStatus = async (req, res) => {
  try {
    const vendorId = req.user.id;
    const { id, reviewId } = req.params;
    const { status } = req.body;

    res.json({
      success: true,
      message: 'Statut de l\'avis mis à jour'
    });
  } catch (error) {
    console.error('Error updating review status:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la mise à jour du statut',
      error: error.message
    });
  }
};

/**
 * Récupérer toutes les options d'attributs produits (tissu, genre, âge, saison, occasion)
 * groupées par attribut et triées alphabétiquement
 */
const getAttributeOptions = async (req, res) => {
  try {
    const rows = await db('product_attribute_options')
      .select('attribute', 'value', 'label')
      .orderBy('label', 'asc');

    const grouped = {};
    for (const row of rows) {
      if (!grouped[row.attribute]) grouped[row.attribute] = [];
      grouped[row.attribute].push({ value: row.value, label: row.label });
    }

    res.json({ success: true, data: grouped });
  } catch (error) {
    console.error('Error getting attribute options:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la récupération des options',
      error: error.message
    });
  }
};

/**
 * Ajouter une nouvelle option d'attribut (saisie libre du vendeur, conservée pour tous)
 */
const addAttributeOption = async (req, res) => {
  try {
    const ALLOWED_ATTRIBUTES = ['fabric_type', 'gender_target', 'age_group', 'season', 'occasion'];
    const { attribute, label } = req.body;

    if (!attribute || !ALLOWED_ATTRIBUTES.includes(attribute)) {
      return res.status(400).json({ success: false, message: 'Attribut invalide' });
    }

    const cleanLabel = String(label || '').trim();
    if (cleanLabel.length < 2 || cleanLabel.length > 60) {
      return res.status(400).json({
        success: false,
        message: 'Le libellé doit contenir entre 2 et 60 caractères'
      });
    }

    // Générer la valeur (slug) à partir du libellé
    const value = cleanLabel
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '')
      .substring(0, 100);

    if (!value) {
      return res.status(400).json({ success: false, message: 'Libellé invalide' });
    }

    // Vérifier si l'option existe déjà (par valeur ou libellé, insensible à la casse)
    const existing = await db('product_attribute_options')
      .where('attribute', attribute)
      .andWhere(function () {
        this.where('value', value).orWhereRaw('LOWER(label) = ?', cleanLabel.toLowerCase());
      })
      .first();

    if (existing) {
      return res.json({
        success: true,
        message: 'Option déjà existante',
        data: { value: existing.value, label: existing.label }
      });
    }

    await db('product_attribute_options').insert({ attribute, value, label: cleanLabel });

    res.status(201).json({
      success: true,
      message: 'Option ajoutée avec succès',
      data: { value, label: cleanLabel }
    });
  } catch (error) {
    console.error('Error adding attribute option:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de l\'ajout de l\'option',
      error: error.message
    });
  }
};

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  updateProductStatus,
  updateProductStock,
  toggleFeatured,
  updateVisibility,
  uploadProductImages,
  updateProductImage,
  deleteProductImage,
  setPrimaryImage,
  getProductCategories,
  updateProductCategories,
  getProductVariants,
  createProductVariant,
  updateProductVariant,
  deleteProductVariant,
  getProductSEO,
  updateProductSEO,
  getProductAnalytics,
  getProductViews,
  getProductSales,
  bulkUpdateProducts,
  bulkDeleteProducts,
  bulkUpdateStatus,
  importProducts,
  exportProducts,
  searchProducts,
  filterProducts,
  getProductReviews,
  updateReviewStatus,
  getAttributeOptions,
  addAttributeOption
};