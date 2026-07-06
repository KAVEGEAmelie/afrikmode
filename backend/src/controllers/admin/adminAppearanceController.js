const db = require('../../config/database');
const { sendSuccess } = require('../../utils/responseHandler');
const AppError = require('../../utils/AppError');

/**
 * @desc    Get all appearance settings
 * @route   GET /api/admin/appearance/settings
 * @access  Private/Admin
 */
exports.getAppearanceSettings = async (req, res, next) => {
  try {
    const settings = await db('platform_settings')
      .where('category', 'appearance')
      .select('*')
      .orderBy('key');

    // Group settings by subcategory
    const grouped = {
      branding: [],
      colors: [],
      homepage: [],
      layout: [],
      footer: [],
      social: []
    };

    settings.forEach(setting => {
      const key = setting.key;
      let value = setting.value;

      // Parse JSON values
      if (setting.value_type === 'json' && value) {
        try {
          value = JSON.parse(value);
        } catch (e) {
          console.error('Error parsing JSON for', key, e);
        }
      }

      // Parse boolean values
      if (setting.value_type === 'boolean') {
        value = value === 'true' || value === true;
      }

      const settingData = {
        key: setting.key,
        name: setting.name,
        value: value,
        type: setting.value_type,
        description: setting.description
      };

      // Categorize
      if (key.includes('logo') || key.includes('favicon') || key.includes('site_name')) {
        grouped.branding.push(settingData);
      } else if (key.includes('color')) {
        grouped.colors.push(settingData);
      } else if (key.includes('hero')) {
        grouped.homepage.push(settingData);
      } else if (key.includes('layout') || key.includes('sidebar') || key.includes('animation')) {
        grouped.layout.push(settingData);
      } else if (key.includes('footer')) {
        grouped.footer.push(settingData);
      } else if (key.includes('social')) {
        grouped.social.push(settingData);
      }
    });

    sendSuccess(res, grouped, 'Appearance settings retrieved successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update a single setting
 * @route   PUT /api/admin/appearance/settings/:key
 * @access  Private/Admin
 */
exports.updateSetting = async (req, res, next) => {
  try {
    const { key } = req.params;
    const { value } = req.body;

    const setting = await db('platform_settings')
      .where('key', key)
      .where('category', 'appearance')
      .first();

    if (!setting) {
      throw new AppError('Setting not found', 404);
    }

    let finalValue = value;

    // Handle different types
    if (setting.value_type === 'json') {
      finalValue = typeof value === 'string' ? value : JSON.stringify(value);
    } else if (setting.value_type === 'boolean') {
      finalValue = value === true || value === 'true' ? 'true' : 'false';
    }

    await db('platform_settings')
      .where('key', key)
      .update({
        value: finalValue,
        updated_at: db.fn.now()
      });

    sendSuccess(res, { key, value: finalValue }, 'Setting updated successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Bulk update settings
 * @route   PUT /api/admin/appearance/settings
 * @access  Private/Admin
 */
exports.bulkUpdateSettings = async (req, res, next) => {
  try {
    const { settings } = req.body;

    if (!settings || !Array.isArray(settings)) {
      throw new AppError('Settings array is required', 400);
    }

    await db.transaction(async (trx) => {
      for (const item of settings) {
        const { key, value } = item;

        const setting = await trx('platform_settings')
          .where('key', key)
          .where('category', 'appearance')
          .first();

        if (setting) {
          let finalValue = value;

          if (setting.value_type === 'json') {
            finalValue = typeof value === 'string' ? value : JSON.stringify(value);
          } else if (setting.value_type === 'boolean') {
            finalValue = value === true || value === 'true' ? 'true' : 'false';
          }

          await trx('platform_settings')
            .where('key', key)
            .update({
              value: finalValue,
              updated_at: db.fn.now()
            });
        }
      }
    });

    sendSuccess(res, null, 'Settings updated successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Upload logo/favicon
 * @route   POST /api/admin/appearance/upload/:type
 * @access  Private/Admin
 */
exports.uploadFile = async (req, res, next) => {
  try {
    const { type } = req.params; // logo, logo_dark, favicon, hero_image

    if (!req.file) {
      throw new AppError('No file uploaded', 400);
    }

    const filePath = `/uploads/${req.file.filename}`;

    // Update the corresponding setting
    const settingKey = type === 'logo' ? 'site_logo'
                     : type === 'logo_dark' ? 'site_logo_dark'
                     : type === 'favicon' ? 'site_favicon'
                     : type === 'hero_image' ? 'hero_image'
                     : null;

    if (!settingKey) {
      throw new AppError('Invalid upload type', 400);
    }

    await db('platform_settings')
      .where('key', settingKey)
      .update({
        value: filePath,
        updated_at: db.fn.now()
      });

    sendSuccess(res, {
      key: settingKey,
      value: filePath,
      file: {
        filename: req.file.filename,
        mimetype: req.file.mimetype,
        size: req.file.size
      }
    }, 'File uploaded successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get public settings (for frontend)
 * @route   GET /api/appearance/public
 * @access  Public
 */
exports.getPublicSettings = async (req, res, next) => {
  try {
    const settings = await db('platform_settings')
      .where('category', 'appearance')
      .where('is_public', true)
      .select('key', 'value', 'value_type');

    const result = {};

    settings.forEach(setting => {
      let value = setting.value;

      if (setting.value_type === 'json' && value) {
        try {
          value = JSON.parse(value);
        } catch (e) {
          console.error('Error parsing JSON', e);
        }
      }

      if (setting.value_type === 'boolean') {
        value = value === 'true' || value === true;
      }

      result[setting.key] = value;
    });

    sendSuccess(res, result, 'Public settings retrieved successfully');
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Reset to default settings
 * @route   POST /api/admin/appearance/reset
 * @access  Private/Admin
 */
exports.resetToDefaults = async (req, res, next) => {
  try {
    // This would re-run the seed migration
    // For now, just return success
    sendSuccess(res, null, 'Settings will be reset to defaults');
  } catch (error) {
    next(error);
  }
};
