const express = require('express');
const router = express.Router();
const { requireAuth, requireRole } = require('../../middleware/auth');
const { asyncHandler } = require('../../middleware/errorHandler');
const db = require('../../config/database');
const emailService = require('../../services/emailService');

// All routes require authentication and admin role
router.use(requireAuth);
router.use(requireRole(['admin']));

const getLatestStoreNotesMap = async (storeIds) => {
  const notesByStore = {};

  if (!Array.isArray(storeIds) || storeIds.length === 0) {
    return notesByStore;
  }

  try {
    const rows = await db('store_admin_messages as sam')
      .select(['sam.store_id', 'sam.message', 'sam.created_at'])
      .whereIn('sam.store_id', storeIds)
      .orderBy('sam.created_at', 'desc');

    for (const row of rows) {
      if (!notesByStore[row.store_id]) {
        notesByStore[row.store_id] = row.message;
      }
    }
  } catch (error) {
    // Table optionnelle selon l'etat de la base
  }

  return notesByStore;
};

const getStoreWarningsMetaMap = async (storeIds) => {
  const warningMetaByStore = {};

  if (!Array.isArray(storeIds) || storeIds.length === 0) {
    return warningMetaByStore;
  }

  try {
    const rows = await db('store_admin_messages as sam')
      .select(['sam.store_id', 'sam.message', 'sam.message_type', 'sam.created_at'])
      .whereIn('sam.store_id', storeIds)
      .where(function() {
        this.where('sam.message_type', 'warning')
          .orWhereILike('sam.message', 'AVERTISSEMENT:%');
      })
      .orderBy('sam.created_at', 'desc');

    for (const row of rows) {
      if (!warningMetaByStore[row.store_id]) {
        warningMetaByStore[row.store_id] = {
          count: 0,
          latestMessage: null,
          latestAt: null
        };
      }

      const entry = warningMetaByStore[row.store_id];
      entry.count += 1;

      if (!entry.latestMessage) {
        entry.latestMessage = row.message;
        entry.latestAt = row.created_at;
      }
    }
  } catch (error) {
    // Table optionnelle selon l'etat de la base
  }

  return warningMetaByStore;
};

const saveStoreAdminMessage = async ({ storeId, adminId, message, messageType = 'internal_note' }) => {
  const text = typeof message === 'string' ? message.trim() : '';
  if (!text) {
    return false;
  }

  try {
    await db('store_admin_messages').insert({
      store_id: storeId,
      admin_id: adminId,
      message: text,
      message_type: messageType,
      created_at: db.fn.now()
    });
    return true;
  } catch (error) {
    return false;
  }
};

/**
 * @route GET /api/admin/stores/requests
 * @desc Récupérer toutes les demandes de boutiques (stores avec status pending)
 * @access Private (Admin)
 */
router.get('/requests', asyncHandler(async (req, res) => {
  try {
    const { page = 1, limit = 20, status = 'pending', search, sortBy = 'created_at', sortOrder = 'desc' } = req.query;
    const pageNum = parseInt(page) || 1;
    const limitNum = parseInt(limit) || 20;
    const offset = (pageNum - 1) * limitNum;

    let query = db('stores as s')
      .leftJoin('users as u', 's.owner_id', 'u.id')
      .select([
        's.id',
        's.name',
        's.slug',
        's.description',
        's.short_description',
        's.status',
        's.is_verified',
        's.logo_url as logo',
        's.banner_url as banner',
        's.total_products',
        's.total_orders',
        's.total_revenue',
        's.average_rating',
        's.total_reviews',
        's.email',
        's.phone',
        's.whatsapp',
        's.website',
        's.country',
        's.region',
        's.city',
        's.address',
        's.business_type',
        's.business_registration_number',
        's.tax_number',
        's.application_number',
        's.documents',
        's.created_at',
        's.updated_at',
        'u.id as user_id',
        'u.email as user_email',
        'u.first_name',
        'u.last_name',
        'u.phone as user_phone'
      ])
      .whereNull('s.deleted_at');

    // Filtrer par statut ('all' = toutes les boutiques)
    if (status && status !== 'all') {
      query = query.where('s.status', status);
    }

    // Recherche
    if (search) {
      const searchTerm = `%${search}%`;
      query = query.where(function() {
        this.whereILike('s.name', searchTerm)
          .orWhereILike('s.email', searchTerm)
          .orWhereILike('s.phone', searchTerm)
          .orWhereILike('u.email', searchTerm)
          .orWhereILike('u.first_name', searchTerm)
          .orWhereILike('u.last_name', searchTerm);
      });
    }

    // Compter le total
    const totalQuery = db('stores')
      .whereNull('deleted_at');
    if (status && status !== 'all') {
      totalQuery.where('status', status);
    }
    if (search) {
      const searchTerm = `%${search}%`;
      totalQuery.where(function() {
        this.whereILike('name', searchTerm)
          .orWhereILike('email', searchTerm);
      });
    }
    const totalResult = await totalQuery.count('id as count').first();
    const totalCount = totalResult?.count || totalResult?.['count'] || 0;
    const total = typeof totalCount === 'string' ? parseInt(totalCount) : (totalCount || 0);

    // Tri
    const validSortFields = ['created_at', 'name', 'status', 'updated_at'];
    const sortField = validSortFields.includes(sortBy) ? `s.${sortBy}` : 's.created_at';
    const order = sortOrder.toLowerCase() === 'asc' ? 'asc' : 'desc';
    
    query = query.orderBy(sortField, order);

    // Pagination
    const stores = await query.limit(limitNum).offset(offset);
    const storeIds = stores.map((store) => store.id);
    const latestNotesByStore = await getLatestStoreNotesMap(storeIds);
    const warningMetaByStore = await getStoreWarningsMetaMap(storeIds);

    // Compter les produits actifs réels par boutique (colonne total_products obsolète)
    const productCounts = storeIds.length
      ? await db('products')
          .whereIn('store_id', storeIds)
          .where('status', 'active')
          .whereNull('deleted_at')
          .groupBy('store_id')
          .select('store_id')
          .count('id as count')
      : [];
    const productCountByStore = Object.fromEntries(productCounts.map(p => [p.store_id, parseInt(p.count)]));

    // Revenus et commandes réels (commandes payées uniquement)
    const orderAggs = storeIds.length
      ? await db('orders as o')
          .join('order_items as oi', 'o.id', 'oi.order_id')
          .join('products as p', 'oi.product_id', 'p.id')
          .whereIn('p.store_id', storeIds)
          .where('o.payment_status', 'paid')
          .groupBy('p.store_id')
          .select('p.store_id')
          .countDistinct('o.id as orders_count')
          .sum('oi.total_price as revenue')
      : [];
    const orderAggByStore = Object.fromEntries(orderAggs.map(a => [a.store_id, {
      orders: parseInt(a.orders_count) || 0,
      revenue: parseFloat(a.revenue) || 0
    }]));

    // Notes et avis réels
    const reviewAggs = storeIds.length
      ? await db('product_reviews as r')
          .join('products as p', 'r.product_id', 'p.id')
          .whereIn('p.store_id', storeIds)
          .whereNull('r.deleted_at')
          .groupBy('p.store_id')
          .select('p.store_id')
          .avg('r.rating as avg_rating')
          .count('r.id as reviews_count')
      : [];
    const reviewAggByStore = Object.fromEntries(reviewAggs.map(a => [a.store_id, {
      rating: parseFloat(a.avg_rating) || 0,
      reviews: parseInt(a.reviews_count) || 0
    }]));

    const requestBaseUrl = `${req.protocol}://${req.get('host')}`;

    const toAbsoluteUrl = (value) => {
      if (!value || typeof value !== 'string') return undefined;
      if (value.startsWith('http://') || value.startsWith('https://')) return value;
      if (value.startsWith('/')) return `${requestBaseUrl}${value}`;
      return `${requestBaseUrl}/${value}`;
    };

    const extractDocumentUrl = (entry) => {
      if (!entry) return undefined;
      if (typeof entry === 'string') return toAbsoluteUrl(entry);
      if (typeof entry === 'object') {
        return toAbsoluteUrl(entry.url || entry.path || entry.file || entry.fileName);
      }
      return undefined;
    };

    const normalizeDocuments = (rawDocuments) => {
      let parsed = rawDocuments;

      try {
        if (!parsed) return {};
        if (typeof parsed === 'string') {
          parsed = JSON.parse(parsed);
        }
      } catch (error) {
        console.error('Erreur parsing documents:', error);
        return {};
      }

      const idCardUrl = extractDocumentUrl(parsed.id_card || parsed.idCard);
      const proofOfAddressUrl = extractDocumentUrl(
        parsed.tax_certificate || parsed.proofOfAddress || parsed.proof_of_address
      );
      const businessCertificateUrl = extractDocumentUrl(
        parsed.business_registration || parsed.businessCertificate || parsed.business_certificate
      );

      const productSamples = Array.isArray(parsed.product_samples)
        ? parsed.product_samples.map((sample) => extractDocumentUrl(sample)).filter(Boolean)
        : Array.isArray(parsed.productSamples)
          ? parsed.productSamples.map((sample) => extractDocumentUrl(sample)).filter(Boolean)
          : [];

      return {
        business_registration: businessCertificateUrl,
        tax_certificate: proofOfAddressUrl,
        id_card: idCardUrl,
        product_samples: productSamples,
        businessCertificate: businessCertificateUrl,
        proofOfAddress: proofOfAddressUrl,
        idCard: idCardUrl,
        productSamples
      };
    };

    // Formater les données pour correspondre au format attendu par le frontend
    const mapStatusForFrontend = (status) => {
      if (status === 'active') return 'approved';
      if (status === 'closed') return 'rejected';
      if (status === 'suspended') return 'additional_info_required';
      return status;
    };

    const formattedStores = stores.map(store => ({
    id: store.id,
    slug: store.slug,
    vendor_name: store.first_name && store.last_name 
      ? `${store.first_name} ${store.last_name}` 
      : store.first_name || store.last_name || store.user_email || 'Utilisateur',
    email: store.email || store.user_email,
    phone: store.phone || store.user_phone,
    business_name: store.name, // Nom de la boutique
    business_type: store.business_type || '',
    tax_id: store.tax_number || store.business_registration_number || '',
    address: store.address || '',
    city: store.city || '',
    country: store.country || '',
    website: store.website || undefined,
    description: store.description || store.short_description || '',
    is_verified: !!store.is_verified,
    logo: toAbsoluteUrl(store.logo),
    banner: toAbsoluteUrl(store.banner),
    total_products: productCountByStore[store.id] || 0,
    total_sales: orderAggByStore[store.id]?.orders || 0,
    revenue: orderAggByStore[store.id]?.revenue || 0,
    rating: Math.round((reviewAggByStore[store.id]?.rating || 0) * 10) / 10,
    total_reviews: reviewAggByStore[store.id]?.reviews || 0,
    documents: normalizeDocuments(store.documents),
    status: mapStatusForFrontend(store.status),
    submitted_at: store.created_at ? (store.created_at instanceof Date ? store.created_at.toISOString() : new Date(store.created_at).toISOString()) : new Date().toISOString(),
    application_number: store.application_number || null,
    notes: latestNotesByStore[store.id] || null,
    warning_count: warningMetaByStore[store.id]?.count || 0,
    latest_warning_message: warningMetaByStore[store.id]?.latestMessage || null,
    latest_warning_at: warningMetaByStore[store.id]?.latestAt || null
  }));

    res.json({
      success: true,
      data: formattedStores,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total: total,
        totalPages: limitNum > 0 ? Math.ceil(total / limitNum) : 0,
        pages: limitNum > 0 ? Math.ceil(total / limitNum) : 0
      }
    });
  } catch (error) {
    console.error('Erreur dans /api/admin/stores/requests:', error);
    console.error('Stack:', error.stack);
    throw error; // Laisser asyncHandler gérer l'erreur
  }
}));

/**
 * @route GET /api/admin/stores/stats
 * @desc Statistiques des boutiques
 * @access Private (Admin)
 */
router.get('/stats', asyncHandler(async (req, res) => {
  const stats = await db('stores')
    .select([
      db.raw('COUNT(*) as total'),
      db.raw("COUNT(CASE WHEN status = 'active' THEN 1 END) as active"),
      db.raw("COUNT(CASE WHEN status = 'pending' THEN 1 END) as pending"),
      db.raw("COUNT(CASE WHEN status = 'suspended' THEN 1 END) as suspended"),
      db.raw("COUNT(CASE WHEN is_verified = true THEN 1 END) as verified"),
      db.raw("COUNT(CASE WHEN featured = true THEN 1 END) as featured")
    ])
    .whereNull('deleted_at')
    .first();

  // Revenus réels : somme des commandes payées
  const revenueResult = await db('orders as o')
    .join('order_items as oi', 'o.id', 'oi.order_id')
    .where('o.payment_status', 'paid')
    .sum('oi.total_price as total_revenue')
    .first();

  // Produits actifs réels
  const productsResult = await db('products')
    .where('status', 'active')
    .whereNull('deleted_at')
    .count('id as total_products')
    .first();

  res.json({
    success: true,
    data: {
      total: parseInt(stats.total) || 0,
      active: parseInt(stats.active) || 0,
      pending: parseInt(stats.pending) || 0,
      suspended: parseInt(stats.suspended) || 0,
      verified: parseInt(stats.verified) || 0,
      featured: parseInt(stats.featured) || 0,
      totalRevenue: parseFloat(revenueResult?.total_revenue) || 0,
      totalProducts: parseInt(productsResult?.total_products) || 0
    }
  });
}));

/**
 * @route PATCH /api/admin/stores/:id/status
 * @desc Changer le statut d'une boutique (active / suspended)
 * @access Private (Admin)
 */
router.patch('/:id/status', asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  const validStatuses = ['active', 'suspended', 'pending', 'under_review', 'closed'];
  if (!validStatuses.includes(status)) {
    return res.status(400).json({
      success: false,
      message: `Statut invalide. Valeurs autorisées: ${validStatuses.join(', ')}`
    });
  }

  const store = await db('stores').where({ id }).whereNull('deleted_at').first();
  if (!store) {
    return res.status(404).json({ success: false, message: 'Boutique introuvable' });
  }

  await db('stores').where({ id }).update({ status, updated_at: db.fn.now() });

  res.json({
    success: true,
    message: status === 'suspended' ? 'Boutique suspendue' : 'Boutique activée',
    data: { id, status }
  });
}));

/**
 * @route PATCH /api/admin/stores/:id/verification
 * @desc Activer / désactiver la vérification d'une boutique
 * @access Private (Admin)
 */
router.patch('/:id/verification', asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { is_verified } = req.body;

  const store = await db('stores').where({ id }).whereNull('deleted_at').first();
  if (!store) {
    return res.status(404).json({ success: false, message: 'Boutique introuvable' });
  }

  const verified = !!is_verified;
  await db('stores').where({ id }).update({ is_verified: verified, updated_at: db.fn.now() });

  res.json({
    success: true,
    message: verified ? 'Boutique vérifiée' : 'Vérification retirée',
    data: { id, is_verified: verified }
  });
}));

/**
 * @route PATCH /api/admin/stores/:id/review
 * @desc Passer une candidature de boutique en cours d'examen
 * @access Private (Admin)
 */
router.patch('/:id/review', asyncHandler(async (req, res) => {
  const { id } = req.params;

  const store = await db('stores')
    .where({ id })
    .whereNull('deleted_at')
    .first();

  if (!store) {
    return res.status(404).json({
      success: false,
      message: 'Boutique non trouvée'
    });
  }

  if (store.status !== 'pending') {
    return res.status(409).json({
      success: false,
      message: 'Seule une candidature en attente peut être mise en examen'
    });
  }

  await db('stores')
    .where({ id })
    .update({
      status: 'under_review',
      updated_at: db.fn.now()
    });

  res.json({
    success: true,
    message: 'Candidature mise en cours d\'examen',
    data: {
      id: store.id,
      name: store.name,
      status: 'under_review'
    }
  });
}));

/**
 * @route PATCH /api/admin/stores/:id/approve
 * @desc Approuver une boutique
 * @access Private (Admin)
 */
router.patch('/:id/approve', asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { notes } = req.body;

  // Vérifier que la boutique existe
  const store = await db('stores')
    .where({ id })
    .whereNull('deleted_at')
    .first();

  if (!store) {
    return res.status(404).json({
      success: false,
      message: 'Boutique non trouvée'
    });
  }

  // Mettre à jour le statut
  await db('stores')
    .where({ id })
    .update({
      status: 'active',
      is_verified: true,
      updated_at: db.fn.now()
    });

  // Promouvoir le propriétaire en rôle vendor à l'approbation
  await db('users')
    .where({ id: store.owner_id })
    .whereNotIn('role', ['vendor', 'admin'])
    .update({
      role: 'vendor',
      updated_at: db.fn.now()
    });

  await saveStoreAdminMessage({
    storeId: id,
    adminId: req.user.id,
    message: notes,
    messageType: 'approval_note'
  });

  // Envoyer un email de confirmation
  try {
    const owner = await db('users').where({ id: store.owner_id }).first();
    if (owner) {
      await emailService.sendVendorApprovalEmail(owner, { business_name: store.name });
    }
  } catch (emailError) {
    console.error('Erreur envoi email approbation:', emailError);
  }

  res.json({
    success: true,
    message: 'Boutique approuvée avec succès',
    data: {
      id: store.id,
      name: store.name,
      status: 'active'
    }
  });
}));

/**
 * @route PATCH /api/admin/stores/:id/reject
 * @desc Rejeter une boutique
 * @access Private (Admin)
 */
router.patch('/:id/reject', asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { reason, notes } = req.body;

  if (!reason) {
    return res.status(400).json({
      success: false,
      message: 'La raison du rejet est requise'
    });
  }

  // Vérifier que la boutique existe
  const store = await db('stores')
    .where({ id })
    .whereNull('deleted_at')
    .first();

  if (!store) {
    return res.status(404).json({
      success: false,
      message: 'Boutique non trouvée'
    });
  }

  // Mettre à jour le statut
  await db('stores')
    .where({ id })
    .update({
      status: 'closed',
      updated_at: db.fn.now()
    });

  await saveStoreAdminMessage({
    storeId: id,
    adminId: req.user.id,
    message: notes || reason,
    messageType: 'rejection_note'
  });

  // Envoyer un email de rejet
  try {
    const owner = await db('users').where({ id: store.owner_id }).first();
    if (owner) {
      await emailService.sendVendorRejectionEmail(owner, { business_name: store.name }, reason);
    }
  } catch (emailError) {
    console.error('Erreur envoi email rejet:', emailError);
  }

  res.json({
    success: true,
    message: 'Boutique rejetée',
    data: {
      id: store.id,
      name: store.name,
      status: 'closed'
    }
  });
}));

/**
 * @route PATCH /api/admin/stores/:id/request-info
 * @desc Demander des informations complementaires
 * @access Private (Admin)
 */
router.patch('/:id/request-info', asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { message, notes } = req.body;

  if (!message || typeof message !== 'string' || !message.trim()) {
    return res.status(400).json({
      success: false,
      message: 'Le message est requis'
    });
  }

  const store = await db('stores')
    .where({ id })
    .whereNull('deleted_at')
    .first();

  if (!store) {
    return res.status(404).json({
      success: false,
      message: 'Boutique non trouvée'
    });
  }

  if (store.status === 'closed' || store.status === 'rejected') {
    return res.status(409).json({
      success: false,
      message: 'Impossible de demander des informations pour cette boutique'
    });
  }

  await db('stores')
    .where({ id })
    .update({
      // La contrainte SQL stores_status_check n'autorise pas 'additional_info_required'.
      // On persiste 'suspended' et on le remappe en 'additional_info_required' pour l'UI admin.
      status: 'suspended',
      updated_at: db.fn.now()
    });

  await saveStoreAdminMessage({
    storeId: id,
    adminId: req.user.id,
    message: notes || message,
    messageType: 'info_request'
  });

  let emailSent = false;
  let emailErrorMessage = null;

  // Email non bloquant
  try {
    const owner = await db('users').where({ id: store.owner_id }).first();
    if (owner && owner.email) {
      await emailService.sendVendorInfoRequestEmail(
        {
          first_name: owner.first_name || owner.last_name || 'Utilisateur',
          email: owner.email
        },
        {
          business_name: store.name
        },
        message.trim()
      );
      emailSent = true;
    } else {
      emailErrorMessage = 'Adresse email du propriétaire introuvable';
    }
  } catch (emailError) {
    console.error('Erreur envoi email demande info:', emailError);
    emailErrorMessage = emailError?.message || 'Erreur SMTP inconnue';
  }

  res.json({
    success: true,
    message: 'Demande d\'informations envoyée',
    data: {
      id: store.id,
      name: store.name,
      status: 'additional_info_required',
      email_sent: emailSent,
      email_error: emailErrorMessage
    }
  });
}));

/**
 * @route PATCH /api/admin/stores/:id/notes
 * @desc Sauvegarder une note administrative interne
 * @access Private (Admin)
 */
router.patch('/:id/notes', asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { notes } = req.body;

  const store = await db('stores')
    .where({ id })
    .whereNull('deleted_at')
    .first();

  if (!store) {
    return res.status(404).json({
      success: false,
      message: 'Boutique non trouvée'
    });
  }

  const noteText = typeof notes === 'string' ? notes.trim() : '';
  if (!noteText) {
    return res.status(400).json({
      success: false,
      message: 'Les notes ne peuvent pas être vides'
    });
  }

  const isWarningNote = /^AVERTISSEMENT\s*:/i.test(noteText);

  const saved = await saveStoreAdminMessage({
    storeId: id,
    adminId: req.user.id,
    message: noteText,
    messageType: isWarningNote ? 'warning' : 'internal_note'
  });

  if (!saved) {
    await db('stores')
      .where({ id })
      .update({ updated_at: db.fn.now() });
  }

  res.json({
    success: true,
    message: saved ? 'Notes mises à jour' : 'Note prise en compte',
    data: {
      id: store.id,
      notes: noteText
    }
  });
}));

module.exports = router;

