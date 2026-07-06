const db = require('../../config/database');
const { successResponse } = require('../../utils/responseHandler');
const { AppError } = require('../../utils/AppError');
const nodemailer = require('nodemailer');
const { addBulkEmailsToQueue } = require('../../services/emailQueueService');

async function hasEmailSubscribersTable() {
  return db.schema.hasTable('email_subscribers');
}

/**
 * @desc    Get email campaigns
 * @route   GET /api/vendor/email-marketing/campaigns
 * @access  Private/Vendor
 */
exports.getCampaigns = async (req, res, next) => {
  try {
    const vendorId = req.user.vendorId || req.user.id;
    const { page = 1, limit = 20, status } = req.query;
    const offset = (page - 1) * limit;

    let query = db('email_campaigns')
      .where('created_by', vendorId);

    if (status) query = query.where('status', status);

    const [{ count: total }] = await query.clone().count('* as count');
    const campaigns = await query
      .orderBy('created_at', 'desc')
      .limit(limit)
      .offset(offset)
      .select('*');

    successResponse(res, {
      campaigns,
      pagination: { page: parseInt(page), limit: parseInt(limit), total: parseInt(total), pages: Math.ceil(total / limit) }
    }, 'Email campaigns retrieved successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create email campaign
 * @route   POST /api/vendor/email-marketing/campaigns
 * @access  Private/Vendor
 */
exports.createCampaign = async (req, res, next) => {
  try {
    const vendorId = req.user.vendorId || req.user.id;
    const { name, subject, content, template_id, target_audience, scheduled_at } = req.body;

    const [campaignId] = await db('email_campaigns').insert({
      created_by: vendorId,
      name,
      subject,
      content,
      template_id,
      target_audience: JSON.stringify(target_audience),
      scheduled_at,
      status: scheduled_at ? 'scheduled' : 'draft',
      created_at: db.fn.now()
    });

    const campaign = await db('email_campaigns').where('id', campaignId).first();
    successResponse(res, { campaign }, 'Email campaign created successfully', 201);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update email campaign
 * @route   PUT /api/vendor/email-marketing/campaigns/:id
 * @access  Private/Vendor
 */
exports.updateCampaign = async (req, res, next) => {
  try {
    const vendorId = req.user.vendorId || req.user.id;
    const { id } = req.params;

    const campaign = await db('email_campaigns')
      .where('id', id)
      .where('created_by', vendorId)
      .first();

    if (!campaign) throw new AppError('Campaign not found', 404);

    if (campaign.status === 'sent') {
      throw new AppError('Cannot update a campaign that has already been sent', 400);
    }

    const { target_audience, ...otherData } = req.body;
    const updateData = { ...otherData, updated_at: db.fn.now() };
    if (target_audience) updateData.target_audience = JSON.stringify(target_audience);

    await db('email_campaigns').where('id', id).update(updateData);

    const updated = await db('email_campaigns').where('id', id).first();
    successResponse(res, { campaign: updated }, 'Campaign updated successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete email campaign
 * @route   DELETE /api/vendor/email-marketing/campaigns/:id
 * @access  Private/Vendor
 */
exports.deleteCampaign = async (req, res, next) => {
  try {
    const vendorId = req.user.vendorId || req.user.id;
    const { id } = req.params;

    const campaign = await db('email_campaigns')
      .where('id', id)
      .where('created_by', vendorId)
      .first();

    if (!campaign) throw new AppError('Campaign not found', 404);

    await db('email_campaigns').where('id', id).delete();
    successResponse(res, null, 'Campaign deleted successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Send email campaign
 * @route   POST /api/vendor/email-marketing/campaigns/:id/send
 * @access  Private/Vendor
 */
exports.sendCampaign = async (req, res, next) => {
  try {
    const vendorId = req.user.vendorId || req.user.id;
    const { id } = req.params;

    const campaign = await db('email_campaigns')
      .where('id', id)
      .where('created_by', vendorId)
      .first();

    if (!campaign) throw new AppError('Campaign not found', 404);

    if (campaign.status === 'sent') {
      throw new AppError('Campaign has already been sent', 400);
    }

    // Get subscribers based on target audience
    const targetAudience = JSON.parse(campaign.target_audience);
    let subscribers = [];

    if (targetAudience.type === 'all_customers') {
      subscribers = await db('orders as o')
        .join('order_items as oi', 'o.id', 'oi.order_id')
        .join('products as p', 'oi.product_id', 'p.id')
        .join('users as u', 'o.customer_id', 'u.id')
        .join('stores as s', 'p.store_id', 's.id')
        .where('s.owner_id', vendorId)
        .where('u.email_opt_in', true)
        .distinct('u.email', 'u.first_name', 'u.last_name')
        .select('u.email', 'u.first_name', 'u.last_name');
    } else if (targetAudience.type === 'segment') {
      const subscribersTableExists = await hasEmailSubscribersTable();

      if (subscribersTableExists) {
        subscribers = await db('email_subscribers')
          .where('created_by', vendorId)
          .where('segment', targetAudience.segment)
          .where('is_subscribed', true)
          .select('email', 'first_name', 'last_name');
      }
    }

    // Update campaign status to 'sending'
    await db('email_campaigns')
      .where('id', id)
      .update({
        status: 'sending',
        sent_at: db.fn.now(),
        recipients_count: subscribers.length
      });

    // Préparer les emails pour la queue
    const emails = subscribers.map(subscriber => ({
      to: subscriber.email,
      subject: campaign.subject,
      html: campaign.content
        .replace('{{first_name}}', subscriber.first_name || '')
        .replace('{{last_name}}', subscriber.last_name || ''),
      priority: 5 // Priorité moyenne pour campagnes
    }));

    // Envoyer les emails en utilisant la queue asynchrone
    if (emails.length > 0) {
      try {
        await addBulkEmailsToQueue(emails);

        // Marquer la campagne comme envoyée après ajout à la queue
        await db('email_campaigns')
          .where('id', id)
          .update({
            status: 'sent',
            sent_count: subscribers.length
          });

        successResponse(res, {
          recipients_count: subscribers.length,
          message: 'Campaign queued successfully. Emails are being sent in background.'
        }, 'Campaign sent successfully');
      } catch (queueError) {
        // En cas d'erreur avec la queue, revenir au statut draft
        await db('email_campaigns')
          .where('id', id)
          .update({ status: 'draft' });

        throw new AppError('Failed to queue emails. Please try again.', 500);
      }
    } else {
      await db('email_campaigns')
        .where('id', id)
        .update({ status: 'sent', sent_count: 0 });

      successResponse(res, {
        recipients_count: 0,
        message: 'No recipients found for this campaign.'
      }, 'Campaign processed but no emails sent');
    }
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get email templates
 * @route   GET /api/vendor/email-marketing/templates
 * @access  Private/Vendor
 */
exports.getTemplates = async (req, res, next) => {
  try {
    const vendorId = req.user.vendorId || req.user.id;

    const templates = await db('email_templates')
      .where(function() {
        this.where('created_by', vendorId).orWhereNull('created_by');
      })
      .orderBy('created_at', 'desc')
      .select('*');

    successResponse(res, { templates }, 'Email templates retrieved successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create email template
 * @route   POST /api/vendor/email-marketing/templates
 * @access  Private/Vendor
 */
exports.createTemplate = async (req, res, next) => {
  try {
    const vendorId = req.user.vendorId || req.user.id;
    const { name, subject, html_content, thumbnail } = req.body;

    const [templateId] = await db('email_templates').insert({
      created_by: vendorId,
      name,
      subject,
      html_content,
      thumbnail,
      created_at: db.fn.now()
    });

    const template = await db('email_templates').where('id', templateId).first();
    successResponse(res, { template }, 'Email template created successfully', 201);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get subscribers
 * @route   GET /api/vendor/email-marketing/subscribers
 * @access  Private/Vendor
 */
exports.getSubscribers = async (req, res, next) => {
  try {
    const vendorId = req.user.vendorId || req.user.id;
    const { page = 1, limit = 50, segment } = req.query;
    const offset = (page - 1) * limit;

    const subscribersTableExists = await hasEmailSubscribersTable();

    if (!subscribersTableExists) {
      return successResponse(res, {
        subscribers: [],
        pagination: { page: parseInt(page), limit: parseInt(limit), total: 0, pages: 0 },
        persistence: 'disabled_table_missing'
      }, 'Subscribers retrieved successfully');
    }

    let query = db('email_subscribers')
      .where('created_by', vendorId);

    if (segment) query = query.where('segment', segment);

    const [{ count: total }] = await query.clone().count('* as count');
    const subscribers = await query
      .orderBy('created_at', 'desc')
      .limit(limit)
      .offset(offset)
      .select('*');

    successResponse(res, {
      subscribers,
      pagination: { page: parseInt(page), limit: parseInt(limit), total: parseInt(total), pages: Math.ceil(total / limit) }
    }, 'Subscribers retrieved successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get email marketing stats
 * @route   GET /api/vendor/email-marketing/stats
 * @access  Private/Vendor
 */
exports.getEmailMarketingStats = async (req, res, next) => {
  try {
    const vendorId = req.user.vendorId || req.user.id;

    const [{ total_campaigns }] = await db('email_campaigns')
      .where('created_by', vendorId)
      .count('* as total_campaigns');

    const [{ sent_campaigns }] = await db('email_campaigns')
      .where('created_by', vendorId)
      .where('status', 'sent')
      .count('* as sent_campaigns');

    let total_subscribers = 0;
    const subscribersTableExists = await hasEmailSubscribersTable();

    if (subscribersTableExists) {
      const [subscriberStats] = await db('email_subscribers')
        .where('created_by', vendorId)
        .where('is_subscribed', true)
        .count('* as total_subscribers');

      total_subscribers = subscriberStats?.total_subscribers || 0;
    }

    const [rates] = await db('email_campaigns')
      .where('created_by', vendorId)
      .where('status', 'sent')
      .select(
        db.raw('AVG(CASE WHEN total_recipients > 0 THEN opened_count::float / total_recipients * 100 ELSE 0 END) as avg_open_rate'),
        db.raw('AVG(CASE WHEN total_recipients > 0 THEN clicked_count::float / total_recipients * 100 ELSE 0 END) as avg_click_rate')
      );

    successResponse(res, {
      total_campaigns: parseInt(total_campaigns) || 0,
      sent_campaigns: parseInt(sent_campaigns) || 0,
      total_subscribers: parseInt(total_subscribers) || 0,
      avg_open_rate: parseFloat(rates?.avg_open_rate) || 0,
      avg_click_rate: parseFloat(rates?.avg_click_rate) || 0
    }, 'Email marketing stats retrieved successfully');
  } catch (error) {
    next(error);
  }
};
