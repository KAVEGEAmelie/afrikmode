const db = require('../config/database');
const { paginate } = require('../config/database');
const { asyncHandler, commonErrors } = require('../middleware/errorHandler');
const { normalizeImagePath, getImageUrl } = require('../utils/imageHelper');

/**
 * Démarrer une nouvelle conversation avec un vendeur
 * POST /api/messages/conversations
 */
const startConversation = asyncHandler(async (req, res) => {
  const { vendorId, productId, message } = req.body;
  const customerId = req.user.id;

  console.log('[startConversation] Request:', { customerId, vendorId, productId, messageLen: message?.length });

  // Si pas de vendorId ni message, on retourne juste un message d'erreur
  // Pour lister les conversations, utiliser GET /api/messages/conversations
  if (!vendorId || !message) {
    return res.status(400).json({
      success: false,
      message: 'Pour lister les conversations, utilisez GET /api/messages/conversations. Pour créer une conversation, envoyez vendorId et message.'
    });
  }

  // Vérifier que le vendeur existe
  const vendor = await db('users')
    .where({ id: vendorId })
    .where('role', 'vendor')
    .first();

  console.log('[startConversation] Vendor found:', !!vendor);

  if (!vendor) {
    throw commonErrors.notFound('Vendeur introuvable');
  }

  // Vérifier qu'on ne peut pas se contacter soi-même
  if (customerId === vendorId) {
    throw commonErrors.badRequest('Vous ne pouvez pas démarrer une conversation avec vous-même');
  }

  // Vérifier si une conversation existe déjà
  let conversation = await db('conversations')
    .where({ customer_id: customerId, vendor_id: vendorId })
    .where(function() {
      if (productId) {
        this.where('product_id', productId);
      } else {
        this.whereNull('product_id');
      }
    })
    .first();

  // Si la conversation existe, vérifier son statut
  if (conversation) {
    // Réactiver si elle était fermée
    if (conversation.status === 'closed' || conversation.status === 'archived') {
      await db('conversations')
        .where({ id: conversation.id })
        .update({
          status: 'active',
          updated_at: db.fn.now()
        });
    }
  } else {
    // Créer une nouvelle conversation
    const [result] = await db('conversations').insert({
      customer_id: customerId,
      vendor_id: vendorId,
      product_id: productId || null,
      status: 'active',
      last_message_at: db.fn.now(),
      created_at: db.fn.now()
    }).returning('id');

    // Extraire l'ID de l'objet retourné
    const conversationId = result.id || result;

    conversation = await db('conversations')
      .where({ id: conversationId })
      .first();
  }

  // Envoyer le premier message
  await db('messages').insert({
    conversation_id: conversation.id,
    sender_id: customerId,
    sender_type: 'customer',
    content: message,
    created_at: db.fn.now()
  });

  // Récupérer la conversation complète avec les infos
  const fullConversation = await getConversationDetailsHelper(conversation.id, customerId);

  res.status(201).json({
    success: true,
    message: 'Conversation créée avec succès',
    data: fullConversation
  });
});

/**
 * Récupérer toutes les conversations de l'utilisateur
 * GET /api/messages/conversations
 */
const getConversations = asyncHandler(async (req, res) => {
  const userId = req.user.id;
  const { status = 'active', page = 1, limit = 20 } = req.query;

  try {
    let query = db('conversations as c')
      .select([
        'c.*',
        // Info vendeur
        'v.first_name as vendor_first_name',
        'v.last_name as vendor_last_name',
        'v.avatar_url as vendor_avatar',
        'v.email as vendor_email',
        // Info customer
        'cust.first_name as customer_first_name',
        'cust.last_name as customer_last_name',
        'cust.avatar_url as customer_avatar',
        'cust.email as customer_email',
        // Info produit (optionnel)
        'p.name as product_name',
        'p.images as product_images',
        'p.slug as product_slug'
      ])
      .leftJoin('users as v', 'c.vendor_id', 'v.id')
      .leftJoin('users as cust', 'c.customer_id', 'cust.id')
      .leftJoin('products as p', 'c.product_id', 'p.id')
      .where(function() {
        this.where('c.customer_id', userId)
          .orWhere('c.vendor_id', userId);
      })
      .orderByRaw('c.last_message_at DESC NULLS LAST, c.created_at DESC');

    // Filtre par statut
    if (status) {
      query = query.where('c.status', status);
    }

    const result = await paginate(query, page, limit);

    res.json({
      success: true,
      data: result.data.map(conv => {
        const isCustomer = conv.customer_id === userId;
        const otherParty = isCustomer ? {
          id: conv.vendor_id,
          firstName: conv.vendor_first_name || '',
          lastName: conv.vendor_last_name || '',
          name: `${conv.vendor_first_name || ''} ${conv.vendor_last_name || ''}`.trim(),
          avatar: conv.vendor_avatar || null,
          email: conv.vendor_email || ''
        } : {
          id: conv.customer_id,
          firstName: conv.customer_first_name || '',
          lastName: conv.customer_last_name || '',
          name: `${conv.customer_first_name || ''} ${conv.customer_last_name || ''}`.trim(),
          avatar: conv.customer_avatar || null,
          email: conv.customer_email || ''
        };

        return {
          id: conv.id,
          subject: conv.subject || 'Conversation',
          status: conv.status,
          priority: conv.priority || 'normal',
          tags: conv.tags ? (typeof conv.tags === 'string' ? JSON.parse(conv.tags) : conv.tags) : [],

          // IDs
          buyer_id: conv.customer_id,
          seller_id: conv.vendor_id,
          customer_id: conv.customer_id,
          vendor_id: conv.vendor_id,
          product_id: conv.product_id,

          // Noms et avatars
          buyer_name: `${conv.customer_first_name || ''} ${conv.customer_last_name || ''}`.trim(),
          seller_name: `${conv.vendor_first_name || ''} ${conv.vendor_last_name || ''}`.trim(),
          buyer_avatar: conv.customer_avatar,
          seller_avatar: conv.vendor_avatar,

          // Autre participant (pour affichage)
          otherParty,

          // Métadonnées
          unread_count: isCustomer ? conv.customer_unread_count : conv.vendor_unread_count,
          unreadCount: isCustomer ? conv.customer_unread_count : conv.vendor_unread_count,
          last_message_at: (conv.last_message_at || conv.created_at) ? new Date(conv.last_message_at || conv.created_at).toISOString() : null,
          lastMessageAt: (conv.last_message_at || conv.created_at) ? new Date(conv.last_message_at || conv.created_at).toISOString() : null,
          created_at: conv.created_at ? new Date(conv.created_at).toISOString() : null,
          last_message: conv.last_message_preview || '',
          lastMessagePreview: conv.last_message_preview || '',

          // Objets détaillés
          vendor: {
            id: conv.vendor_id,
            firstName: conv.vendor_first_name || '',
            lastName: conv.vendor_last_name || '',
            avatar: conv.vendor_avatar || null,
            email: conv.vendor_email || ''
          },
          customer: {
            id: conv.customer_id,
            firstName: conv.customer_first_name || '',
            lastName: conv.customer_last_name || '',
            avatar: conv.customer_avatar || null,
            email: conv.customer_email || ''
          },
          product: conv.product_id ? {
            id: conv.product_id,
            name: conv.product_name || '',
            image: (() => {
              if (!conv.product_images) return null;
              const images = typeof conv.product_images === 'string' ? JSON.parse(conv.product_images) : conv.product_images;
              const firstImage = Array.isArray(images) && images.length > 0 ? images[0] : null;
              return firstImage ? getImageUrl(firstImage) : null;
            })(),
            slug: conv.product_slug || ''
          } : null,

          product_name: conv.product_name,
          product_image: (() => {
            if (!conv.product_images) return null;
            const images = typeof conv.product_images === 'string' ? JSON.parse(conv.product_images) : conv.product_images;
            const firstImage = Array.isArray(images) && images.length > 0 ? images[0] : null;
            return firstImage ? getImageUrl(firstImage) : null;
          })(),

          created_at: conv.created_at,
          createdAt: conv.created_at
        };
      }),
      pagination: result.pagination
    });
  } catch (error) {
    console.error('❌ Erreur getConversations:', error);
    // Si la table n'existe pas, retourner un tableau vide au lieu d'une erreur
    if (error.message && error.message.includes('does not exist')) {
      return res.json({
        success: true,
        data: [],
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: 0,
          pages: 0
        }
      });
    }
    throw error; // Re-lancer l'erreur pour qu'elle soit gérée par asyncHandler
  }
});

/**
 * Récupérer les messages d'une conversation
 * GET /api/messages/conversations/:id
 */
const getConversationMessages = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;
  const { page = 1, limit = 50 } = req.query;

  // Vérifier l'accès à la conversation
  const conversation = await db('conversations')
    .where({ id })
    .where(function() {
      this.where('customer_id', userId)
        .orWhere('vendor_id', userId);
    })
    .first();

  if (!conversation) {
    throw commonErrors.notFound('Conversation introuvable');
  }

  // Récupérer les messages
  let query = db('messages as m')
    .select([
      'm.*',
      'u.first_name',
      'u.last_name',
      'u.avatar_url as avatar'
    ])
    .join('users as u', 'm.sender_id', 'u.id')
    .where('m.conversation_id', id)
    .orderBy('m.created_at', 'asc');

  const result = await paginate(query, page, limit);

  // Marquer les messages du vendeur comme lus
  await db('messages')
    .where('conversation_id', id)
    .where('sender_type', 'vendor')
    .where('is_read', false)
    .update({
      is_read: true,
      read_at: db.fn.now()
    });

  // Réinitialiser le compteur non lu
  await db('conversations')
    .where({ id })
    .update({ customer_unread_count: 0 });

  res.json({
    success: true,
    data: result.data.map(msg => ({
      id: msg.id,
      conversation_id: msg.conversation_id,
      sender_id: msg.sender_id,
      sender_type: msg.sender_type,
      content: msg.content,
      message: msg.content,
      message_type: msg.message_type,
      messageType: msg.message_type,
      attachments: msg.attachments && typeof msg.attachments === 'string' && msg.attachments.trim() !== '' ? JSON.parse(msg.attachments) : [],
      is_read: msg.is_read,
      isRead: msg.is_read,
      read_at: msg.read_at,
      readAt: msg.read_at,
      created_at: msg.created_at,
      createdAt: msg.created_at,
      sender: {
        id: msg.sender_id,
        type: msg.sender_type,
        firstName: msg.first_name,
        lastName: msg.last_name,
        avatar: msg.avatar
      }
    })),
    pagination: result.pagination
  });
});

/**
 * Envoyer un message dans une conversation
 * POST /api/messages/conversations/:id/send
 */
const sendMessage = asyncHandler(async (req, res) => {
  const { id } = req.params;
  // Supporter à la fois 'content' (JSON) et 'message' (FormData)
  const messageContent = req.body.content || req.body.message;
  const attachments = req.files ? req.files.map(f => f.path) : (req.body.attachments || []);
  const userId = req.user.id;

  console.log('📩 Envoi message:', { messageContent, hasFiles: !!req.files, filesCount: req.files?.length });

  if (!messageContent || messageContent.trim() === '') {
    throw commonErrors.badRequest('Message vide');
  }
  
  const content = messageContent;

  // Vérifier l'accès - Permettre au customer OU au vendor de cette conversation
  const conversation = await db('conversations')
    .where({ id })
    .where(function() {
      this.where('customer_id', userId)
        .orWhere('vendor_id', userId);
    })
    .first();

  if (!conversation) {
    throw commonErrors.notFound('Conversation introuvable');
  }
  
  // Déterminer le type d'expéditeur
  const senderType = conversation.customer_id === userId ? 'customer' : 'vendor';

  // Vérifier que la conversation n'est pas fermée
  if (conversation.status === 'closed') {
    throw commonErrors.badRequest('Cette conversation est fermée');
  }

  // Envoyer le message
  const [messageIdObj] = await db('messages').insert({
    conversation_id: id,
    sender_id: userId,
    sender_type: senderType,
    content: content.trim(),
    attachments: JSON.stringify(attachments),
    created_at: db.fn.now()
  }).returning('id');

  // Extraire l'ID (qui peut être un objet {id: "..."} ou directement un string)
  const messageId = typeof messageIdObj === 'object' ? messageIdObj.id : messageIdObj;

  // Mettre à jour last_message_at dans la conversation
  await db('conversations')
    .where({ id })
    .update({
      last_message_at: db.fn.now(),
      last_message_preview: content.trim().substring(0, 100)
    });

  const message = await db('messages as m')
    .select([
      'm.*',
      'u.first_name',
      'u.last_name',
      'u.avatar_url as avatar'
    ])
    .join('users as u', 'm.sender_id', 'u.id')
    .where('m.id', messageId)
    .first();

  // Parser les attachments de manière sécurisée
  let parsedAttachments = [];
  if (message.attachments) {
    try {
      parsedAttachments = typeof message.attachments === 'string' 
        ? JSON.parse(message.attachments) 
        : message.attachments;
    } catch (e) {
      console.warn('⚠️ Erreur parsing attachments:', e.message);
      parsedAttachments = [];
    }
  }

  res.status(201).json({
    success: true,
    message: 'Message envoyé',
    data: {
      id: message.id,
      content: message.content,
      messageType: message.message_type,
      attachments: parsedAttachments,
      sender: {
        id: message.sender_id,
        type: message.sender_type,
        firstName: message.first_name,
        lastName: message.last_name,
        avatar: message.avatar
      },
      createdAt: message.created_at
    }
  });
});

/**
 * Fermer une conversation
 * PATCH /api/messages/conversations/:id/close
 */
const closeConversation = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;

  const conversation = await db('conversations')
    .where({ id })
    .where(function() {
      this.where('customer_id', userId)
        .orWhere('vendor_id', userId);
    })
    .first();

  if (!conversation) {
    throw commonErrors.notFound('Conversation introuvable');
  }

  await db('conversations')
    .where({ id })
    .update({
      status: 'closed',
      updated_at: db.fn.now()
    });

  res.json({
    success: true,
    message: 'Conversation fermée'
  });
});

/**
 * Archiver une conversation
 * PATCH|PUT /api/messages/conversations/:id/archive
 */
const archiveConversation = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;

  const conversation = await db('conversations')
    .where({ id })
    .where(function() {
      this.where('customer_id', userId)
        .orWhere('vendor_id', userId);
    })
    .first();

  if (!conversation) {
    throw commonErrors.notFound('Conversation introuvable');
  }

  await db('conversations')
    .where({ id })
    .update({
      status: 'archived',
      updated_at: db.fn.now()
    });

  res.json({
    success: true,
    message: 'Conversation archivée avec succès'
  });
});

/**
 * Supprimer une conversation
 * DELETE /api/messages/conversations/:id
 */
const deleteConversation = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;

  const conversation = await db('conversations')
    .where({ id })
    .where(function() {
      this.where('customer_id', userId)
        .orWhere('vendor_id', userId);
    })
    .first();

  if (!conversation) {
    throw commonErrors.notFound('Conversation introuvable');
  }

  // Supprimer les messages de la conversation
  await db('messages')
    .where({ conversation_id: id })
    .delete();

  // Supprimer la conversation
  await db('conversations')
    .where({ id })
    .delete();

  res.json({
    success: true,
    message: 'Conversation supprimée'
  });
});

/**
 * Récupérer le nombre de messages non lus
 * GET /api/messages/unread-count
 */
const getUnreadCount = asyncHandler(async (req, res) => {
  const userId = req.user.id;

  const [{ total }] = await db('conversations')
    .sum('customer_unread_count as total')
    .where('customer_id', userId)
    .where('status', 'active');

  res.json({
    success: true,
    data: {
      unreadCount: parseInt(total) || 0
    }
  });
});

/**
 * Récupérer les détails d'une conversation
 * GET /api/messages/conversations/:id/details
 */
const getConversationDetailsRoute = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;

  // Vérifier l'accès à la conversation
  const conversation = await db('conversations')
    .where({ id })
    .where(function() {
      this.where('customer_id', userId)
        .orWhere('vendor_id', userId);
    })
    .first();

  if (!conversation) {
    throw commonErrors.notFound('Conversation introuvable');
  }

  const details = await getConversationDetailsHelper(id, userId);

  res.json({
    success: true,
    data: details
  });
});

async function getConversationDetailsHelper(conversationId, userId) {
  try {
    const conversation = await db('conversations as c')
      .select([
        'c.*',
        'v.first_name as vendor_first_name',
        'v.last_name as vendor_last_name',
        'v.avatar_url as vendor_avatar',
        'v.email as vendor_email',
        'cust.first_name as customer_first_name',
        'cust.last_name as customer_last_name',
        'cust.avatar_url as customer_avatar',
        'cust.email as customer_email',
        's.name as store_name',
        's.logo_url as store_logo',
        's.id as store_id',
        'p.name as product_name',
        'p.images as product_images',
        'p.slug as product_slug'
      ])
      .leftJoin('users as v', 'c.vendor_id', 'v.id')
      .leftJoin('users as cust', 'c.customer_id', 'cust.id')
      .leftJoin('stores as s', 'c.vendor_id', 's.owner_id')
      .leftJoin('products as p', 'c.product_id', 'p.id')
      .where('c.id', conversationId)
      .first();

    if (!conversation) {
      throw new Error(`Conversation ${conversationId} not found after creation`);
    }

    // Safe JSON parsing helper
    const safeJsonParse = (val, defaultVal = []) => {
      if (!val) return defaultVal;
      if (typeof val !== 'string') return val;
      try {
        return JSON.parse(val);
      } catch (e) {
        console.warn('⚠️ JSON parse error:', e.message);
        return defaultVal;
      }
    };

    // Safe image URL extraction
    const extractProductImage = (images) => {
      try {
        if (!images) return null;
        const imageArray = Array.isArray(images) ? images : safeJsonParse(images, []);
        const firstImage = Array.isArray(imageArray) && imageArray.length > 0 ? imageArray[0] : null;
        return firstImage ? getImageUrl(firstImage) : null;
      } catch (e) {
        console.warn('⚠️ Image extraction error:', e.message);
        return null;
      }
    };

    return {
      id: conversation.id,
      subject: conversation.subject || 'Conversation',
      status: conversation.status,
      priority: conversation.priority,
      tags: safeJsonParse(conversation.tags, []),

      // IDs compatibles avec le frontend
      buyer_id: conversation.customer_id,
      seller_id: conversation.vendor_id,
      customer_id: conversation.customer_id,
      vendor_id: conversation.vendor_id,
      product_id: conversation.product_id,

      // Noms pour le frontend
      buyer_name: `${conversation.customer_first_name || ''} ${conversation.customer_last_name || ''}`.trim(),
      seller_name: `${conversation.vendor_first_name || ''} ${conversation.vendor_last_name || ''}`.trim(),
      buyer_avatar: conversation.customer_avatar,
      seller_avatar: conversation.vendor_avatar,

      // Détails produit
      product_name: conversation.product_name,
      product_image: extractProductImage(conversation.product_images),
      product_slug: conversation.product_slug,

      // Objets détaillés (pour compatibilité)
      vendor: {
        id: conversation.vendor_id,
        firstName: conversation.vendor_first_name,
        lastName: conversation.vendor_last_name,
        avatar: conversation.vendor_avatar,
        email: conversation.vendor_email
      },
      customer: {
        id: conversation.customer_id,
        firstName: conversation.customer_first_name,
        lastName: conversation.customer_last_name,
        avatar: conversation.customer_avatar,
        email: conversation.customer_email
      },
      product: conversation.product_id ? {
        id: conversation.product_id,
        name: conversation.product_name,
        image: extractProductImage(conversation.product_images),
        slug: conversation.product_slug
      } : null,

      // Métadonnées
      unread_count: conversation.customer_unread_count,
      unreadCount: conversation.customer_unread_count,
      last_message_at: conversation.last_message_at,
      lastMessageAt: conversation.last_message_at,
      created_at: conversation.created_at,
      createdAt: conversation.created_at
    };
  } catch (error) {
    console.error('❌ Error in getConversationDetailsHelper:', error.message);
    throw error;
  }
}

module.exports = {
  startConversation,
  getConversations,
  getConversationDetails: getConversationDetailsRoute,
  getConversationMessages,
  sendMessage,
  closeConversation,
  archiveConversation,
  deleteConversation,
  getUnreadCount
};
