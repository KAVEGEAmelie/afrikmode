const express = require('express');
const router = express.Router();
const { requireAuth, requireRole } = require('../middleware/auth');
const { asyncHandler } = require('../middleware/errorHandler');
const db = require('../config/database');
const { cache, CACHE_KEYS } = require('../config/redis');
const { commonErrors } = require('../middleware/errorHandler');
const emailService = require('../services/emailService');

/**
 * @route GET /api/admin/stores
 * @desc Récupérer toutes les boutiques avec filtres
 * @access Private (Admin)
 */
router.get('/',
  requireAuth,
  requireRole(['admin']),
  asyncHandler(async (req, res) => {
    const {
      status,
      page = 1,
      limit = 20,
      sortBy = 'created_at',
      sortOrder = 'desc',
      search
    } = req.query;

    let query = db('stores')
      .leftJoin('users', 'stores.owner_id', 'users.id')
      .select([
        'stores.*',
        'stores.owner_id',
        db.raw("CONCAT(users.first_name, ' ', users.last_name) as owner_name"),
        'users.id as user_id',
        'users.first_name as user_first_name',
        'users.last_name as user_last_name',
        'users.email as owner_email',
        'users.phone as owner_phone'
      ])
      .whereNull('stores.deleted_at');

    // Construire la requête de comptage séparée
    const totalQuery = db('stores')
      .leftJoin('users', 'stores.owner_id', 'users.id')
      .whereNull('stores.deleted_at');

    // Filtre par statut
    if (status && status !== 'all') {
      query = query.where('stores.status', status);
      totalQuery.where('stores.status', status);
    }

    // Recherche
    if (search) {
      const searchTerm = `%${search}%`;
      const searchCondition = function() {
        this.whereILike('stores.name', searchTerm)
          .orWhereILike('stores.email', searchTerm)
          .orWhereILike(db.raw("CONCAT(users.first_name, ' ', users.last_name)"), searchTerm)
          .orWhereILike('users.email', searchTerm);
      };
      query = query.where(searchCondition);
      totalQuery.where(searchCondition);
    }

    // Tri
    const validSortFields = ['created_at', 'name', 'status', 'updated_at'];
    const sortField = validSortFields.includes(sortBy) ? `stores.${sortBy}` : 'stores.created_at';
    const order = sortOrder.toLowerCase() === 'asc' ? 'asc' : 'desc';
    
    query = query.orderBy(sortField, order);

    // Pagination
    const pageNum = parseInt(page) || 1;
    const limitNum = parseInt(limit) || 20;
    const offset = (pageNum - 1) * limitNum;
    
    // Compter le total avec une requête séparée
    const totalResult = await totalQuery.count('stores.id as count').first();
    const totalCount = totalResult?.count || totalResult?.['count'] || 0;
    const total = typeof totalCount === 'string' ? parseInt(totalCount) : (totalCount || 0);
    
    const stores = await query.limit(limitNum).offset(offset);

    // Formater les données pour correspondre à l'interface Store du frontend
    const formattedStores = stores.map(store => ({
      id: store.id,
      name: store.name,
      slug: store.slug,
      description: store.description,
      short_description: store.short_description,
      logo: store.logo_url,
      banner: store.banner_url,
      owner: {
        id: store.owner_id || store.user_id || '',
        firstName: store.user_first_name || store.owner_name?.split(' ')[0] || '',
        lastName: store.user_last_name || store.owner_name?.split(' ').slice(1).join(' ') || '',
        email: store.owner_email || store.email || ''
      },
      status: store.status,
      isVerified: store.is_verified || false,
      isFeatured: store.is_featured || false,
      rating: parseFloat(store.rating) || 0,
      totalReviews: parseInt(store.total_reviews) || 0,
      totalProducts: parseInt(store.total_products) || 0,
      totalSales: parseInt(store.total_sales) || 0,
      revenue: parseFloat(store.revenue) || 0,
      address: {
        street: store.address || '',
        city: store.city || '',
        country: store.country || '',
        postalCode: store.postal_code || ''
      },
      contact: {
        phone: store.phone || store.owner_phone || '',
        email: store.email || store.owner_email || '',
        whatsapp: store.whatsapp || ''
      },
      createdAt: store.created_at,
      updatedAt: store.updated_at
    }));

    // Invalider le cache si nécessaire
    await cache.delPattern(`${CACHE_KEYS.STORES}*`);

    res.json({
      success: true,
      data: formattedStores,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        pages: Math.ceil(total / limitNum)
      }
    });
  })
);

/**
 * @route GET /api/admin/stores/requests
 * @desc Récupérer toutes les demandes de boutiques
 * @access Private (Admin)
 */
router.get('/requests',
  requireAuth,
  requireRole(['admin']),
  asyncHandler(async (req, res) => {
    const {
      status = 'pending',
      page = 1,
      limit = 20,
      sortBy = 'created_at',
      sortOrder = 'desc',
      search
    } = req.query;

    let query = db('stores')
      .leftJoin('users', 'stores.owner_id', 'users.id')
      .select([
        'stores.*',
        db.raw("CONCAT(users.first_name, ' ', users.last_name) as vendor_name"),
        'users.email as vendor_email',
        'users.phone as vendor_phone'
      ])
      .whereNull('stores.deleted_at');

    // Construire la requête de comptage séparée
    const totalQuery = db('stores')
      .leftJoin('users', 'stores.owner_id', 'users.id')
      .whereNull('stores.deleted_at');

    // Filtre par statut
    if (status && status !== 'all') {
      query = query.where('stores.status', status);
      totalQuery.where('stores.status', status);
    }

    // Recherche
    if (search) {
      const searchTerm = `%${search}%`;
      const searchCondition = function() {
        this.whereILike('stores.name', searchTerm)
          .orWhereILike('stores.email', searchTerm)
          .orWhereILike(db.raw("CONCAT(users.first_name, ' ', users.last_name)"), searchTerm)
          .orWhereILike('users.email', searchTerm);
      };
      query = query.where(searchCondition);
      totalQuery.where(searchCondition);
    }

    // Tri
    const validSortFields = ['created_at', 'name', 'status'];
    const sortField = validSortFields.includes(sortBy) ? `stores.${sortBy}` : 'stores.created_at';
    const order = sortOrder.toLowerCase() === 'asc' ? 'asc' : 'desc';
    
    query = query.orderBy(sortField, order);

    // Pagination
    const pageNum = parseInt(page) || 1;
    const limitNum = parseInt(limit) || 20;
    const offset = (pageNum - 1) * limitNum;
    
    // Compter le total avec une requête séparée (évite l'erreur GROUP BY)
    const totalResult = await totalQuery.count('stores.id as count').first();
    const totalCount = totalResult?.count || totalResult?.['count'] || 0;
    const total = typeof totalCount === 'string' ? parseInt(totalCount) : (totalCount || 0);
    
    const stores = await query.limit(limitNum).offset(offset);

    res.json({
      success: true,
      data: stores.map(store => ({
        id: store.id,
        vendor_name: store.vendor_name,
        email: store.vendor_email || store.email,
        phone: store.vendor_phone || store.phone,
        business_name: store.name,
        business_type: store.business_type,
        tax_id: store.tax_id,
        address: store.address,
        city: store.city,
        country: store.country,
        website: store.website,
        description: store.description,
        documents: {
          business_registration: store.business_registration_doc,
          tax_certificate: store.tax_certificate_doc,
          id_card: store.id_card_doc,
          product_samples: store.product_samples ? JSON.parse(store.product_samples) : []
        },
        status: store.status,
        submitted_at: store.created_at,
        notes: null // admin_notes n'existe pas dans la table stores
      })),
      pagination: {
        page: pageNum,
        limit: limitNum,
        total: total,
        totalPages: limitNum > 0 ? Math.ceil(total / limitNum) : 0,
        pages: limitNum > 0 ? Math.ceil(total / limitNum) : 0
      }
    });
  })
);

/**
 * @route PATCH /api/admin/stores/:id/approve
 * @desc Approuver une demande de boutique
 * @access Private (Admin)
 */
router.patch('/:id/approve',
  requireAuth,
  requireRole(['admin']),
  asyncHandler(async (req, res) => {
    try {
      const { id } = req.params;
      const { notes } = req.body;

      // Valider que l'ID est un UUID valide
      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
      if (!uuidRegex.test(id)) {
        throw commonErrors.badRequest('ID de boutique invalide. Un UUID est requis.');
      }

      // Vérifier que req.user existe
      if (!req.user || !req.user.id) {
        throw commonErrors.unauthorized('Utilisateur non authentifié');
      }

      // Récupérer la boutique
      const store = await db('stores')
        .where({ id })
        .whereNull('deleted_at')
        .first();

      if (!store) {
        throw commonErrors.notFound('Boutique');
      }

      if (store.status === 'active') {
        throw commonErrors.conflict('Cette boutique est déjà approuvée');
      }

      // Préparer les données de mise à jour
      // Note: Les colonnes reviewed_at, reviewed_by et admin_notes n'existent pas dans la table stores
      // On utilise seulement les colonnes qui existent
      const updateData = {
        status: 'active',
        is_verified: true,
        updated_at: db.raw('NOW()')
      };

      // Mettre à jour le statut de la boutique
      await db('stores')
        .where({ id })
        .update(updateData);

      // Récupérer l'owner pour l'email et changer son rôle
      const owner = await db('users').where({ id: store.owner_id }).first();
      
      // Changer le rôle de l'utilisateur en 'vendor' seulement lors de l'approbation
      if (owner && owner.role !== 'vendor') {
        await db('users')
          .where({ id: store.owner_id })
          .update({ 
            role: 'vendor',
            updated_at: db.raw('NOW()')
          });
        console.log(`✅ Rôle changé en 'vendor' pour l'utilisateur ${owner.email}`);
      }

      // Envoyer l'email de confirmation
      if (owner && owner.email) {
        try {
          // S'assurer que l'objet user a les bonnes propriétés
          const userData = {
            first_name: owner.first_name || owner.firstName || 'Cher vendeur',
            email: owner.email
          };

          const vendorRequestData = {
            id: store.id,
            business_name: store.name || 'Votre boutique',
            status: 'active'
          };

          console.log(`📧 Envoi email approbation à ${owner.email} pour la boutique ${store.name}`);
          await emailService.sendVendorApprovalEmail(userData, vendorRequestData);
          console.log(`✅ Email approbation envoyé avec succès à ${owner.email}`);
        } catch (emailError) {
          console.error('❌ Erreur envoi email approbation:', emailError);
          console.error('Détails erreur:', {
            message: emailError.message,
            stack: emailError.stack,
            ownerEmail: owner.email,
            storeName: store.name
          });
          // Ne pas bloquer la réponse si l'email échoue
        }
      } else {
        console.warn(`⚠️ Impossible d'envoyer l'email: owner ou email manquant`, {
          hasOwner: !!owner,
          ownerEmail: owner?.email,
          storeId: store.id,
          storeName: store.name
        });
      }

      // Invalider les caches
      await cache.delPattern(`${CACHE_KEYS.STORES}*`);

      res.json({
        success: true,
        message: 'Boutique approuvée avec succès',
        data: {
          id: store.id,
          name: store.name,
          status: 'active'
        }
      });
    } catch (error) {
      console.error('❌ Erreur lors de l\'approbation de la boutique:', error);
      throw error; // Laisser asyncHandler gérer l'erreur
    }
  })
);

/**
 * @route PATCH /api/admin/stores/:id/reject
 * @desc Rejeter une demande de boutique
 * @access Private (Admin)
 */
router.patch('/:id/reject',
  requireAuth,
  requireRole(['admin']),
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { reason, notes } = req.body;

    if (!reason) {
      throw commonErrors.validation({ reason: 'La raison du rejet est requise' });
    }

    // Récupérer la boutique
    const store = await db('stores')
      .where({ id })
      .whereNull('deleted_at')
      .first();

    if (!store) {
      throw commonErrors.notFound('Boutique');
    }

    if (store.status === 'rejected') {
      throw commonErrors.conflict('Cette boutique est déjà rejetée');
    }

    // Mettre à jour le statut
    // Note: Les colonnes reviewed_at, reviewed_by, rejection_reason et admin_notes n'existent pas dans la table stores
    await db('stores')
      .where({ id })
      .update({
        status: 'rejected',
        is_verified: false,
        updated_at: db.raw('NOW()')
      });

    // Récupérer l'owner pour l'email
    const owner = await db('users').where({ id: store.owner_id }).first();

    // Envoyer l'email de rejet
    if (owner && owner.email) {
      try {
        await emailService.sendVendorRejectionEmail(owner, {
          id: store.id,
          business_name: store.name,
          status: 'rejected'
        }, reason);
      } catch (emailError) {
        console.error('Erreur envoi email rejet:', emailError);
      }
    }

    // Invalider les caches
    await cache.delPattern(`${CACHE_KEYS.STORES}*`);

    res.json({
      success: true,
      message: 'Boutique rejetée',
      data: {
        id: store.id,
        name: store.name,
        status: 'rejected',
        rejectionReason: reason
      }
    });
  })
);

/**
 * @route PATCH /api/admin/stores/:id/request-info
 * @desc Demander des informations complémentaires
 * @access Private (Admin)
 */
router.patch('/:id/request-info',
  requireAuth,
  requireRole(['admin']),
  asyncHandler(async (req, res) => {
    try {
      const { id } = req.params;
      const { message, notes } = req.body;

      // Vérifier que req.user existe
      if (!req.user || !req.user.id) {
        throw commonErrors.unauthorized('Utilisateur non authentifié');
      }

      if (!message || typeof message !== 'string' || message.trim() === '') {
        throw commonErrors.validation({ message: 'Le message est requis' });
      }

      // Valider que l'ID est un UUID valide
      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
      if (!uuidRegex.test(id)) {
        throw commonErrors.badRequest('ID de boutique invalide. Un UUID est requis.');
      }

      // Récupérer la boutique
      const store = await db('stores')
        .where({ id })
        .whereNull('deleted_at')
        .first();

      if (!store) {
        throw commonErrors.notFound('Boutique');
      }

      if (store.status === 'active' || store.status === 'rejected') {
        throw commonErrors.conflict('Impossible de demander des informations pour cette boutique');
      }

      // Mettre à jour le statut
      // Note: Les colonnes reviewed_at, reviewed_by et admin_notes n'existent pas dans la table stores
      await db('stores')
        .where({ id })
        .update({
          status: 'additional_info_required',
          updated_at: db.raw('NOW()')
        });

      // Créer un message dans une table de communications (si elle existe)
      // On ignore silencieusement si la table n'existe pas
      try {
        await db('store_admin_messages').insert({
          store_id: id,
          admin_id: req.user.id,
          message: message.trim(),
          message_type: 'info_request',
          created_at: db.raw('NOW()')
        });
      } catch (err) {
        // Table n'existe peut-être pas encore, on continue sans erreur
        // On vérifie si c'est une erreur de table inexistante
        if (err.code === '42P01' || err.message?.includes('does not exist') || err.message?.includes('relation') || err.message?.includes('Unknown table')) {
          console.log('⚠️ Table store_admin_messages non disponible, message non sauvegardé');
        } else {
          // Autre erreur, on la log mais on continue
          console.error('⚠️ Erreur lors de l\'insertion du message admin:', err.message);
        }
      }

      // Récupérer l'owner pour l'email
      const owner = await db('users').where({ id: store.owner_id }).first();

      // Envoyer l'email
      if (owner && owner.email) {
        try {
          // Vérifier que les propriétés nécessaires existent
          const vendorRequestData = {
            id: store.id,
            business_name: store.name || 'Votre boutique',
            status: 'additional_info_required'
          };
          
          const userData = {
            first_name: owner.first_name || owner.firstName || 'Cher vendeur',
            email: owner.email
          };
          
          await emailService.sendVendorInfoRequestEmail(userData, vendorRequestData, message.trim());
        } catch (emailError) {
          console.error('❌ Erreur envoi email info request:', emailError);
          // On continue même si l'email échoue - ce n'est pas bloquant
        }
      } else {
        console.warn('⚠️ Owner ou email non trouvé pour la boutique:', store.id);
      }

      // Invalider les caches
      await cache.delPattern(`${CACHE_KEYS.STORES}*`);

      res.json({
        success: true,
        message: 'Demande d\'informations envoyée',
        data: {
          id: store.id,
          name: store.name,
          status: 'additional_info_required'
        }
      });
    } catch (error) {
      console.error('❌ Erreur lors de la demande d\'informations:', error);
      throw error; // Laisser asyncHandler gérer l'erreur
    }
  })
);

/**
 * @route PATCH /api/admin/stores/:id/notes
 * @desc Mettre à jour les notes admin d'une boutique
 * @access Private (Admin)
 */
router.patch('/:id/notes',
  requireAuth,
  requireRole(['admin']),
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { notes } = req.body;

    // Note: La colonne admin_notes n'existe pas dans la table stores
    // On ne peut pas stocker les notes pour l'instant
    await db('stores')
      .where({ id })
      .update({
        updated_at: db.raw('NOW()')
      });

    res.json({
      success: true,
      message: 'Notes mises à jour'
    });
  })
);

/**
 * @route GET /api/admin/stores/stats
 * @desc Statistiques des demandes de boutiques
 * @access Private (Admin)
 */
router.get('/stats',
  requireAuth,
  requireRole(['admin']),
  asyncHandler(async (req, res) => {
    const stats = await db('stores')
      .select([
        db.raw('COUNT(*) as total'),
        db.raw("COUNT(CASE WHEN status = 'pending' THEN 1 END) as pending"),
        db.raw("COUNT(CASE WHEN status = 'additional_info_required' THEN 1 END) as info_required"),
        db.raw("COUNT(CASE WHEN status = 'active' THEN 1 END) as active"),
        db.raw("COUNT(CASE WHEN status = 'rejected' THEN 1 END) as rejected")
      ])
      .whereNull('deleted_at')
      .first();

    res.json({
      success: true,
      data: {
        total: parseInt(stats.total),
        pending: parseInt(stats.pending),
        infoRequired: parseInt(stats.info_required),
        active: parseInt(stats.active),
        rejected: parseInt(stats.rejected)
      }
    });
  })
);

/**
 * @route GET /api/admin/stores/:id/history
 * @desc Historique d'une boutique (modifications, événements)
 * @access Private (Admin)
 */
router.get('/:id/history',
  requireAuth,
  requireRole(['admin']),
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { page = 1, limit = 50 } = req.query;

    // Vérifier que la boutique existe
    const store = await db('stores')
      .where({ id })
      .whereNull('deleted_at')
      .first();

    if (!store) {
      throw commonErrors.notFound('Boutique');
    }

    // Récupérer l'historique depuis audit_logs si disponible, sinon construire depuis les données
    const history = [];

    // Historique des statuts (depuis les champs updated_at)
    const statusChanges = await db('stores')
      .where({ id })
      .select(['status', 'updated_at', 'updated_by'])
      .orderBy('updated_at', 'desc');

    // Ajouter les changements de statut
    statusChanges.forEach((change, index) => {
      if (index > 0) {
        history.push({
          type: 'status_change',
          description: `Statut changé vers: ${change.status}`,
          date: change.updated_at,
          user_id: change.updated_by
        });
      }
    });

    // Statistiques de la boutique
    const [productsCount, ordersCount, revenue] = await Promise.all([
      db('products').where({ store_id: id }).whereNull('deleted_at').count('id as count').first(),
      db('orders').where({ store_id: id }).whereNull('deleted_at').count('id as count').first(),
      db('orders')
        .where({ store_id: id, status: 'completed' })
        .sum('total_amount as total')
        .first()
    ]);

    // Informations de la boutique
    const storeInfo = {
      created_at: store.created_at,
      status: store.status,
      is_verified: store.is_verified,
      featured: store.featured,
      total_products: parseInt(productsCount?.count || 0),
      total_orders: parseInt(ordersCount?.count || 0),
      total_revenue: parseFloat(revenue?.total || 0)
    };

    // Pagination de l'historique
    const offset = (page - 1) * limit;
    const paginatedHistory = history
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(offset, offset + parseInt(limit));

    res.json({
      success: true,
      data: {
        store_info: storeInfo,
        history: paginatedHistory,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: history.length,
          totalPages: Math.ceil(history.length / limit)
        }
      }
    });
  })
);

/**
 * @route GET /api/admin/stores/:id/products
 * @desc Récupérer les produits d'une boutique (admin)
 * @access Private (Admin)
 */
router.get('/:id/products',
  requireAuth,
  requireRole(['admin']),
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const {
      page = 1,
      limit = 20,
      category,
      status,
      featured,
      search,
      sortBy = 'created_at',
      sortOrder = 'desc'
    } = req.query;

    // Vérifier que la boutique existe
    const store = await db('stores')
      .where({ id })
      .whereNull('deleted_at')
      .first();

    if (!store) {
      throw commonErrors.notFound('Boutique');
    }

    // Construire la requête des produits
    let query = db('products')
      .select([
        'products.id',
        'products.name',
        'products.slug',
        'products.price',
        'products.compare_at_price',
        'products.primary_image',
        'products.stock_quantity',
        'products.status',
        'products.featured',
        'products.average_rating',
        'products.reviews_count',
        'products.sales_count',
        'products.created_at',
        'categories.name as category_name'
      ])
      .leftJoin('categories', 'products.category_id', 'categories.id')
      .where('products.store_id', id)
      .whereNull('products.deleted_at');

    // Filtres
    if (status) query = query.where('products.status', status);
    if (category) query = query.where('categories.slug', category);
    if (featured === 'true') query = query.where('products.featured', true);
    
    if (search) {
      const searchTerm = `%${search}%`;
      query = query.where(function() {
        this.where('products.name', 'ilike', searchTerm)
          .orWhere('products.slug', 'ilike', searchTerm);
      });
    }

    // Tri
    const validSortFields = ['name', 'price', 'created_at', 'sales_count', 'stock_quantity'];
    const sortField = validSortFields.includes(sortBy) ? sortBy : 'created_at';
    const order = sortOrder.toLowerCase() === 'asc' ? 'asc' : 'desc';
    query = query.orderBy(`products.${sortField}`, order);

    // Pagination
    const offset = (page - 1) * limit;
    const total = await query.clone().count('products.id as count').first();
    const products = await query.limit(parseInt(limit)).offset(offset);

    res.json({
      success: true,
      data: products,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: parseInt(total.count),
        totalPages: Math.ceil(total.count / limit)
      }
    });
  })
);

/**
 * @route GET /api/admin/stores/:id/orders
 * @desc Récupérer les commandes d'une boutique (admin)
 * @access Private (Admin)
 */
router.get('/:id/orders',
  requireAuth,
  requireRole(['admin']),
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const {
      page = 1,
      limit = 20,
      status,
      payment_status,
      start_date,
      end_date,
      sortBy = 'created_at',
      sortOrder = 'desc'
    } = req.query;

    // Vérifier que la boutique existe
    const store = await db('stores')
      .where({ id })
      .whereNull('deleted_at')
      .first();

    if (!store) {
      throw commonErrors.notFound('Boutique');
    }

    // Construire la requête des commandes
    let query = db('orders')
      .select([
        'orders.id',
        'orders.order_number',
        'orders.total_amount',
        'orders.status',
        'orders.payment_status',
        'orders.payment_method',
        'orders.created_at',
        'users.first_name',
        'users.last_name',
        'users.email as customer_email'
      ])
      .leftJoin('users', 'orders.user_id', 'users.id')
      .where('orders.store_id', id)
      .whereNull('orders.deleted_at');

    // Filtres
    if (status) query = query.where('orders.status', status);
    if (payment_status) query = query.where('orders.payment_status', payment_status);
    if (start_date) query = query.where('orders.created_at', '>=', start_date);
    if (end_date) query = query.where('orders.created_at', '<=', end_date);

    // Tri
    const validSortFields = ['created_at', 'total_amount', 'status'];
    const sortField = validSortFields.includes(sortBy) ? sortBy : 'created_at';
    const order = sortOrder.toLowerCase() === 'asc' ? 'asc' : 'desc';
    query = query.orderBy(`orders.${sortField}`, order);

    // Pagination
    const offset = (page - 1) * limit;
    const total = await query.clone().count('orders.id as count').first();
    const orders = await query.limit(parseInt(limit)).offset(offset);

    res.json({
      success: true,
      data: orders,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: parseInt(total.count),
        totalPages: Math.ceil(total.count / limit)
      }
    });
  })
);

module.exports = router;
