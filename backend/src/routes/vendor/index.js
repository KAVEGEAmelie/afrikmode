const express = require('express');
const router = express.Router();
const { requireAuth } = require('../../middleware/auth');
const db = require('../../config/database');

// Import all vendor routes
const vendorDashboardRoutes = require('./vendorDashboard');
const vendorProductRoutes = require('./vendorProducts');
const vendorVariantsRoutes = require('./vendorVariants');
const vendorOrderRoutes = require('./vendorOrders');
const vendorFinanceRoutes = require('./vendorFinances');
const vendorAnalyticsRoutes = require('./vendorAnalytics');
const vendorMarketingRoutes = require('./vendorMarketing');
const vendorMessageRoutes = require('./vendorMessages');
const vendorReviewRoutes = require('./vendorReviews');
const vendorInventoryRoutes = require('./vendorInventory');
const vendorShippingRoutes = require('./vendorShipping');
const vendorLoyaltyRoutes = require('./vendorLoyalty');
const vendorEmailMarketingRoutes = require('./vendorEmailMarketing');
const vendorSettingsRoutes = require('./vendorSettings');
const vendorCashPaymentController = require('../../controllers/vendor/vendorCashPaymentController');

/**
 * VENDOR SPACE ROUTES
 * Base path: /api/vendor
 * 
 * All routes require authentication and vendor role
 */

/**
 * GET /api/vendor/eligibility
 * Vérifier l'éligibilité d'un utilisateur à devenir vendeur
 */
router.get('/eligibility', requireAuth, async (req, res) => {
  try {
    const userId = req.user.id;

    // Récupérer les informations de l'utilisateur
    const user = await db('users')
      .where({ id: userId })
      .first();

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Utilisateur non trouvé'
      });
    }

    // Log pour débogage
    console.log('🔍 Vérification éligibilité vendeur:', {
      userId,
      email: user.email,
      role: user.role,
      email_verified: user.email_verified,
      status: user.status
    });

    // Vérifier si l'utilisateur a déjà une boutique
    const existingStore = await db('stores')
      .where({ owner_id: userId })
      .first();

    // Initialiser l'éligibilité
    let eligible = true;
    let reason = null;
    let message = 'Vous êtes éligible pour devenir vendeur';

    // Vérifications d'éligibilité
    if (!user.email_verified) {
      eligible = false;
      reason = 'email_not_verified';
      message = 'Vous devez vérifier votre email avant de devenir vendeur';
    }

    if (user.status !== 'active') {
      eligible = false;
      reason = 'account_incomplete';
      message = 'Votre compte n\'est pas actif. Veuillez contacter le support.';
    }

    if (user.role === 'admin') {
      eligible = false;
      reason = 'account_incomplete';
      message = 'Les administrateurs ne peuvent pas devenir vendeurs';
    }

    if (existingStore && eligible) {
      const storeStatus = String(existingStore.status || '').toLowerCase();
      const reapplyAllowedStatuses = ['suspended', 'rejected', 'closed'];

      if (reapplyAllowedStatuses.includes(storeStatus)) {
        eligible = true;
        reason = null;
        message = 'Des informations complémentaires ont été demandées. Vous pouvez soumettre une nouvelle candidature.';
      } else {
        eligible = false;
        reason = 'existing_store';
        message = storeStatus === 'pending'
          ? 'Vous avez déjà une candidature de boutique en attente d\'examen'
          : 'Vous avez déjà une boutique active';
      }
    }

    // Construire la réponse
    const response = {
      eligible,
      message,
      user: {
        email_verified: user.email_verified,
        phone_verified: user.phone_verified,
        role: user.role,
        status: user.status
      }
    };

    // Ajouter reason si non éligible
    if (!eligible && reason) {
      response.reason = reason;
    }

    // Ajouter les infos de boutique si existante
    if (existingStore) {
      response.store = {
        id: existingStore.id,
        name: existingStore.name,
        status: existingStore.status,
        slug: existingStore.slug
      };
    }

    res.json({
      success: true,
      data: response
    });

  } catch (error) {
    console.error('❌ Erreur lors de la vérification d\'éligibilité:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur lors de la vérification d\'éligibilité'
    });
  }
});

// Dashboard & Statistics
router.use('/dashboard', vendorDashboardRoutes);

// Product Management
router.use('/products', vendorProductRoutes);

// Product Variants Management
router.use('/', vendorVariantsRoutes);

// Order Management
router.use('/orders', vendorOrderRoutes);

// Financial Management
router.use('/finances', vendorFinanceRoutes);

// Analytics & Reports
router.use('/analytics', vendorAnalyticsRoutes);

// Marketing & Promotions
router.use('/marketing', vendorMarketingRoutes);

// Customer Messages
router.use('/messages', vendorMessageRoutes);

// Reviews & Ratings
router.use('/reviews', vendorReviewRoutes);

// Inventory Management
router.use('/inventory', vendorInventoryRoutes);

// Shipping Configuration
router.use('/shipping', vendorShippingRoutes);

// Loyalty Program
router.use('/loyalty', vendorLoyaltyRoutes);

// Email Marketing
router.use('/email-marketing', vendorEmailMarketingRoutes);

// Vendor Settings
router.use('/settings', vendorSettingsRoutes);

// Routes pour paiement à la livraison (Cash on Delivery)
router.post('/orders/:id/collect-cash', requireAuth, vendorCashPaymentController.collectCashPayment);
router.post('/obligations/:orderId/remit', requireAuth, vendorCashPaymentController.remitCommission);
router.get('/obligations', requireAuth, vendorCashPaymentController.getPendingObligations);
router.get('/cash-summary', requireAuth, vendorCashPaymentController.getCashSummary);

/**
 * GET /api/vendor/profile
 * Récupérer le profil du vendeur
 */
router.get('/profile', requireAuth, async (req, res, next) => {
  try {
    const userId = req.user.id;

    // Récupérer l'utilisateur
    const user = await db('users')
      .select([
        'id',
        'first_name',
        'last_name',
        'email',
        'phone',
        'avatar_url',
        'bio',
        'address',
        'city',
        'postal_code',
        'country',
        'role',
        'status',
        'email_verified',
        'created_at',
        'updated_at'
      ])
      .where({ id: userId })
      .whereNull('deleted_at')
      .first();

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'Utilisateur non trouvé'
      });
    }

    // Récupérer les boutiques du vendeur
    const stores = await db('stores')
      .select([
        'id',
        'name',
        'slug',
        'logo_url',
        'status',
        'is_verified',
        'business_type',
        'tax_number as tax_id',
        'business_registration_number as registration_number'
      ])
      .where({ owner_id: userId })
      .whereNull('deleted_at')
      .orderBy('created_at', 'desc');

    // Récupérer les informations d'entreprise de la première boutique active
    let companyInfo = null;
    const activeStore = stores.find(s => s.status === 'active') || stores[0];
    if (activeStore) {
      companyInfo = {
        name: activeStore.name,
        taxId: activeStore.tax_id || '',
        registrationNumber: activeStore.registration_number || ''
      };
    }

    // Formater la réponse selon l'interface VendorProfile
    const profile = {
      id: user.id,
      user_id: user.id,
      first_name: user.first_name || '',
      last_name: user.last_name || '',
      email: user.email || '',
      phone: user.phone || '',
      avatar: user.avatar_url || null,
      bio: user.bio || '',
      role: user.role || 'vendor',
      status: user.status || 'active',
      address: {
        street: user.address || '',
        city: user.city || '',
        zipCode: user.postal_code || '',
        country: user.country || ''
      },
      companyInfo: companyInfo || {
        name: '',
        taxId: '',
        registrationNumber: ''
      },
      stores: stores.map(store => ({
        id: store.id,
        name: store.name,
        slug: store.slug,
        logo_url: store.logo_url,
        status: store.status,
        is_verified: store.is_verified
      })),
      created_at: user.created_at ? new Date(user.created_at).toISOString() : new Date().toISOString(),
      updated_at: user.updated_at ? new Date(user.updated_at).toISOString() : new Date().toISOString()
    };

    res.json({
      success: true,
      data: profile
    });

  } catch (error) {
    console.error('❌ Erreur lors de la récupération du profil vendor:', error);
    next(error);
  }
});

/**
 * PUT /api/vendor/profile
 * Mettre à jour le profil du vendeur
 */
router.put('/profile', requireAuth, async (req, res, next) => {
  try {
    const userId = req.user.id;
    const {
      first_name,
      last_name,
      phone,
      bio,
      address,
      city,
      state,
      postal_code,
      country
    } = req.body;

    // Mettre à jour l'utilisateur
    const updateData = {};
    if (first_name !== undefined) updateData.first_name = first_name;
    if (last_name !== undefined) updateData.last_name = last_name;
    if (phone !== undefined) updateData.phone = phone;
    if (bio !== undefined) updateData.bio = bio;
    if (address !== undefined) updateData.address = address;
    if (city !== undefined) updateData.city = city;
    if (state !== undefined) updateData.state = state;
    if (postal_code !== undefined) updateData.postal_code = postal_code;
    if (country !== undefined) updateData.country = country;
    updateData.updated_at = db.raw('NOW()');

    await db('users')
      .where({ id: userId })
      .update(updateData);

    // Récupérer le profil mis à jour
    const updatedUser = await db('users')
      .where({ id: userId })
      .first();

    res.json({
      success: true,
      message: 'Profil mis à jour avec succès',
      data: {
        id: updatedUser.id,
        first_name: updatedUser.first_name,
        last_name: updatedUser.last_name,
        email: updatedUser.email,
        phone: updatedUser.phone,
        bio: updatedUser.bio,
        address: {
          street: updatedUser.address || '',
          city: updatedUser.city || '',
          zipCode: updatedUser.postal_code || '',
          country: updatedUser.country || ''
        }
      }
    });

  } catch (error) {
    console.error('❌ Erreur lors de la mise à jour du profil vendor:', error);
    next(error);
  }
});

module.exports = router;



