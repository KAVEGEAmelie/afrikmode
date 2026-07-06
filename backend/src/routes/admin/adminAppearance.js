const express = require('express');
const router = express.Router();
const adminAppearanceController = require('../../controllers/admin/adminAppearanceController');
const { requireAuth, requireAdminRole } = require('../../middleware/auth');
const { uploadLocal } = require('../../services/uploadService');

// All routes require authentication and admin role
router.use(requireAuth);
router.use(requireAdminRole);

/**
 * @swagger
 * /api/admin/appearance/settings:
 *   get:
 *     tags: [Admin - Appearance]
 *     summary: Get all appearance settings
 *     security:
 *       - bearerAuth: []
 */
router.get('/settings', adminAppearanceController.getAppearanceSettings);

/**
 * @swagger
 * /api/admin/appearance/settings:
 *   put:
 *     tags: [Admin - Appearance]
 *     summary: Bulk update settings
 *     security:
 *       - bearerAuth: []
 */
router.put('/settings', adminAppearanceController.bulkUpdateSettings);

/**
 * @swagger
 * /api/admin/appearance/settings/{key}:
 *   put:
 *     tags: [Admin - Appearance]
 *     summary: Update a single setting
 *     security:
 *       - bearerAuth: []
 */
router.put('/settings/:key', adminAppearanceController.updateSetting);

/**
 * @swagger
 * /api/admin/appearance/upload/{type}:
 *   post:
 *     tags: [Admin - Appearance]
 *     summary: Upload logo/favicon/image
 *     security:
 *       - bearerAuth: []
 */
router.post('/upload/:type', uploadLocal.single('file'), adminAppearanceController.uploadFile);

/**
 * @swagger
 * /api/admin/appearance/reset:
 *   post:
 *     tags: [Admin - Appearance]
 *     summary: Reset settings to defaults
 *     security:
 *       - bearerAuth: []
 */
router.post('/reset', adminAppearanceController.resetToDefaults);

module.exports = router;
