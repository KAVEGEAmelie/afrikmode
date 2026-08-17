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
    const rows = await query
      .orderBy('created_at', 'desc')
      .limit(limit)
      .offset(offset)
      .select('*');

    // Aliases attendus par le frontend
    const campaigns = rows.map((c) => ({
      ...c,
      content: c.content_html,
      recipient_count: c.total_recipients || 0,
      open_rate: c.sent_count > 0 ? Math.round((c.opened_count / c.sent_count) * 100) : 0,
      click_rate: c.sent_count > 0 ? Math.round((c.clicked_count / c.sent_count) * 100) : 0
    }));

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
    const { name, subject, content, type, template_id, scheduled_at } = req.body;

    if (!name || !subject || !content) {
      throw new AppError('Nom, sujet et contenu sont obligatoires', 400);
    }

    const [campaign] = await db('email_campaigns')
      .insert({
        created_by: vendorId,
        name,
        subject,
        content_html: content,
        type: type || 'newsletter',
        template_id: template_id || null,
        scheduled_at: scheduled_at || null,
        status: scheduled_at ? 'scheduled' : 'draft',
        created_at: db.fn.now(),
        updated_at: db.fn.now()
      })
      .returning('*');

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

    const { name, subject, content, type, template_id, scheduled_at, status } = req.body;
    const updateData = { updated_at: db.fn.now() };
    if (name !== undefined) updateData.name = name;
    if (subject !== undefined) updateData.subject = subject;
    if (content !== undefined) updateData.content_html = content;
    if (type !== undefined) updateData.type = type;
    if (template_id !== undefined) updateData.template_id = template_id;
    if (scheduled_at !== undefined) updateData.scheduled_at = scheduled_at;
    if (status !== undefined) updateData.status = status;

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

    // Destinataires : tous les clients ayant commandé chez ce vendeur
    const subscribers = await db('orders as o')
      .join('order_items as oi', 'o.id', 'oi.order_id')
      .join('products as p', 'oi.product_id', 'p.id')
      .join('stores as s', 'p.store_id', 's.id')
      .join('users as u', 'o.customer_id', 'u.id')
      .where('s.owner_id', vendorId)
      .whereNotNull('u.email')
      .distinct('u.email', 'u.first_name', 'u.last_name');

    // Update campaign status to 'sending'
    await db('email_campaigns')
      .where('id', id)
      .update({
        status: 'sending',
        sent_at: db.fn.now(),
        total_recipients: subscribers.length
      });

    // Préparer les emails pour la queue
    const store = await db('stores').where('owner_id', vendorId).first();
    const storeName = store?.name || 'AfrikMode';

    const wrapInTemplate = (html) => `
      <div style="margin:0;padding:0;background:#f4f1ec;font-family:'Segoe UI',Arial,sans-serif;">
        <div style="max-width:600px;margin:0 auto;padding:24px 16px;">
          <div style="background:linear-gradient(135deg,#8b2e2e,#6b1f1f);border-radius:14px 14px 0 0;padding:28px 24px;text-align:center;">
            <div style="color:#fff;font-size:24px;font-weight:800;letter-spacing:1px;">${storeName}</div>
            <div style="color:rgba(255,255,255,0.85);font-size:13px;margin-top:4px;">sur AfrikMode — la mode africaine authentique</div>
          </div>
          <div style="background:#ffffff;padding:32px 28px;color:#333;font-size:15px;line-height:1.7;">
            ${html}
          </div>
          <div style="background:#ffffff;border-top:1px solid #eee;border-radius:0 0 14px 14px;padding:18px 24px;text-align:center;">
            <div style="color:#8b2e2e;font-weight:700;font-size:14px;">AfrikMode</div>
            <div style="color:#9ca3af;font-size:12px;margin-top:6px;">
              Vous recevez cet email car vous êtes client(e) de ${storeName}.<br>
              © ${new Date().getFullYear()} AfrikMode — Tous droits réservés
            </div>
          </div>
        </div>
      </div>`;

    const emails = subscribers.map(subscriber => {
      const personalize = (text) => (text || '')
        .replace(/{{\s*first_name\s*}}/g, subscriber.first_name || '')
        .replace(/{{\s*last_name\s*}}/g, subscriber.last_name || '');
      // Salutation automatique avec le prénom du client
      const greeting = `<p style="margin:0 0 14px 0;font-weight:600;">Bonjour${subscriber.first_name ? ' ' + subscriber.first_name : ''},</p>`;
      return {
        to: subscriber.email,
        subject: personalize(campaign.subject),
        html: wrapInTemplate(greeting + personalize(campaign.content_html)),
        priority: 5 // Priorité moyenne pour campagnes
      };
    });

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
    const { page = 1, limit = 50 } = req.query;

    // Les abonnés = les clients ayant déjà commandé dans la boutique du vendeur
    const customers = await db('orders as o')
      .join('order_items as oi', 'o.id', 'oi.order_id')
      .join('products as p', 'oi.product_id', 'p.id')
      .join('stores as s', 'p.store_id', 's.id')
      .join('users as u', 'o.customer_id', 'u.id')
      .where('s.owner_id', vendorId)
      .whereNotNull('u.email')
      .groupBy('u.id', 'u.email', 'u.first_name', 'u.last_name')
      .select(
        'u.id', 'u.email', 'u.first_name', 'u.last_name',
        db.raw('MIN(o.created_at) as subscribed_at'),
        db.raw('COUNT(DISTINCT o.id) as orders_count')
      )
      .orderBy('subscribed_at', 'desc');

    const subscribers = customers.map((c) => ({
      id: c.id,
      email: c.email,
      first_name: c.first_name,
      last_name: c.last_name,
      status: 'subscribed',
      source: 'boutique',
      subscribed_at: c.subscribed_at,
      orders_count: parseInt(c.orders_count) || 0,
      total_emails: 0,
      open_rate: 0,
      click_rate: 0
    }));

    successResponse(res, {
      subscribers,
      pagination: { page: parseInt(page), limit: parseInt(limit), total: subscribers.length, pages: 1 }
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
