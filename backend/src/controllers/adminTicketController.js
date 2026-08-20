const { asyncHandler, commonErrors } = require('../middleware/errorHandler');
const db = require('../config/database');

/**
 * @desc    Get all support tickets
 * @route   GET /api/admin/tickets
 * @access  Private/Admin
 */
const getTickets = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, status, priority, category } = req.query;
  const pageNum = parseInt(page);
  const limitNum = parseInt(limit);
  const offset = (pageNum - 1) * limitNum;

  // Count query (sans groupBy)
  let countQuery = db('tickets')
    .whereNull('tickets.deleted_at');
  if (status) countQuery = countQuery.where('tickets.status', status);
  if (priority) countQuery = countQuery.where('tickets.priority', priority);
  if (category) countQuery = countQuery.where('tickets.category', category);

  // Data query (avec groupBy)
  let dataQuery = db('tickets')
    .select([
      'tickets.*',
      'users.first_name',
      'users.last_name',
      'users.email',
      db.raw('COUNT(ticket_messages.id) as message_count')
    ])
    .leftJoin('users', 'tickets.user_id', 'users.id')
    .leftJoin('ticket_messages', 'tickets.id', 'ticket_messages.ticket_id')
    .whereNull('tickets.deleted_at')
    .groupBy('tickets.id', 'users.first_name', 'users.last_name', 'users.email')
    .orderBy('tickets.created_at', 'desc');

  if (status) dataQuery = dataQuery.where('tickets.status', status);
  if (priority) dataQuery = dataQuery.where('tickets.priority', priority);
  if (category) dataQuery = dataQuery.where('tickets.category', category);

  // Exécution parallèle
  const [countResult, tickets] = await Promise.all([
    countQuery.count('* as count').first(),
    dataQuery.limit(limitNum).offset(offset)
  ]);

  const total = parseInt(countResult.count) || 0;
  const pages = Math.ceil(total / limitNum);

  res.json({
    success: true,
    data: tickets.map(ticket => ({
      ...ticket,
      customerName: `${ticket.first_name} ${ticket.last_name}`,
      messageCount: parseInt(ticket.message_count)
    })),
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      pages,
      hasNextPage: pageNum < pages,
      hasPrevPage: pageNum > 1
    }
  });
});

/**
 * @desc    Get ticket details
 * @route   GET /api/admin/tickets/:id
 * @access  Private/Admin
 */
const getTicketDetails = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const ticket = await db('tickets')
    .select([
      'tickets.*',
      'users.first_name',
      'users.last_name',
      'users.email',
      'users.phone'
    ])
    .leftJoin('users', 'tickets.user_id', 'users.id')
    .where('tickets.id', id)
    .whereNull('tickets.deleted_at')
    .first();

  if (!ticket) {
    throw commonErrors.notFound('Ticket introuvable');
  }

  const messages = await db('ticket_messages')
    .select([
      'ticket_messages.*',
      'ticket_messages.user_id as sender_id',
      'users.first_name',
      'users.last_name',
      'users.role'
    ])
    .leftJoin('users', 'ticket_messages.user_id', 'users.id')
    .where('ticket_id', id)
    .orderBy('ticket_messages.created_at', 'asc');

  res.json({
    success: true,
    data: {
      ticket: {
        ...ticket,
        customerName: `${ticket.first_name} ${ticket.last_name}`
      },
      messages: messages.map(msg => ({
        ...msg,
        senderName: `${msg.first_name} ${msg.last_name}`
      }))
    }
  });
});

/**
 * @desc    Update ticket status
 * @route   PUT /api/admin/tickets/:id/status
 * @access  Private/Admin
 */
const updateTicketStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  const validStatuses = ['open', 'in_progress', 'resolved', 'closed'];
  if (!validStatuses.includes(status)) {
    throw commonErrors.badRequest('Statut invalide');
  }

  const ticket = await db('tickets')
    .where({ id })
    .whereNull('deleted_at')
    .first();

  if (!ticket) {
    throw commonErrors.notFound('Ticket introuvable');
  }

  const [updated] = await db('tickets')
    .where({ id })
    .update({
      status,
      updated_at: db.fn.now(),
      ...(status === 'resolved' || status === 'closed' ? { resolved_at: db.fn.now() } : {})
    })
    .returning('*');

  res.json({
    success: true,
    message: 'Statut du ticket mis à jour',
    data: updated
  });
});

/**
 * @desc    Assign ticket to admin
 * @route   PUT /api/admin/tickets/:id/assign
 * @access  Private/Admin
 */
const assignTicket = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { admin_id } = req.body;

  const ticket = await db('tickets')
    .where({ id })
    .whereNull('deleted_at')
    .first();

  if (!ticket) {
    throw commonErrors.notFound('Ticket introuvable');
  }

  // Vérifier que l'admin existe
  if (admin_id) {
    const admin = await db('users')
      .where({ id: admin_id, role: 'admin' })
      
      .first();

    if (!admin) {
      throw commonErrors.notFound('Admin introuvable');
    }
  }

  const [updated] = await db('tickets')
    .where({ id })
    .update({
      assigned_to: admin_id,
      updated_at: db.fn.now()
    })
    .returning('*');

  res.json({
    success: true,
    message: 'Ticket assigné avec succès',
    data: updated
  });
});

/**
 * @desc    Reply to ticket
 * @route   POST /api/admin/tickets/:id/reply
 * @access  Private/Admin
 */
const replyToTicket = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { message, attachments } = req.body;

  const ticket = await db('tickets')
    .where({ id })
    .whereNull('deleted_at')
    .first();

  if (!ticket) {
    throw commonErrors.notFound('Ticket introuvable');
  }

  if (!message || message.trim().length === 0) {
    throw commonErrors.badRequest('Le message est requis');
  }

  const [reply] = await db('ticket_messages')
    .insert({
      ticket_id: id,
      user_id: req.user.id,
      message: message.trim(),
      message_type: 'agent_response',
      attachments: attachments ? JSON.stringify(attachments) : JSON.stringify([]),
      is_internal: false,
      is_public: true
    })
    .returning('*');

  // Mettre à jour le ticket (et marquer la première réponse)
  const updateData = {
    status: ticket.status === 'open' ? 'in_progress' : ticket.status,
    updated_at: db.fn.now()
  };
  if (!ticket.first_response_at) {
    updateData.first_response_at = db.fn.now();
    const createdAt = new Date(ticket.created_at);
    if (!isNaN(createdAt.getTime())) {
      updateData.first_response_time = Math.floor((Date.now() - createdAt.getTime()) / (1000 * 60));
    }
  }
  await db('tickets')
    .where({ id })
    .update(updateData);

  res.status(201).json({
    success: true,
    message: 'Réponse envoyée avec succès',
    data: reply
  });
});

/**
 * @desc    Get ticket statistics
 * @route   GET /api/admin/tickets/stats
 * @access  Private/Admin
 */
const getTicketStats = asyncHandler(async (req, res) => {
  const [
    totalTickets,
    openTickets,
    inProgressTickets,
    resolvedTickets,
    avgResponseTime
  ] = await Promise.all([
    db('tickets').count('* as count').first(),
    db('tickets').where({ status: 'open' }).count('* as count').first(),
    db('tickets').where({ status: 'in_progress' }).count('* as count').first(),
    db('tickets').where({ status: 'resolved' }).count('* as count').first(),
    db('tickets')
      .whereNotNull('resolved_at')
      .select(db.raw('AVG(EXTRACT(EPOCH FROM (resolved_at - created_at))/3600) as hours'))
      .first()
  ]);

  // Tickets par catégorie
  const byCategory = await db('tickets')
    .select('category')
    .count('* as count')
    
    .groupBy('category');

  res.json({
    success: true,
    data: {
      overview: {
        total: parseInt(totalTickets.count),
        open: parseInt(openTickets.count),
        inProgress: parseInt(inProgressTickets.count),
        resolved: parseInt(resolvedTickets.count),
        avgResponseTimeHours: parseFloat(avgResponseTime.avg || 0).toFixed(2)
      },
      byCategory: byCategory.map(c => ({
        category: c.category,
        count: parseInt(c.count)
      }))
    }
  });
});

module.exports = {
  getTickets,
  getTicketDetails,
  updateTicketStatus,
  assignTicket,
  replyToTicket,
  getTicketStats
};


