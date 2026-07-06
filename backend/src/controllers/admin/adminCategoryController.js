const db = require('../../config/database');
const { successResponse } = require('../../utils/responseHandler');
const AppError = require('../../utils/AppError');

/**
 * @desc    Get all categories (with tree structure)
 * @route   GET /api/admin/categories
 * @access  Private/Admin
 */
exports.getCategories = async (req, res, next) => {
  try {
    const categories = await db('categories')
      .select('*')
      .whereNull('deleted_at')
      .orderBy('sort_order', 'asc')
      .orderBy('name', 'asc');
    
    // Log pour debug
    console.log('📋 Récupération catégories - Nombre:', categories.length);

    // Build tree structure
    const categoryMap = {};
    const tree = [];

    categories.forEach(cat => {
      categoryMap[cat.id] = { ...cat, subcategories: [] };
    });

    categories.forEach(cat => {
      if (cat.parent_id) {
        if (categoryMap[cat.parent_id]) {
          categoryMap[cat.parent_id].subcategories.push(categoryMap[cat.id]);
        }
      } else {
        tree.push(categoryMap[cat.id]);
      }
    });

    successResponse(res, { categories: tree }, 'Categories retrieved successfully');
  } catch (error) {
    console.error('❌ Erreur getCategories:', error);
    next(error);
  }
};

/**
 * @desc    Get category by ID
 * @route   GET /api/admin/categories/:id
 * @access  Private/Admin
 */
exports.getCategoryById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const category = await db('categories').where('id', id).first();
    if (!category) throw new AppError('Category not found', 404);

    const [{ products_count }] = await db('product_categories')
      .where('category_id', id)
      .count('* as products_count');

    successResponse(res, {
      category: { ...category, products_count: parseInt(products_count) || 0 }
    }, 'Category retrieved successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create category
 * @route   POST /api/admin/categories
 * @access  Private/Admin
 */
exports.createCategory = async (req, res, next) => {
  try {
    // Gérer à la fois camelCase et snake_case
    const name = req.body.name;
    const slug = req.body.slug;
    const description = req.body.description;
    const parentId = req.body.parentId || req.body.parent_id;
    const icon = req.body.icon;
    const imageUrl = req.body.imageUrl || req.body.image_url;
    const isActive = req.body.isActive !== undefined ? req.body.isActive : (req.body.is_active !== undefined ? req.body.is_active : true);

    // Validation
    if (!name || name.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Le nom de la catégorie est requis'
      });
    }

    // Générer un slug unique si non fourni
    let finalSlug = slug && typeof slug === 'string' ? slug.trim() : '';
    if (!finalSlug) {
      // Générer depuis le nom
      finalSlug = name.toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '') // Supprime les accents
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
    }

    // S'assurer que le slug n'est pas vide après nettoyage
    if (!finalSlug || finalSlug.trim() === '') {
      finalSlug = `categorie-${Date.now()}`;
    }

    finalSlug = String(finalSlug).trim();

    // Vérifier l'unicité du slug
    let slugCounter = 1;
    let uniqueSlug = finalSlug;
    while (await db('categories').where('slug', uniqueSlug).whereNull('deleted_at').first()) {
      uniqueSlug = `${finalSlug}-${slugCounter}`;
      slugCounter++;
    }

    // Triple vérification que le slug n'est pas vide
    if (!uniqueSlug || typeof uniqueSlug !== 'string' || uniqueSlug.trim() === '') {
      uniqueSlug = `categorie-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    }
    
    uniqueSlug = String(uniqueSlug).trim(); // Forcer en string

    // Calculer le niveau et le chemin si parent_id est fourni
    let level = 0;
    let path = '';
    
    if (parentId) {
      const parent = await db('categories')
        .where('id', parentId)
        .whereNull('deleted_at')
        .first();
      
      if (!parent) {
        return res.status(400).json({
          success: false,
          message: 'Catégorie parent non trouvée'
        });
      }

      level = (parent.level || 0) + 1;
      path = parent.path ? `${parent.path}.${parentId}` : parentId;
    }

    // Vérification finale du slug - FORCER en string
    const finalUniqueSlug = String(uniqueSlug || `categorie-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`).trim();
    
    if (!finalUniqueSlug || finalUniqueSlug.length === 0) {
      throw new Error('Impossible de générer un slug valide');
    }
    
    // Créer la catégorie
    const insertData = {
      name: String(name).trim(),
      slug: finalUniqueSlug, // Slug final garanti non vide
      description: description ? String(description).trim() : null,
      parent_id: parentId || null,
      level: level,
      path: path || null,
      icon: icon ? String(icon).trim() : null,
      image_url: imageUrl ? String(imageUrl).trim() : null,
      is_active: Boolean(isActive),
      sort_order: 0
    };

    // Log pour debug
    console.log('📝 Création catégorie - Données:', {
      name: insertData.name,
      slug: insertData.slug,
      slugType: typeof insertData.slug,
      slugLength: insertData.slug ? insertData.slug.length : 0,
      parent_id: insertData.parent_id,
      is_active: insertData.is_active
    });

    // Vérification avant insertion
    if (!insertData.slug || insertData.slug.trim() === '') {
      console.error('❌ ERREUR: Slug vide avant insertion!', { insertData, uniqueSlug, finalSlug });
      return res.status(500).json({
        success: false,
        message: 'Erreur lors de la génération du slug'
      });
    }

    const result = await db('categories').insert(insertData).returning('id');
    const categoryId = Array.isArray(result) && result.length > 0 ? (result[0].id || result[0]) : result;

    const category = await db('categories').where('id', categoryId).first();
    
    successResponse(res, { category }, 'Category created successfully', 201);
  } catch (error) {
    console.error('Erreur lors de la création de la catégorie:', error);
    next(error);
  }
};

/**
 * @desc    Update category
 * @route   PUT /api/admin/categories/:id
 * @access  Private/Admin
 */
exports.updateCategory = async (req, res, next) => {
  try {
    const { id } = req.params;

    const category = await db('categories').where('id', id).first();
    if (!category) throw new AppError('Category not found', 404);

    await db('categories')
      .where('id', id)
      .update({ ...req.body, updated_at: db.fn.now() });

    const updated = await db('categories').where('id', id).first();
    successResponse(res, { category: updated }, 'Category updated successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete category
 * @route   DELETE /api/admin/categories/:id
 * @access  Private/Admin
 */
exports.deleteCategory = async (req, res, next) => {
  try {
    const { id } = req.params;

    const category = await db('categories').where('id', id).first();
    if (!category) throw new AppError('Category not found', 404);

    // Check if category has products
    const [{ products_count }] = await db('product_categories')
      .where('category_id', id)
      .count('* as products_count');

    if (products_count > 0) {
      throw new AppError('Cannot delete category with products', 400);
    }

    // Check if category has subcategories
    const [{ subcategories_count }] = await db('categories')
      .where('parent_id', id)
      .count('* as subcategories_count');

    if (subcategories_count > 0) {
      throw new AppError('Cannot delete category with subcategories', 400);
    }

    await db('categories').where('id', id).delete();
    successResponse(res, null, 'Category deleted successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Toggle category status
 * @route   PATCH /api/admin/categories/:id/toggle-status
 * @access  Private/Admin
 */
exports.toggleCategoryStatus = async (req, res, next) => {
  try {
    const { id } = req.params;

    const category = await db('categories').where('id', id).first();
    if (!category) throw new AppError('Category not found', 404);

    const newStatus = !category.is_active;
    await db('categories')
      .where('id', id)
      .update({ is_active: newStatus, updated_at: db.fn.now() });

    const updated = await db('categories').where('id', id).first();
    successResponse(res, { category: updated }, 'Category status updated successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Reorder categories
 * @route   POST /api/admin/categories/reorder
 * @access  Private/Admin
 */
exports.reorderCategories = async (req, res, next) => {
  try {
    const { categories } = req.body; // Array of { id, sort_order }

    await db.transaction(async (trx) => {
      for (const cat of categories) {
        await trx('categories')
          .where('id', cat.id)
          .update({ sort_order: cat.sort_order || 0 });
      }
    });

    successResponse(res, null, 'Categories reordered successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get categories statistics
 * @route   GET /api/admin/categories/stats
 * @access  Private/Admin
 */
exports.getCategoriesStats = async (req, res, next) => {
  try {
    const [{ total_categories }] = await db('categories').count('* as total_categories');
    const [{ active_categories }] = await db('categories').where('is_active', true).count('* as active_categories');
    const [{ root_categories }] = await db('categories').whereNull('parent_id').count('* as root_categories');

    // Categories with most products
    const topCategories = await db('categories as c')
      .leftJoin('product_categories as pc', 'c.id', 'pc.category_id')
      .select('c.id', 'c.name')
      .count('pc.product_id as products_count')
      .groupBy('c.id')
      .orderBy('products_count', 'desc')
      .limit(5);

    successResponse(res, {
      total_categories: parseInt(total_categories) || 0,
      active_categories: parseInt(active_categories) || 0,
      root_categories: parseInt(root_categories) || 0,
      top_categories: topCategories
    }, 'Categories statistics retrieved successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get root categories
 * @route   GET /api/admin/categories/root
 * @access  Private/Admin
 */
exports.getRootCategories = async (req, res, next) => {
  try {
    const categories = await db('categories')
      .whereNull('parent_id')
      .orderBy('sort_order', 'asc')
      .orderBy('name', 'asc')
      .select('*');

    successResponse(res, { categories }, 'Root categories retrieved successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get subcategories
 * @route   GET /api/admin/categories/:id/subcategories
 * @access  Private/Admin
 */
exports.getSubcategories = async (req, res, next) => {
  try {
    const { id } = req.params;

    const parent = await db('categories').where('id', id).first();
    if (!parent) throw new AppError('Parent category not found', 404);

    const subcategories = await db('categories')
      .where('parent_id', id)
      .orderBy('sort_order', 'asc')
      .orderBy('name', 'asc')
      .select('*');

    successResponse(res, { subcategories }, 'Subcategories retrieved successfully');
  } catch (error) {
    next(error);
  }
};
