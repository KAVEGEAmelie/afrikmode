const db = require('../config/database');
const { asyncHandler } = require('../middleware/errorHandler');
const emailService = require('../services/emailService');

/**
 * Créer une candidature vendeur
 * POST /api/vendor/apply
 */
const createVendorApplication = asyncHandler(async (req, res) => {
  const {
    store_name,
    store_description,
    business_type,
    category_ids,
    siret,
    phone,
    address,
    city,
    postal_code,
    country
  } = req.body;

  const userId = req.user.id;

  console.log('📝 Nouvelle candidature vendeur:', {
    userId,
    store_name,
    email: req.user.email
  });

  // Vérifier si l'utilisateur a déjà une boutique active
  // La table `stores` utilise `owner_id` et le statut est dans la colonne `status` (valeur 'active')
  const existingStore = await db('stores')
    .where({ owner_id: userId })
    .andWhere('status', 'active')
    .andWhere('deleted_at', null)
    .first();

  if (existingStore) {
    return res.status(400).json({
      success: false,
      message: 'Vous avez déjà une boutique active'
    });
  }

  // Vérifier que l'utilisateur n'a pas déjà une candidature en attente
  const existingApplication = await db('vendor_applications')
    .where({ user_id: userId })
    .where({ status: 'pending' })
    .first();

  if (existingApplication) {
    return res.status(400).json({
      success: false,
      message: 'Vous avez déjà une candidature en attente'
    });
  }

  // Créer la candidature
  const [application] = await db('vendor_applications')
    .insert({
      user_id: userId,
      store_name,
      store_description,
      business_type: business_type || 'individual',
      category_ids: JSON.stringify(category_ids || []),
      siret: siret || null,
      phone,
      address,
      city,
      postal_code,
      country: country || 'CI',
      status: 'pending',
      submitted_at: db.fn.now()
    })
    .returning('*');

  console.log('✅ Candidature créée:', application.id);

  // Envoyer email de confirmation au candidat
  try {
    await emailService.sendVendorApplicationSubmitted(
      req.user.email,
      req.user.first_name,
      store_name
    );
    console.log('📧 Email confirmation candidat envoyé');
  } catch (error) {
    console.error('❌ Erreur envoi email candidat:', error);
  }

  // Envoyer notification aux admins
  try {
    // En développement, utiliser l'email de notification configuré
    const adminNotificationEmail = process.env.ADMIN_NOTIFICATION_EMAIL;
    
    if (adminNotificationEmail) {
      // Envoyer à l'email de notification configuré
      await emailService.sendNewVendorApplicationNotification(
        adminNotificationEmail,
        'Admin',
        {
          applicantName: `${req.user.first_name} ${req.user.last_name}`,
          applicantEmail: req.user.email,
          storeName: store_name,
          applicationId: application.id
        }
      );
      console.log('📧 Email notification admin envoyé à:', adminNotificationEmail);
    } else {
      // Sinon, chercher les admins dans la base de données
      const admins = await db('users')
        .where({ role: 'admin' })
        .whereNotNull('email');

      for (const admin of admins) {
        await emailService.sendNewVendorApplicationNotification(
          admin.email,
          admin.first_name,
          {
            applicantName: `${req.user.first_name} ${req.user.last_name}`,
            applicantEmail: req.user.email,
            storeName: store_name,
            applicationId: application.id
          }
        );
      }
      console.log(`📧 ${admins.length} email(s) admin envoyé(s)`);
    }
  } catch (error) {
    console.error('❌ Erreur envoi emails admin:', error);
  }

  res.status(201).json({
    success: true,
    message: 'Candidature soumise avec succès',
    data: application
  });
});

/**
 * Récupérer toutes les candidatures (ADMIN)
 * GET /api/admin/vendor-applications
 */
const getAllApplications = asyncHandler(async (req, res) => {
  const { status, page = 1, limit = 20 } = req.query;

  let query = db('vendor_applications')
    .join('users', 'vendor_applications.user_id', 'users.id')
    .select(
      'vendor_applications.*',
      'users.email as user_email',
      'users.first_name as user_first_name',
      'users.last_name as user_last_name',
      'users.phone as user_phone'
    )
    .orderBy('vendor_applications.submitted_at', 'desc');

  if (status) {
    query = query.where('vendor_applications.status', status);
  }

  const offset = (page - 1) * limit;
  const applications = await query.limit(limit).offset(offset);

  // Compter le total
  const [{ count }] = await db('vendor_applications')
    .count('* as count')
    .modify((qb) => {
      if (status) qb.where('status', status);
    });

  console.log(`📋 ${applications.length} candidature(s) récupérée(s)`);

  res.json({
    success: true,
    data: applications,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total: parseInt(count),
      pages: Math.ceil(count / limit)
    }
  });
});

/**
 * Récupérer une candidature spécifique (ADMIN)
 * GET /api/admin/vendor-applications/:id
 */
const getApplicationById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const application = await db('vendor_applications')
    .join('users', 'vendor_applications.user_id', 'users.id')
    .select(
      'vendor_applications.*',
      'users.email as user_email',
      'users.first_name as user_first_name',
      'users.last_name as user_last_name',
      'users.phone as user_phone',
      'users.avatar_url as user_avatar'
    )
    .where('vendor_applications.id', id)
    .first();

  if (!application) {
    return res.status(404).json({
      success: false,
      message: 'Candidature non trouvée'
    });
  }

  res.json({
    success: true,
    data: application
  });
});

/**
 * Approuver une candidature (ADMIN)
 * PUT /api/admin/vendor-applications/:id/approve
 */
const approveApplication = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { admin_notes } = req.body;

  const application = await db('vendor_applications')
    .where({ id })
    .first();

  if (!application) {
    return res.status(404).json({
      success: false,
      message: 'Candidature non trouvée'
    });
  }

  if (application.status === 'approved') {
    return res.status(400).json({
      success: false,
      message: 'Candidature déjà approuvée'
    });
  }

  // Récupérer l'utilisateur
  const user = await db('users')
    .where({ id: application.user_id })
    .first();

  if (!user) {
    return res.status(404).json({
      success: false,
      message: 'Utilisateur non trouvé'
    });
  }

  // Démarrer une transaction
  await db.transaction(async (trx) => {
    // Mettre à jour la candidature
    await trx('vendor_applications')
      .where({ id })
      .update({
        status: 'approved',
        approved_at: db.fn.now(),
        approved_by: req.user.id,
        admin_notes
      });

    // Changer le rôle de l'utilisateur
    await trx('users')
      .where({ id: application.user_id })
      .update({
        role: 'vendor',
        updated_at: db.fn.now()
      });

    // Créer la boutique
    const slug = application.store_name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');

    await trx('stores').insert({
      owner_id: application.user_id,
      name: application.store_name,
      slug: `${slug}-${Date.now()}`,
      description: application.store_description,
      business_type: application.business_type,
      siret: application.siret,
      phone: application.phone,
      address: application.address,
      city: application.city,
      postal_code: application.postal_code,
      country: application.country,
      status: 'active',
      is_verified: true
    });
  });

  console.log(`✅ Candidature ${id} approuvée, user ${application.user_id} est maintenant vendeur`);

  // Envoyer email de validation
  try {
    await emailService.sendVendorApplicationApproved(
      user.email,
      user.first_name,
      application.store_name
    );
    console.log('📧 Email validation envoyé');
  } catch (error) {
    console.error('❌ Erreur envoi email:', error);
  }

  res.json({
    success: true,
    message: 'Candidature approuvée avec succès',
    data: {
      applicationId: id,
      userId: application.user_id,
      newRole: 'vendor'
    }
  });
});

/**
 * Rejeter une candidature (ADMIN)
 * PUT /api/admin/vendor-applications/:id/reject
 */
const rejectApplication = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { rejection_reason, admin_notes } = req.body;

  if (!rejection_reason) {
    return res.status(400).json({
      success: false,
      message: 'La raison du rejet est requise'
    });
  }

  const application = await db('vendor_applications')
    .where({ id })
    .first();

  if (!application) {
    return res.status(404).json({
      success: false,
      message: 'Candidature non trouvée'
    });
  }

  // Récupérer l'utilisateur
  const user = await db('users')
    .where({ id: application.user_id })
    .first();

  // Mettre à jour la candidature
  await db('vendor_applications')
    .where({ id })
    .update({
      status: 'rejected',
      rejected_at: db.fn.now(),
      rejected_by: req.user.id,
      rejection_reason,
      admin_notes
    });

  console.log(`❌ Candidature ${id} rejetée`);

  // Envoyer email de rejet
  if (user) {
    try {
      await emailService.sendVendorApplicationRejected(
        user.email,
        user.first_name,
        application.store_name,
        rejection_reason
      );
      console.log('📧 Email rejet envoyé');
    } catch (error) {
      console.error('❌ Erreur envoi email:', error);
    }
  }

  res.json({
    success: true,
    message: 'Candidature rejetée',
    data: {
      applicationId: id,
      status: 'rejected'
    }
  });
});

/**
 * Récupérer le statut de candidature de l'utilisateur
 * GET /api/vendor/application/status
 */
const getMyApplicationStatus = asyncHandler(async (req, res) => {
  const userId = req.user.id;

  const application = await db('vendor_applications')
    .where({ user_id: userId })
    .orderBy('submitted_at', 'desc')
    .first();

  res.json({
    success: true,
    data: application || null
  });
});

module.exports = {
  createVendorApplication,
  getAllApplications,
  getApplicationById,
  approveApplication,
  rejectApplication,
  getMyApplicationStatus
};
