const express = require('express');
const router = express.Router();
const vendorApplicationController = require('../controllers/vendorApplicationController');
const authMiddleware = require('../middleware/auth');

/**
 * Routes publiques/utilisateur authentifié
 */

// Soumettre une candidature vendeur
router.post('/apply', 
  authMiddleware.requireAuth, 
  vendorApplicationController.createVendorApplication
);

// Récupérer le statut de sa candidature
router.get('/application/status', 
  authMiddleware.requireAuth, 
  vendorApplicationController.getMyApplicationStatus
);

/**
 * Routes admin uniquement
 */

// Récupérer toutes les candidatures (avec filtres)
router.get('/admin/applications', 
  authMiddleware.requireAuth, 
  authMiddleware.requireRole(['admin']), 
  vendorApplicationController.getAllApplications
);

// Récupérer une candidature spécifique
router.get('/admin/applications/:id', 
  authMiddleware.requireAuth, 
  authMiddleware.requireRole(['admin']), 
  vendorApplicationController.getApplicationById
);

// Approuver une candidature
router.put('/admin/applications/:id/approve', 
  authMiddleware.requireAuth, 
  authMiddleware.requireRole(['admin']), 
  vendorApplicationController.approveApplication
);

// Rejeter une candidature
router.put('/admin/applications/:id/reject', 
  authMiddleware.requireAuth, 
  authMiddleware.requireRole(['admin']), 
  vendorApplicationController.rejectApplication
);

module.exports = router;
