/**
 * Contrôleur pour la gestion marketing des vendeurs
 * Permet aux vendeurs de créer et gérer leurs promotions
 */

const db = require('../config/database');
const { validationResult } = require('express-validator');
const { v4: uuidv4 } = require('uuid');

/**
 * ============================================================
 * CAMPAIGNS (CAMPAGNES MARKETING)
 * ============================================================
 */

/**
 * Récupérer les campagnes marketing du vendeur
 */
async function getCampaigns(req, res) {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const vendorId = req.user.id;

    // Récupérer le store_id du vendeur
    const store = await db('stores')
      .where({ owner_id: vendorId })
      .first();

    if (!store) {
      return res.status(404).json({
        success: false,
        message: 'Boutique non trouvée'
      });
    }

    // Query de base
    let query = db('vendor_promotions')
      .where({ store_id: store.id })
      .orderBy('created_at', 'desc');

    // Filtrer par statut si fourni
    if (status) {
      query = query.where({ status });
    }

    // Pagination
    const offset = (page - 1) * limit;
    const [campaigns, total] = await Promise.all([
      query.clone().limit(limit).offset(offset),
      query.clone().count('* as count').first()
    ]);

    // Ajouter le compteur d'utilisations pour chaque campagne
    const campaignsWithUsage = await Promise.all(
      campaigns.map(async (campaign) => {
        const usage = await db('promotion_usage')
          .where({ promotion_id: campaign.id })
          .count('* as count')
          .first();

        return {
          ...campaign,
          usage_count: parseInt(usage.count, 10)
        };
      })
    );

    res.json({
      success: true,
      data: {
        campaigns: campaignsWithUsage,
        pagination: {
          page: parseInt(page, 10),
          limit: parseInt(limit, 10),
          total: parseInt(total.count, 10),
          totalPages: Math.ceil(total.count / limit)
        }
      }
    });

  } catch (error) {
    console.error('Erreur lors de la récupération des campagnes:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de la récupération des campagnes',
      error: error.message
    });
  }
}

/**
 * Créer une nouvelle campagne marketing
 */
async function createCampaign(req, res) {
  try {
    // Validation
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Erreurs de validation',
        errors: errors.array()
      });
    }

    const vendorId = req.user.id;
    const {
      name,
      type,
      value,
      code,
      description,
      start_date,
      end_date,
      usage_limit,
      min_purchase,
      products,
      categories
    } = req.body;

    // Récupérer le store_id du vendeur
    const store = await db('stores')
      .where({ owner_id: vendorId })
      .first();

    if (!store) {
      return res.status(404).json({
        success: false,
        message: 'Boutique non trouvée'
      });
    }

    // Vérifier si le code existe déjà (s'il y en a un)
    if (code) {
      const existingCode = await db('vendor_promotions')
        .where({ code, store_id: store.id })
        .first();

      if (existingCode) {
        return res.status(400).json({
          success: false,
          message: 'Ce code promo existe déjà'
        });
      }
    }

    // Déterminer le statut
    const now = new Date();
    const startDate = new Date(start_date);
    const endDate = new Date(end_date);
    
    let status = 'scheduled';
    if (now >= startDate && now <= endDate) {
      status = 'active';
    } else if (now > endDate) {
      status = 'expired';
    }

    // Créer la campagne
    const campaignId = uuidv4();
    const campaign = {
      id: campaignId,
      store_id: store.id,
      name,
      type,
      value: value || 0,
      discount: value || 0, // Alias pour compatibilité
      code: code || null,
      description: description || null,
      status,
      start_date: start_date,
      end_date: end_date,
      usage_limit: usage_limit || null,
      min_purchase: min_purchase || 0,
      products: products ? JSON.stringify(products) : null,
      categories: categories ? JSON.stringify(categories) : null,
      created_at: db.fn.now(),
      updated_at: db.fn.now()
    };

    await db('vendor_promotions').insert(campaign);

    // Récupérer la campagne créée avec le compteur d'utilisation
    const createdCampaign = await db('vendor_promotions')
      .where({ id: campaignId })
      .first();

    res.status(201).json({
      success: true,
      message: 'Campagne créée avec succès',
      data: {
        ...createdCampaign,
        usage_count: 0
      }
    });

  } catch (error) {
    console.error('Erreur lors de la création de la campagne:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de la création de la campagne',
      error: error.message
    });
  }
}

/**
 * Récupérer une campagne spécifique
 */
async function getCampaignById(req, res) {
  try {
    const { id } = req.params;
    const vendorId = req.user.id;

    // Récupérer le store_id du vendeur
    const store = await db('stores')
      .where({ owner_id: vendorId })
      .first();

    if (!store) {
      return res.status(404).json({
        success: false,
        message: 'Boutique non trouvée'
      });
    }

    // Récupérer la campagne
    const campaign = await db('vendor_promotions')
      .where({ id, store_id: store.id })
      .first();

    if (!campaign) {
      return res.status(404).json({
        success: false,
        message: 'Campagne non trouvée'
      });
    }

    // Récupérer les statistiques d'utilisation
    const usage = await db('promotion_usage')
      .where({ promotion_id: id })
      .count('* as count')
      .first();

    res.json({
      success: true,
      data: {
        ...campaign,
        usage_count: parseInt(usage.count, 10)
      }
    });

  } catch (error) {
    console.error('Erreur lors de la récupération de la campagne:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de la récupération de la campagne',
      error: error.message
    });
  }
}

/**
 * Mettre à jour une campagne
 */
async function updateCampaign(req, res) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Erreurs de validation',
        errors: errors.array()
      });
    }

    const { id } = req.params;
    const vendorId = req.user.id;

    // Récupérer le store_id du vendeur
    const store = await db('stores')
      .where({ owner_id: vendorId })
      .first();

    if (!store) {
      return res.status(404).json({
        success: false,
        message: 'Boutique non trouvée'
      });
    }

    // Vérifier que la campagne existe et appartient au vendeur
    const campaign = await db('vendor_promotions')
      .where({ id, store_id: store.id })
      .first();

    if (!campaign) {
      return res.status(404).json({
        success: false,
        message: 'Campagne non trouvée'
      });
    }

    // Préparer les données de mise à jour
    const updateData = {
      ...req.body,
      updated_at: db.fn.now()
    };

    // Supprimer les champs non modifiables
    delete updateData.id;
    delete updateData.store_id;
    delete updateData.created_at;

    // Mettre à jour
    await db('vendor_promotions')
      .where({ id })
      .update(updateData);

    // Récupérer la campagne mise à jour
    const updatedCampaign = await db('vendor_promotions')
      .where({ id })
      .first();

    res.json({
      success: true,
      message: 'Campagne mise à jour avec succès',
      data: updatedCampaign
    });

  } catch (error) {
    console.error('Erreur lors de la mise à jour de la campagne:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de la mise à jour de la campagne',
      error: error.message
    });
  }
}

/**
 * Activer/Désactiver une campagne
 */
async function toggleCampaignStatus(req, res) {
  try {
    const { id } = req.params;
    const vendorId = req.user.id;

    // Récupérer le store_id du vendeur
    const store = await db('stores')
      .where({ owner_id: vendorId })
      .first();

    if (!store) {
      return res.status(404).json({
        success: false,
        message: 'Boutique non trouvée'
      });
    }

    // Récupérer la campagne
    const campaign = await db('vendor_promotions')
      .where({ id, store_id: store.id })
      .first();

    if (!campaign) {
      return res.status(404).json({
        success: false,
        message: 'Campagne non trouvée'
      });
    }

    // Basculer le statut
    const newStatus = campaign.status === 'active' ? 'paused' : 'active';

    await db('vendor_promotions')
      .where({ id })
      .update({
        status: newStatus,
        updated_at: db.fn.now()
      });

    res.json({
      success: true,
      message: `Campagne ${newStatus === 'active' ? 'activée' : 'mise en pause'} avec succès`,
      data: { status: newStatus }
    });

  } catch (error) {
    console.error('Erreur lors du changement de statut:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur lors du changement de statut',
      error: error.message
    });
  }
}

/**
 * Supprimer une campagne
 */
async function deleteCampaign(req, res) {
  try {
    const { id } = req.params;
    const vendorId = req.user.id;

    // Récupérer le store_id du vendeur
    const store = await db('stores')
      .where({ owner_id: vendorId })
      .first();

    if (!store) {
      return res.status(404).json({
        success: false,
        message: 'Boutique non trouvée'
      });
    }

    // Vérifier que la campagne existe et appartient au vendeur
    const campaign = await db('vendor_promotions')
      .where({ id, store_id: store.id })
      .first();

    if (!campaign) {
      return res.status(404).json({
        success: false,
        message: 'Campagne non trouvée'
      });
    }

    // Supprimer (soft delete recommandé en production)
    await db('vendor_promotions')
      .where({ id })
      .update({
        deleted_at: db.fn.now(),
        updated_at: db.fn.now()
      });

    res.json({
      success: true,
      message: 'Campagne supprimée avec succès'
    });

  } catch (error) {
    console.error('Erreur lors de la suppression de la campagne:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de la suppression de la campagne',
      error: error.message
    });
  }
}

/**
 * Obtenir les statistiques d'une campagne
 */
async function getCampaignStats(req, res) {
  try {
    const { id } = req.params;
    const vendorId = req.user.id;

    // Récupérer le store_id du vendeur
    const store = await db('stores')
      .where({ owner_id: vendorId })
      .first();

    if (!store) {
      return res.status(404).json({
        success: false,
        message: 'Boutique non trouvée'
      });
    }

    // Vérifier que la campagne existe
    const campaign = await db('vendor_promotions')
      .where({ id, store_id: store.id })
      .first();

    if (!campaign) {
      return res.status(404).json({
        success: false,
        message: 'Campagne non trouvée'
      });
    }

    // Récupérer les statistiques
    const stats = await db('promotion_usage')
      .where({ promotion_id: id })
      .select(
        db.raw('COUNT(*) as total_uses'),
        db.raw('COUNT(DISTINCT user_id) as unique_users'),
        db.raw('SUM(discount_amount) as total_discount')
      )
      .first();

    res.json({
      success: true,
      data: {
        campaign: campaign.name,
        total_uses: parseInt(stats.total_uses, 10) || 0,
        unique_users: parseInt(stats.unique_users, 10) || 0,
        total_discount: parseFloat(stats.total_discount) || 0,
        usage_limit: campaign.usage_limit,
        remaining_uses: campaign.usage_limit 
          ? Math.max(0, campaign.usage_limit - parseInt(stats.total_uses, 10))
          : null
      }
    });

  } catch (error) {
    console.error('Erreur lors de la récupération des statistiques:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de la récupération des statistiques',
      error: error.message
    });
  }
}

/**
 * ============================================================
 * COUPONS (CODES PROMO)
 * ============================================================
 */

/**
 * Récupérer les coupons du vendeur
 */
async function getCoupons(req, res) {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const vendorId = req.user.id;

    // Récupérer le store_id du vendeur
    const store = await db('stores')
      .where({ owner_id: vendorId })
      .first();

    if (!store) {
      return res.status(404).json({
        success: false,
        message: 'Boutique non trouvée'
      });
    }

    // Query de base - filtrer par code non null pour distinguer les coupons des autres promos
    let query = db('vendor_promotions')
      .where({ store_id: store.id })
      .whereNotNull('code')
      .orderBy('created_at', 'desc');

    // Filtrer par statut si fourni
    if (status) {
      query = query.where({ status });
    }

    // Pagination
    const offset = (page - 1) * limit;
    const [coupons, total] = await Promise.all([
      query.clone().limit(limit).offset(offset),
      query.clone().count('* as count').first()
    ]);

    res.json({
      success: true,
      data: {
        coupons,
        pagination: {
          page: parseInt(page, 10),
          limit: parseInt(limit, 10),
          total: parseInt(total.count, 10),
          totalPages: Math.ceil(total.count / limit)
        }
      }
    });

  } catch (error) {
    console.error('Erreur lors de la récupération des coupons:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de la récupération des coupons',
      error: error.message
    });
  }
}

/**
 * Créer un nouveau coupon
 */
async function createCoupon(req, res) {
  try {
    // Validation
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Erreurs de validation',
        errors: errors.array()
      });
    }

    const vendorId = req.user.id;
    const {
      name,
      code,
      type,
      value,
      description,
      start_date,
      end_date,
      usage_limit,
      min_purchase
    } = req.body;

    // Récupérer le store_id du vendeur
    const store = await db('stores')
      .where({ owner_id: vendorId })
      .first();

    if (!store) {
      return res.status(404).json({
        success: false,
        message: 'Boutique non trouvée'
      });
    }

    // Vérifier si le code existe déjà
    const existingCode = await db('vendor_promotions')
      .where({ code, store_id: store.id })
      .first();

    if (existingCode) {
      return res.status(400).json({
        success: false,
        message: 'Ce code promo existe déjà'
      });
    }

    // Déterminer le statut
    const now = new Date();
    const startDate = new Date(start_date);
    const endDate = new Date(end_date);
    
    let status = 'scheduled';
    if (now >= startDate && now <= endDate) {
      status = 'active';
    } else if (now > endDate) {
      status = 'expired';
    }

    // Créer le coupon
    const couponId = uuidv4();
    const coupon = {
      id: couponId,
      store_id: store.id,
      name,
      type,
      value,
      discount: value, // Alias pour compatibilité
      code,
      description: description || null,
      status,
      start_date,
      end_date,
      usage_limit: usage_limit || null,
      min_purchase: min_purchase || 0,
      created_at: db.fn.now(),
      updated_at: db.fn.now()
    };

    await db('vendor_promotions').insert(coupon);

    // Récupérer le coupon créé
    const createdCoupon = await db('vendor_promotions')
      .where({ id: couponId })
      .first();

    res.status(201).json({
      success: true,
      message: 'Coupon créé avec succès',
      data: createdCoupon
    });

  } catch (error) {
    console.error('Erreur lors de la création du coupon:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de la création du coupon',
      error: error.message
    });
  }
}

/**
 * Activer/Désactiver un coupon
 */
async function toggleCouponStatus(req, res) {
  try {
    const { id } = req.params;
    const vendorId = req.user.id;

    // Récupérer le store_id du vendeur
    const store = await db('stores')
      .where({ owner_id: vendorId })
      .first();

    if (!store) {
      return res.status(404).json({
        success: false,
        message: 'Boutique non trouvée'
      });
    }

    // Récupérer le coupon
    const coupon = await db('vendor_promotions')
      .where({ id, store_id: store.id })
      .whereNotNull('code')
      .first();

    if (!coupon) {
      return res.status(404).json({
        success: false,
        message: 'Coupon non trouvé'
      });
    }

    // Basculer le statut
    const newStatus = coupon.status === 'active' ? 'paused' : 'active';

    await db('vendor_promotions')
      .where({ id })
      .update({
        status: newStatus,
        updated_at: db.fn.now()
      });

    res.json({
      success: true,
      message: `Coupon ${newStatus === 'active' ? 'activé' : 'mis en pause'} avec succès`,
      data: { status: newStatus }
    });

  } catch (error) {
    console.error('Erreur lors du changement de statut du coupon:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur lors du changement de statut',
      error: error.message
    });
  }
}

/**
 * Supprimer un coupon
 */
async function deleteCoupon(req, res) {
  try {
    const { id } = req.params;
    const vendorId = req.user.id;

    // Récupérer le store_id du vendeur
    const store = await db('stores')
      .where({ owner_id: vendorId })
      .first();

    if (!store) {
      return res.status(404).json({
        success: false,
        message: 'Boutique non trouvée'
      });
    }

    // Vérifier que le coupon existe et appartient au vendeur
    const coupon = await db('vendor_promotions')
      .where({ id, store_id: store.id })
      .whereNotNull('code')
      .first();

    if (!coupon) {
      return res.status(404).json({
        success: false,
        message: 'Coupon non trouvé'
      });
    }

    // Supprimer (soft delete)
    await db('vendor_promotions')
      .where({ id })
      .update({
        deleted_at: db.fn.now(),
        updated_at: db.fn.now()
      });

    res.json({
      success: true,
      message: 'Coupon supprimé avec succès'
    });

  } catch (error) {
    console.error('Erreur lors de la suppression du coupon:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de la suppression du coupon',
      error: error.message
    });
  }
}

/**
 * ============================================================
 * STATISTIQUES GLOBALES
 * ============================================================
 */

/**
 * Obtenir les statistiques marketing globales du vendeur
 */
async function getMarketingStats(req, res) {
  try {
    const vendorId = req.user.id;

    // Récupérer le store_id du vendeur
    const store = await db('stores')
      .where({ owner_id: vendorId })
      .first();

    if (!store) {
      return res.status(404).json({
        success: false,
        message: 'Boutique non trouvée'
      });
    }

    // Nombre de promotions actives
    const activePromotions = await db('vendor_promotions')
      .where({ store_id: store.id, status: 'active' })
      .whereNull('deleted_at')
      .count('* as count')
      .first();

    // Total des utilisations
    const totalUses = await db('promotion_usage as pu')
      .join('vendor_promotions as vp', 'pu.promotion_id', 'vp.id')
      .where({ 'vp.store_id': store.id })
      .whereNull('vp.deleted_at')
      .count('* as count')
      .first();

    // Revenus générés par les promotions
    const revenue = await db('promotion_usage as pu')
      .join('vendor_promotions as vp', 'pu.promotion_id', 'vp.id')
      .join('orders as o', 'pu.order_id', 'o.id')
      .where({ 'vp.store_id': store.id })
      .whereNull('vp.deleted_at')
      .whereIn('o.status', ['confirmed', 'processing', 'shipped', 'delivered'])
      .sum('o.total_amount as total')
      .first();

    // Taux de conversion (estimé)
    const totalOrders = await db('orders')
      .where({ store_id: store.id })
      .whereIn('status', ['confirmed', 'processing', 'shipped', 'delivered'])
      .count('* as count')
      .first();

    const ordersWithPromo = await db('promotion_usage as pu')
      .join('vendor_promotions as vp', 'pu.promotion_id', 'vp.id')
      .where({ 'vp.store_id': store.id })
      .whereNull('vp.deleted_at')
      .countDistinct('pu.order_id as count')
      .first();

    const conversionRate = totalOrders.count > 0
      ? ((ordersWithPromo.count / totalOrders.count) * 100).toFixed(2)
      : 0;

    res.json({
      success: true,
      data: {
        activePromotions: parseInt(activePromotions.count, 10) || 0,
        totalUses: parseInt(totalUses.count, 10) || 0,
        revenueFromPromos: parseFloat(revenue.total) || 0,
        conversionRate: parseFloat(conversionRate)
      }
    });

  } catch (error) {
    console.error('Erreur lors de la récupération des statistiques:', error);
    res.status(500).json({
      success: false,
      message: 'Erreur serveur lors de la récupération des statistiques',
      error: error.message
    });
  }
}

module.exports = {
  // Campaigns
  getCampaigns,
  createCampaign,
  getCampaignById,
  updateCampaign,
  toggleCampaignStatus,
  deleteCampaign,
  getCampaignStats,

  // Coupons
  getCoupons,
  createCoupon,
  toggleCouponStatus,
  deleteCoupon,

  // Stats
  getMarketingStats
};
