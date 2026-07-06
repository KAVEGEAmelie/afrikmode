const express = require('express');
const router = express.Router();
const db = require('../config/database');
const { requireAuth } = require('../middleware/auth');
const { successResponse } = require('../utils/responseHandler');
const AppError = require('../utils/AppError');
const emailService = require('../services/emailService');

/**
 * PUBLIC VENDOR REQUEST ROUTES
 * Base path: /api/vendor-requests
 *
 * Routes publiques pour soumettre une demande vendeur
 */

/**
 * POST /api/vendor-requests
 * Soumettre une demande pour devenir vendeur
 * @access Private (require auth but not vendor role)
 */
router.post('/', requireAuth, async (req, res, next) => {
  try {
    const userId = req.user.id;
    const {
      business_name,
      business_type,
      tax_id,
      registration_number,
      business_address,
      contact_email,
      contact_phone,
      website,
      description,
      documents
    } = req.body;

    // Validation des champs requis
    if (!business_name || !business_type || !contact_email || !contact_phone) {
      throw new AppError('Champs requis manquants: business_name, business_type, contact_email, contact_phone', 400);
    }

    // Vérifier si l'utilisateur a déjà une demande en cours
    const existingRequest = await db('vendor_requests')
      .where('user_id', userId)
      .whereIn('status', ['pending', 'info_requested'])
      .first();

    if (existingRequest) {
      throw new AppError('Vous avez déjà une demande en cours de traitement', 400);
    }

    // Vérifier si l'utilisateur est déjà vendeur
    const user = await db('users').where('id', userId).first();
    if (user.role === 'vendor' || user.role === 'admin') {
      throw new AppError('Vous êtes déjà vendeur ou administrateur', 400);
    }

    // Vérifier si l'email est vérifié
    if (!user.email_verified) {
      throw new AppError('Veuillez vérifier votre email avant de soumettre une demande vendeur', 400);
    }

    // Créer la demande vendeur
    const [requestId] = await db('vendor_requests').insert({
      user_id: userId,
      business_name,
      business_type,
      tax_id,
      registration_number,
      business_address: business_address ? JSON.stringify(business_address) : null,
      contact_email,
      contact_phone,
      website,
      description,
      documents: documents ? JSON.stringify(documents) : null,
      status: 'pending',
      created_at: db.fn.now(),
      updated_at: db.fn.now()
    });

    // Récupérer la demande créée
    const newRequest = await db('vendor_requests').where('id', requestId).first();

    // Envoyer email de confirmation à l'utilisateur
    try {
      await emailService.sendVendorRequestConfirmationEmail(user, newRequest);
    } catch (emailError) {
      console.error('Failed to send vendor request confirmation email:', emailError);
    }

    // Notifier les admins (optionnel)
    try {
      const admins = await db('users').where('role', 'admin').select('email', 'first_name', 'last_name');
      for (const admin of admins) {
        await emailService.sendNewVendorRequestNotificationEmail(admin, newRequest);
      }
    } catch (emailError) {
      console.error('Failed to send admin notification emails:', emailError);
    }

    successResponse(res, {
      request_id: requestId,
      status: 'pending',
      message: 'Demande soumise avec succès'
    }, 'Votre demande a été soumise avec succès. Vous recevrez une notification par email une fois qu\'elle sera examinée.', 201);

  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/vendor-requests/my-request
 * Récupérer la demande vendeur de l'utilisateur connecté
 * @access Private
 */
router.get('/my-request', requireAuth, async (req, res, next) => {
  try {
    const userId = req.user.id;

    const request = await db('vendor_requests')
      .where('user_id', userId)
      .orderBy('created_at', 'desc')
      .first();

    if (!request) {
      return successResponse(res, null, 'Aucune demande trouvée');
    }

    // Parse JSON fields
    request.documents = request.documents ? JSON.parse(request.documents) : null;
    request.business_address = request.business_address ? JSON.parse(request.business_address) : null;

    successResponse(res, { request }, 'Demande récupérée avec succès');
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/vendor-requests/status
 * Vérifier le statut de la demande vendeur
 * @access Private
 */
router.get('/status', requireAuth, async (req, res, next) => {
  try {
    const userId = req.user.id;

    const request = await db('vendor_requests')
      .where('user_id', userId)
      .orderBy('created_at', 'desc')
      .first();

    if (!request) {
      return successResponse(res, {
        has_request: false,
        can_apply: true,
        status: null
      }, 'Aucune demande en cours');
    }

    successResponse(res, {
      has_request: true,
      can_apply: !['pending', 'info_requested'].includes(request.status),
      status: request.status,
      request_id: request.id,
      submitted_at: request.created_at,
      rejection_reason: request.rejection_reason,
      additional_info_message: request.additional_info_message
    }, 'Statut récupéré avec succès');

  } catch (error) {
    next(error);
  }
});

/**
 * PUT /api/vendor-requests/:id/update
 * Mettre à jour une demande vendeur (si info_requested)
 * @access Private
 */
router.put('/:id/update', requireAuth, async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const {
      business_name,
      business_type,
      tax_id,
      registration_number,
      business_address,
      contact_email,
      contact_phone,
      website,
      description,
      documents,
      additional_message
    } = req.body;

    // Vérifier que la demande appartient à l'utilisateur
    const request = await db('vendor_requests')
      .where('id', id)
      .where('user_id', userId)
      .first();

    if (!request) {
      throw new AppError('Demande non trouvée', 404);
    }

    // Vérifier que le statut permet la modification
    if (request.status !== 'info_requested') {
      throw new AppError('Vous ne pouvez modifier que les demandes nécessitant des informations supplémentaires', 400);
    }

    // Mettre à jour la demande
    const updateData = {
      updated_at: db.fn.now(),
      status: 'pending' // Remet en pending après modification
    };

    if (business_name) updateData.business_name = business_name;
    if (business_type) updateData.business_type = business_type;
    if (tax_id) updateData.tax_id = tax_id;
    if (registration_number) updateData.registration_number = registration_number;
    if (business_address) updateData.business_address = JSON.stringify(business_address);
    if (contact_email) updateData.contact_email = contact_email;
    if (contact_phone) updateData.contact_phone = contact_phone;
    if (website) updateData.website = website;
    if (description) updateData.description = description;
    if (documents) updateData.documents = JSON.stringify(documents);
    if (additional_message) updateData.additional_info_response = additional_message;

    await db('vendor_requests')
      .where('id', id)
      .update(updateData);

    // Récupérer la demande mise à jour
    const updatedRequest = await db('vendor_requests').where('id', id).first();

    // Notifier les admins
    try {
      const admins = await db('users').where('role', 'admin').select('email', 'first_name', 'last_name');
      for (const admin of admins) {
        await emailService.sendVendorRequestUpdatedNotificationEmail(admin, updatedRequest);
      }
    } catch (emailError) {
      console.error('Failed to send admin notification emails:', emailError);
    }

    successResponse(res, {
      request_id: id,
      status: 'pending'
    }, 'Demande mise à jour avec succès');

  } catch (error) {
    next(error);
  }
});

module.exports = router;
