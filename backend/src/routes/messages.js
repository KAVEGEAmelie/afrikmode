const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const messageController = require('../controllers/messageController');
const { requireAuth } = require('../middleware/auth');

// Configuration Multer pour les pièces jointes
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../../uploads/temp'));
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB max
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|pdf|doc|docx/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Type de fichier non autorisé'));
    }
  }
});

// Toutes les routes nécessitent une authentification

/**
 * @route   POST /api/messages/conversations
 * @desc    Démarrer une nouvelle conversation avec un vendeur
 * @access  Private
 */
router.post('/conversations', requireAuth, messageController.startConversation);

/**
 * @route   GET /api/messages/conversations
 * @desc    Récupérer toutes les conversations de l'utilisateur
 * @access  Private
 */
router.get('/conversations', requireAuth, messageController.getConversations);

/**
 * @route   GET /api/messages/conversations/:id/details
 * @desc    Récupérer les détails d'une conversation
 * @access  Private
 */
router.get('/conversations/:id/details', requireAuth, messageController.getConversationDetails);

/**
 * @route   GET /api/messages/conversations/:id
 * @desc    Récupérer les messages d'une conversation
 * @access  Private
 */
router.get('/conversations/:id', requireAuth, messageController.getConversationMessages);

/**
 * @route   POST /api/messages/conversations/:id/send
 * @desc    Envoyer un message dans une conversation
 * @access  Private
 */
router.post('/conversations/:id/send', requireAuth, upload.array('attachments', 5), messageController.sendMessage);

/**
 * @route   PATCH|PUT /api/messages/conversations/:id/close
 * @desc    Fermer une conversation
 * @access  Private
 */
router.patch('/conversations/:id/close', requireAuth, messageController.closeConversation);
router.put('/conversations/:id/close', requireAuth, messageController.closeConversation);

/**
 * @route   PATCH|PUT /api/messages/conversations/:id/archive
 * @desc    Archiver une conversation
 * @access  Private
 */
router.patch('/conversations/:id/archive', requireAuth, messageController.archiveConversation);
router.put('/conversations/:id/archive', requireAuth, messageController.archiveConversation);

/**
 * @route   DELETE /api/messages/conversations/:id
 * @desc    Supprimer (archiver) une conversation
 * @access  Private
 */
router.delete('/conversations/:id', requireAuth, messageController.deleteConversation);

/**
 * @route   GET /api/messages/unread-count
 * @desc    Récupérer le nombre de messages non lus
 * @access  Private
 */
router.get('/unread-count', requireAuth, messageController.getUnreadCount);

module.exports = router;
