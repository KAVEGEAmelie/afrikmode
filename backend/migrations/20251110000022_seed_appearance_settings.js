/**
 * Migration: Seed appearance settings
 * Description: Insère les paramètres d'apparence par défaut
 * Date: 2025-11-10
 */

exports.up = async function(knex) {
  // Check if settings already exist
  const existing = await knex('platform_settings')
    .where('category', 'appearance')
    .count('* as count')
    .first();

  if (existing && parseInt(existing.count) > 0) {
    console.log('⚠️  Appearance settings already exist, skipping seed');
    return;
  }

  const defaultSettings = [
    // BRANDING
    {
      key: 'site_logo',
      category: 'appearance',
      name: 'Logo principal',
      description: 'Logo principal du site',
      value: '/assets/logo.png',
      value_type: 'file',
      default_value: '/assets/logo.png',
      is_public: true,
      is_required: false,
      sort_order: 1
    },
    {
      key: 'site_logo_dark',
      category: 'appearance',
      name: 'Logo mode sombre',
      description: 'Logo pour le mode sombre',
      value: '/assets/logo-dark.png',
      value_type: 'file',
      default_value: '/assets/logo-dark.png',
      is_public: true,
      is_required: false,
      sort_order: 2
    },
    {
      key: 'site_favicon',
      category: 'appearance',
      name: 'Favicon',
      description: 'Icône du site (favicon)',
      value: '/assets/favicon.ico',
      value_type: 'file',
      default_value: '/assets/favicon.ico',
      is_public: true,
      is_required: false,
      sort_order: 3
    },
    {
      key: 'site_name',
      category: 'appearance',
      name: 'Nom du site',
      description: 'Nom affiché du site',
      value: 'AfrikMode',
      value_type: 'string',
      default_value: 'AfrikMode',
      is_public: true,
      is_required: true,
      sort_order: 4
    },

    // COLORS
    {
      key: 'primary_color',
      category: 'appearance',
      name: 'Couleur primaire',
      description: 'Couleur principale du thème',
      value: '#E91E63',
      value_type: 'string',
      default_value: '#E91E63',
      is_public: true,
      is_required: true,
      sort_order: 10
    },
    {
      key: 'secondary_color',
      category: 'appearance',
      name: 'Couleur secondaire',
      description: 'Couleur secondaire du thème',
      value: '#9C27B0',
      value_type: 'string',
      default_value: '#9C27B0',
      is_public: true,
      is_required: true,
      sort_order: 11
    },
    {
      key: 'accent_color',
      category: 'appearance',
      name: 'Couleur d\'accent',
      description: 'Couleur d\'accentuation',
      value: '#FF4081',
      value_type: 'string',
      default_value: '#FF4081',
      is_public: true,
      is_required: false,
      sort_order: 12
    },

    // HOMEPAGE
    {
      key: 'hero_title',
      category: 'appearance',
      name: 'Titre hero',
      description: 'Titre principal de la page d\'accueil',
      value: 'Découvrez la Mode Africaine',
      value_type: 'string',
      default_value: 'Découvrez la Mode Africaine',
      is_public: true,
      is_required: false,
      sort_order: 20
    },
    {
      key: 'hero_subtitle',
      category: 'appearance',
      name: 'Sous-titre hero',
      description: 'Sous-titre de la page d\'accueil',
      value: 'Les plus beaux vêtements et accessoires africains',
      value_type: 'string',
      default_value: 'Les plus beaux vêtements et accessoires africains',
      is_public: true,
      is_required: false,
      sort_order: 21
    },
    {
      key: 'hero_image',
      category: 'appearance',
      name: 'Image hero',
      description: 'Image de fond de la section hero',
      value: '/assets/hero.jpg',
      value_type: 'file',
      default_value: '/assets/hero.jpg',
      is_public: true,
      is_required: false,
      sort_order: 22
    },

    // LAYOUT
    {
      key: 'layout_mode',
      category: 'appearance',
      name: 'Mode d\'affichage',
      description: 'Thème clair, sombre ou automatique',
      value: 'light',
      value_type: 'string',
      default_value: 'light',
      is_public: true,
      is_required: false,
      sort_order: 30
    },

    // FOOTER
    {
      key: 'footer_text',
      category: 'appearance',
      name: 'Texte du footer',
      description: 'Texte de copyright du footer',
      value: '© 2025 AfrikMode. Tous droits réservés.',
      value_type: 'string',
      default_value: '© 2025 AfrikMode. Tous droits réservés.',
      is_public: true,
      is_required: false,
      sort_order: 40
    },

    // SOCIAL MEDIA
    {
      key: 'social_facebook',
      category: 'appearance',
      name: 'Facebook',
      description: 'Lien Facebook',
      value: 'https://facebook.com/afrikmode',
      value_type: 'string',
      default_value: '',
      is_public: true,
      is_required: false,
      sort_order: 50
    },
    {
      key: 'social_instagram',
      category: 'appearance',
      name: 'Instagram',
      description: 'Lien Instagram',
      value: 'https://instagram.com/afrikmode',
      value_type: 'string',
      default_value: '',
      is_public: true,
      is_required: false,
      sort_order: 51
    }
  ];

  await knex('platform_settings').insert(defaultSettings);
  console.log(`✅ Seeded ${defaultSettings.length} appearance settings`);
};

exports.down = function(knex) {
  return knex('platform_settings')
    .where('category', 'appearance')
    .del();
};
