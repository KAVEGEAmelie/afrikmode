const express = require('express');
const router = express.Router();
const { requireAuth, requireVendorRole } = require('../../middleware/auth');
const vendorVariantsController = require('../../controllers/vendor/vendorVariantsController');
const { imageUpload } = require('../../middleware/upload');

/**
 * VENDOR VARIANTS ROUTES
 * Base path: /api/vendor/products/:productId/variants
 *
 * All routes require authentication and vendor role
 */

// Apply authentication middleware to all routes
router.use(requireAuth);
router.use(requireVendorRole);

// Get all variants for a product
router.get('/products/:productId/variants', vendorVariantsController.getProductVariants);

// Get a single variant
router.get('/variants/:variantId', vendorVariantsController.getVariant);

// Create a new variant
router.post('/products/:productId/variants', vendorVariantsController.createVariant);

// Update a variant
router.put('/variants/:variantId', vendorVariantsController.updateVariant);

// Delete a variant
router.delete('/variants/:variantId', vendorVariantsController.deleteVariant);

// Update variant stock
router.patch('/variants/:variantId/stock', vendorVariantsController.updateVariantStock);

// Upload images for a variant
router.post(
  '/variants/:variantId/images',
  imageUpload.array('variant_images', 5),
  vendorVariantsController.uploadVariantImages
);

// Get variant analytics
router.get('/variants/:variantId/analytics', vendorVariantsController.getVariantAnalytics);

module.exports = router;
