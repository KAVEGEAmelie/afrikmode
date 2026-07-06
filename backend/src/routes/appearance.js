const express = require('express');
const router = express.Router();
const adminAppearanceController = require('../controllers/admin/adminAppearanceController');

/**
 * PUBLIC APPEARANCE ROUTES
 * These endpoints provide appearance settings to the frontend
 */

/**
 * @swagger
 * /api/appearance/public:
 *   get:
 *     tags: [Appearance]
 *     summary: Get public appearance settings
 */
router.get('/public', adminAppearanceController.getPublicSettings);

module.exports = router;
