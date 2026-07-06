const { asyncHandler, commonErrors } = require('../middleware/errorHandler');
const db = require('../config/database');

/**
 * @desc    Get all vendor applications
 * @route   GET /api/admin/vendor-applications
 * @access  Private/Admin
 */
const getVendorApplications = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, status } = req.query;

  let query = db('vendor_applications')
    .select([
      'vendor_applications.*',
      'users.first_name',
      'users.last_name',
      'users.email',
      'users.phone'
    ])
    .leftJoin('users', 'vendor_applications.user_id', 'users.id')
    
    .orderBy('vendor_applications.submitted_at', 'desc');

  if (status) {
    query = query.where('vendor_applications.status', status);
  }

  const result = await db.helpers.paginate(query, page, limit);

  res.json({
    success: true,
    data: result.data.map(app => ({
      ...app,
      applicantName: `${app.first_name} ${app.last_name}`
    })),
    pagination: result.pagination
  });
});

/**
 * @desc    Get vendor application details
 * @route   GET /api/admin/vendor-applications/:id
 * @access  Private/Admin
 */
const getApplicationDetails = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const application = await db('vendor_applications')
    .select([
      'vendor_applications.*',
      'users.first_name',
      'users.last_name',
      'users.email',
      'users.phone',
      'users.country',
      'users.city'
    ])
    .leftJoin('users', 'vendor_applications.user_id', 'users.id')
    .where('vendor_applications.id', id)
    
    .first();

  if (!application) {
    throw commonErrors.notFound('Demande introuvable');
  }

  res.json({
    success: true,
    data: {
      ...application,
      applicantName: `${application.first_name} ${application.last_name}`
    }
  });
});

/**
 * @desc    Approve vendor application
 * @route   PUT /api/admin/vendor-applications/:id/approve
 * @access  Private/Admin
 */
const approveApplication = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { store_name, commission_rate } = req.body;

  const application = await db('vendor_applications')
    .where({ id })
    .whereNull('deleted_at')
    .first();

  if (!application) {
    throw commonErrors.notFound('Demande introuvable');
  }

  if (application.status !== 'pending') {
    throw commonErrors.badRequest('Cette demande a déjà été traitée');
  }

  await db.transaction(async (trx) => {
    // Mettre à jour le statut de la demande
    await trx('vendor_applications')
      .where({ id })
      .update({
        status: 'approved',
        reviewed_by: req.user.id,
        reviewed_at: db.fn.now(),
        admin_notes: req.body.admin_notes,
        updated_at: db.fn.now()
      });

    // Mettre à jour le rôle de l'utilisateur
    await trx('users')
      .where({ id: application.user_id })
      .update({
        role: 'vendor',
        updated_at: db.fn.now()
      });

    // Créer la boutique
    const storeSlug = store_name
      ? store_name.toLowerCase().replace(/[^a-z0-9]+/g, '-')
      : `store-${application.user_id.substring(0, 8)}`;

    await trx('stores').insert({
      owner_id: application.user_id,
      name: store_name || application.business_name,
      slug: storeSlug,
      description: application.business_description,
      business_type: application.business_type,
      tax_id: application.tax_id,
      commission_rate: commission_rate || 15,
      status: 'active',
      created_by: req.user.id
    });
  });

  res.json({
    success: true,
    message: 'Demande approuvée avec succès'
  });
});

/**
 * @desc    Reject vendor application
 * @route   PUT /api/admin/vendor-applications/:id/reject
 * @access  Private/Admin
 */
const rejectApplication = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { rejection_reason } = req.body;

  const application = await db('vendor_applications')
    .where({ id })
    .whereNull('deleted_at')
    .first();

  if (!application) {
    throw commonErrors.notFound('Demande introuvable');
  }

  if (application.status !== 'pending') {
    throw commonErrors.badRequest('Cette demande a déjà été traitée');
  }

  if (!rejection_reason || rejection_reason.trim().length === 0) {
    throw commonErrors.badRequest('La raison du rejet est requise');
  }

  await db('vendor_applications')
    .where({ id })
    .update({
      status: 'rejected',
      rejection_reason: rejection_reason.trim(),
      reviewed_by: req.user.id,
      reviewed_at: db.fn.now(),
      admin_notes: req.body.admin_notes,
      updated_at: db.fn.now()
    });

  res.json({
    success: true,
    message: 'Demande rejetée'
  });
});

/**
 * @desc    Request more information
 * @route   PUT /api/admin/vendor-applications/:id/request-info
 * @access  Private/Admin
 */
const requestMoreInfo = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { requested_info } = req.body;

  const application = await db('vendor_applications')
    .where({ id })
    .whereNull('deleted_at')
    .first();

  if (!application) {
    throw commonErrors.notFound('Demande introuvable');
  }

  if (application.status !== 'pending') {
    throw commonErrors.badRequest('Cette demande a déjà été traitée');
  }

  if (!requested_info || requested_info.trim().length === 0) {
    throw commonErrors.badRequest('Les informations demandées sont requises');
  }

  await db('vendor_applications')
    .where({ id })
    .update({
      status: 'info_requested',
      requested_info: requested_info.trim(),
      reviewed_by: req.user.id,
      updated_at: db.fn.now()
    });

  res.json({
    success: true,
    message: 'Demande d\'informations envoyée'
  });
});

/**
 * @desc    Get vendor application statistics
 * @route   GET /api/admin/vendor-applications/stats
 * @access  Private/Admin
 */
const getApplicationStats = asyncHandler(async (req, res) => {
  const [
    totalApplications,
    pendingApplications,
    approvedApplications,
    rejectedApplications
  ] = await Promise.all([
    db('vendor_applications').whereNull('deleted_at').count('* as count').first(),
    db('vendor_applications').where({ status: 'pending' }).whereNull('deleted_at').count('* as count').first(),
    db('vendor_applications').where({ status: 'approved' }).whereNull('deleted_at').count('* as count').first(),
    db('vendor_applications').where({ status: 'rejected' }).whereNull('deleted_at').count('* as count').first()
  ]);

  // Applications par mois (6 derniers mois)
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

  const monthlyApplications = await db('vendor_applications')
    .select(db.raw("DATE_TRUNC('month', created_at) as month"))
    .count('* as count')
    .where('created_at', '>=', sixMonthsAgo)
    .whereNull('deleted_at')
    .groupBy(db.raw("DATE_TRUNC('month', created_at)"))
    .orderBy('month', 'desc');

  res.json({
    success: true,
    data: {
      overview: {
        total: parseInt(totalApplications.count),
        pending: parseInt(pendingApplications.count),
        approved: parseInt(approvedApplications.count),
        rejected: parseInt(rejectedApplications.count),
        approvalRate: totalApplications.count > 0
          ? ((approvedApplications.count / totalApplications.count) * 100).toFixed(2)
          : 0
      },
      monthlyApplications: monthlyApplications.map(m => ({
        month: m.month,
        count: parseInt(m.count)
      }))
    }
  });
});

module.exports = {
  getVendorApplications,
  getApplicationDetails,
  approveApplication,
  rejectApplication,
  requestMoreInfo,
  getApplicationStats
};

