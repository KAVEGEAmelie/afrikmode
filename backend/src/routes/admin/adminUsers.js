const express = require('express');
const router = express.Router();
const { requireAuth, requireRole } = require('../../middleware/auth');
const { asyncHandler } = require('../../middleware/errorHandler');
const db = require('../../config/database');
const { cache, CACHE_KEYS } = require('../../config/redis');
const { commonErrors } = require('../../middleware/errorHandler');
const bcrypt = require('bcryptjs');
const emailService = require('../../services/emailService');
const { getImageUrl } = require('../../utils/imageHelper');

/**
 * @route GET /api/admin/users
 * @desc Récupérer tous les utilisateurs avec filtres
 * @access Private (Admin)
 */
router.get('/',
  requireAuth,
  requireRole(['admin']),
  asyncHandler(async (req, res) => {
    const {
      role,
      status,
      search,
      page = 1,
      limit = 20,
      sortBy = 'created_at',
      sortOrder = 'desc'
    } = req.query;

    let query = db('users')
      .select([
        'id',
        'first_name',
        'last_name',
        'email',
        'phone',
        'role',
        'status',
        'avatar_url as avatar',
        'created_at',
        'updated_at',
        'last_login',
        'email_verified'
      ])
      .whereNull('deleted_at');

    // Filtre par rôle
    if (role && role !== 'all') {
      query = query.where('role', role);
    }

    // Filtre par statut
    if (status && status !== 'all') {
      query = query.where('status', status);
    }

    // Recherche
    if (search) {
      const searchTerm = `%${search}%`;
      query = query.where(function() {
        this.where('first_name', 'ilike', searchTerm)
          .orWhere('last_name', 'ilike', searchTerm)
          .orWhere('email', 'ilike', searchTerm)
          .orWhere('phone', 'ilike', searchTerm);
      });
    }

    // Compter le total AVANT d'appliquer le tri et la pagination
    const totalQuery = db('users')
      .whereNull('deleted_at');
    
    // Appliquer les mêmes filtres au count
    if (role && role !== 'all') {
      totalQuery.where('role', role);
    }
    if (status && status !== 'all') {
      totalQuery.where('status', status);
    }
    if (search) {
      const searchTerm = `%${search}%`;
      totalQuery.where(function() {
        this.where('first_name', 'ilike', searchTerm)
          .orWhere('last_name', 'ilike', searchTerm)
          .orWhere('email', 'ilike', searchTerm)
          .orWhere('phone', 'ilike', searchTerm);
      });
    }
    
    const total = await totalQuery.count('id as count').first();

    // Tri
    const validSortFields = ['created_at', 'first_name', 'last_name', 'email', 'role', 'status', 'last_login'];
    const sortField = validSortFields.includes(sortBy) ? sortBy : 'created_at';
    const order = sortOrder.toLowerCase() === 'asc' ? 'asc' : 'desc';
    
    query = query.orderBy(sortField, order);

    // Pagination
    const offset = (page - 1) * limit;
    const users = await query.limit(limit).offset(offset);

    // Statistiques de commandes par utilisateur (une seule requête groupée)
    const userIds = users.map(u => u.id);
    const orderStats = userIds.length
      ? await db('orders')
          .whereIn('customer_id', userIds)
          .groupBy('customer_id')
          .select(
            'customer_id',
            db.raw('COUNT(id) as total_orders'),
            db.raw("SUM(CASE WHEN payment_status = 'paid' THEN total_amount ELSE 0 END) as total_spent")
          )
      : [];
    const statsById = Object.fromEntries(orderStats.map(s => [s.customer_id, s]));

    // Normaliser les URLs d'avatar (chemins relatifs -> URLs complètes)
    const normalizedUsers = users.map(u => ({
      ...u,
      avatar: u.avatar ? getImageUrl(u.avatar) : null,
      total_orders: parseInt(statsById[u.id]?.total_orders || 0),
      total_spent: parseFloat(statsById[u.id]?.total_spent || 0)
    }));

    const totalCount = parseInt(total.count || 0);
    
    res.json({
      success: true,
      data: normalizedUsers,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: totalCount,
        totalPages: Math.ceil(totalCount / limit)
      }
    });
  })
);

/**
 * @route GET /api/admin/users/stats
 * @desc Statistiques des utilisateurs
 * @access Private (Admin)
 */
router.get('/stats',
  requireAuth,
  requireRole(['admin']),
  asyncHandler(async (req, res) => {
    // Vérifier le cache
    const cacheKey = `${CACHE_KEYS.USERS}:stats`;
    const cached = await cache.get(cacheKey);
    
    if (cached) {
      return res.json({
        success: true,
        data: cached,
        cached: true
      });
    }

    const stats = await db('users')
      .select([
        db.raw('COUNT(*) as total'),
        db.raw("COUNT(CASE WHEN role = 'customer' THEN 1 END) as customers"),
        db.raw("COUNT(CASE WHEN role = 'vendor' THEN 1 END) as vendors"),
        db.raw("COUNT(CASE WHEN role IN ('admin') THEN 1 END) as admins"),
        db.raw("COUNT(CASE WHEN status = 'active' THEN 1 END) as active"),
        db.raw("COUNT(CASE WHEN status = 'inactive' THEN 1 END) as inactive"),
        db.raw("COUNT(CASE WHEN status = 'suspended' THEN 1 END) as suspended")
      ])
      .whereNull('deleted_at')
      .first();

    const data = {
      total: parseInt(stats.total),
      customers: parseInt(stats.customers),
      vendors: parseInt(stats.vendors),
      admins: parseInt(stats.admins),
      active: parseInt(stats.active),
      inactive: parseInt(stats.inactive),
      suspended: parseInt(stats.suspended)
    };

    // Mettre en cache pour 5 minutes
    await cache.set(cacheKey, data, 300);

    res.json({
      success: true,
      data,
      cached: false
    });
  })
);

/**
 * @route GET /api/admin/users/:id
 * @desc Récupérer un utilisateur par ID
 * @access Private (Admin)
 */
router.get('/:id',
  requireAuth,
  requireRole(['admin']),
  asyncHandler(async (req, res) => {
    const { id } = req.params;

    const user = await db('users')
      .select([
        'id',
        'first_name',
        'last_name',
        'email',
        'phone',
        'role',
        'status',
        'avatar_url as avatar',
        'address',
        'city',
        'country',
        'postal_code',
        'email_verified',
        'two_factor_enabled',
        'created_at',
        'updated_at',
        'last_login'
      ])
      .where({ id })
      .whereNull('deleted_at')
      .first();

    if (!user) {
      throw commonErrors.notFound('Utilisateur');
    }

    res.json({
      success: true,
      data: user
    });
  })
);

/**
 * @route POST /api/admin/users
 * @desc Créer un nouvel utilisateur
 * @access Private (Admin)
 */
router.post('/',
  requireAuth,
  requireRole(['admin']),
  asyncHandler(async (req, res) => {
    const { name, email, password, role, status = 'active' } = req.body;

    // Validation
    if (!name || !email || !password || !role) {
      throw commonErrors.validation({
        name: !name ? 'Le nom est requis' : undefined,
        email: !email ? 'L\'email est requis' : undefined,
        password: !password ? 'Le mot de passe est requis' : undefined,
        role: !role ? 'Le rôle est requis' : undefined
      });
    }

    // Vérifier que l'email n'existe pas déjà
    const existingUser = await db('users')
      .where({ email })
      .whereNull('deleted_at')
      .first();

    if (existingUser) {
      throw commonErrors.conflict('Cet email est déjà utilisé');
    }

    // Valider le rôle
    const validRoles = ['customer', 'vendor', 'admin'];
    if (!validRoles.includes(role)) {
      throw commonErrors.validation({ role: 'Rôle invalide' });
    }

    // Hasher le mot de passe
    const hashedPassword = await bcrypt.hash(password, 10);

    // Diviser le nom en first_name et last_name
    const nameParts = name.trim().split(' ');
    const firstName = nameParts[0] || '';
    const lastName = nameParts.slice(1).join(' ') || '';

    // Créer l'utilisateur
    const [userId] = await db('users').insert({
      first_name: firstName,
      last_name: lastName,
      email,
      password_hash: hashedPassword,
      role,
      status,
      email_verified: true, // Admin créé = vérifié par défaut
      created_at: db.fn.now(),
      updated_at: db.fn.now()
    }).returning('id');

    // Récupérer l'utilisateur créé
    const newUser = await db('users')
      .select(['id', 'first_name', 'last_name', 'email', 'role', 'status', 'created_at'])
      .where({ id: userId })
      .first();

    // Envoyer un email de bienvenue
    try {
      await emailService.sendEmail({
        to: email,
        subject: 'Bienvenue sur AfrikMode',
        template: 'user-created-by-admin',
        data: {
          name,
          email,
          temporaryPassword: password,
          loginUrl: `${process.env.FRONTEND_URL}/auth/login`,
          role: role === 'vendor' ? 'vendeur' : role === 'admin' ? 'administrateur' : 'client'
        }
      });
    } catch (emailError) {
      console.error('Erreur envoi email création user:', emailError);
    }

    // Invalider le cache
    await cache.delPattern(`${CACHE_KEYS.USERS}*`);

    res.status(201).json({
      success: true,
      message: 'Utilisateur créé avec succès',
      data: newUser
    });
  })
);

/**
 * @route PUT /api/admin/users/:id
 * @desc Mettre à jour un utilisateur
 * @access Private (Admin)
 */
router.put('/:id',
  requireAuth,
  requireRole(['admin']),
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { name, email, role, status, phone, address, city, country, postal_code } = req.body;

    // Vérifier que l'utilisateur existe
    const user = await db('users')
      .where({ id })
      .whereNull('deleted_at')
      .first();

    if (!user) {
      throw commonErrors.notFound('Utilisateur');
    }

    // Vérifier les permissions pour modifier les rôles
    if (role) {
      // Ne peut pas modifier son propre rôle
      if (user.id === req.user.id) {
        throw commonErrors.forbidden('Vous ne pouvez pas modifier votre propre rôle');
      }

      const validRoles = ['customer', 'vendor', 'admin'];
      if (!validRoles.includes(role)) {
        throw commonErrors.validation({ role: 'Rôle invalide' });
      }
    }

    // Vérifier que l'email n'est pas déjà utilisé par un autre utilisateur
    if (email && email !== user.email) {
      const existingUser = await db('users')
        .where({ email })
        .whereNull('deleted_at')
        .whereNot({ id })
        .first();

      if (existingUser) {
        throw commonErrors.conflict('Cet email est déjà utilisé');
      }
    }

    // Construire l'objet de mise à jour
    const updateData = {
      updated_at: db.fn.now()
    };

    // Gérer first_name et last_name si name est fourni
    if (name) {
      const nameParts = name.trim().split(' ');
      updateData.first_name = nameParts[0] || '';
      updateData.last_name = nameParts.slice(1).join(' ') || '';
    }
    if (email) updateData.email = email;
    if (role) updateData.role = role;
    if (status) updateData.status = status;
    if (phone !== undefined) updateData.phone = phone;
    if (address !== undefined) updateData.address = address;
    if (city !== undefined) updateData.city = city;
    if (country !== undefined) updateData.country = country;
    if (postal_code !== undefined) updateData.postal_code = postal_code;

    // Mettre à jour
    await db('users')
      .where({ id })
      .update(updateData);

    // Récupérer l'utilisateur mis à jour
    const updatedUser = await db('users')
      .select(['id', 'first_name', 'last_name', 'email', 'role', 'status', 'phone', 'address', 'city', 'country', 'postal_code', 'updated_at'])
      .where({ id })
      .first();

    // Invalider le cache
    await cache.delPattern(`${CACHE_KEYS.USERS}*`);

    res.json({
      success: true,
      message: 'Utilisateur mis à jour avec succès',
      data: updatedUser
    });
  })
);

/**
 * @route PATCH /api/admin/users/:id/status
 * @desc Changer le statut d'un utilisateur (activer/désactiver/suspendre)
 * @access Private (Admin)
 */
router.patch('/:id/status',
  requireAuth,
  requireRole(['admin']),
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { status } = req.body;

    if (!status) {
      throw commonErrors.validation({ status: 'Le statut est requis' });
    }

    const validStatuses = ['active', 'inactive', 'suspended'];
    if (!validStatuses.includes(status)) {
      throw commonErrors.validation({ status: 'Statut invalide. Valeurs autorisées: active, inactive, suspended' });
    }

    // Vérifier que l'utilisateur existe
    const user = await db('users')
      .where({ id })
      .whereNull('deleted_at')
      .first();

    if (!user) {
      throw commonErrors.notFound('Utilisateur');
    }

    // Ne peut pas modifier son propre statut
    if (user.id === req.user.id) {
      throw commonErrors.forbidden('Vous ne pouvez pas modifier votre propre statut');
    }

    // Mettre à jour le statut
    await db('users')
      .where({ id })
      .update({
        status,
        updated_at: db.fn.now()
      });

    // Envoyer un email selon le statut
    try {
      if (status === 'suspended') {
        await emailService.sendEmail({
          to: user.email,
          subject: '⚠️ Votre compte a été suspendu',
          template: 'user-suspended',
          data: {
            name: user.first_name && user.last_name 
              ? `${user.first_name} ${user.last_name}` 
              : user.first_name || user.last_name || 'Utilisateur',
            supportEmail: process.env.SUPPORT_EMAIL || 'support@afrikmode.com'
          }
        });
      } else if (status === 'active' && user.status === 'suspended') {
        await emailService.sendEmail({
          to: user.email,
          subject: '✅ Votre compte a été réactivé',
          template: 'user-reactivated',
          data: {
            name: user.first_name && user.last_name 
              ? `${user.first_name} ${user.last_name}` 
              : user.first_name || user.last_name || 'Utilisateur',
            loginUrl: `${process.env.FRONTEND_URL}/auth/login`
          }
        });
      }
    } catch (emailError) {
      console.error('Erreur envoi email changement statut:', emailError);
    }

    // Invalider le cache
    await cache.delPattern(`${CACHE_KEYS.USERS}*`);

    res.json({
      success: true,
      message: `Utilisateur ${status === 'active' ? 'activé' : status === 'suspended' ? 'suspendu' : 'désactivé'} avec succès`,
      data: {
        id: user.id,
        name: user.first_name && user.last_name ? `${user.first_name} ${user.last_name}` : user.first_name || user.last_name || 'Utilisateur',
        email: user.email,
        status
      }
    });
  })
);

/**
 * @route DELETE /api/admin/users/:id
 * @desc Supprimer un utilisateur (soft delete)
 * @access Private (Admin)
 */
router.delete('/:id',
  requireAuth,
  requireRole(['admin']),
  asyncHandler(async (req, res) => {
    const { id } = req.params;

    // Vérifier que l'utilisateur existe
    const user = await db('users')
      .where({ id })
      .whereNull('deleted_at')
      .first();

    if (!user) {
      throw commonErrors.notFound('Utilisateur');
    }

    // Ne peut pas se supprimer soi-même
    if (user.id === req.user.id) {
      throw commonErrors.forbidden('Vous ne pouvez pas supprimer votre propre compte');
    }

    // Soft delete + anonymisation de l'email pour libérer l'adresse (contrainte UNIQUE)
    await db('users')
      .where({ id })
      .update({
        email: `deleted_${id}_${Date.now()}@deleted.invalid`,
        deleted_at: db.fn.now(),
        updated_at: db.fn.now()
      });

    // Envoyer un email de confirmation
    try {
      await emailService.sendEmail({
        to: user.email,
        subject: 'Suppression de votre compte',
        template: 'user-deleted',
        data: {
          name: user.first_name && user.last_name ? `${user.first_name} ${user.last_name}` : user.first_name || user.last_name || 'Utilisateur',
          supportEmail: process.env.SUPPORT_EMAIL || 'support@afrikmode.com'
        }
      });
    } catch (emailError) {
      console.error('Erreur envoi email suppression:', emailError);
    }

    // Invalider le cache
    await cache.delPattern(`${CACHE_KEYS.USERS}*`);

    res.json({
      success: true,
      message: 'Utilisateur supprimé avec succès'
    });
  })
);

module.exports = router;
