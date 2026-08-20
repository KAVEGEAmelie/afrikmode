const express = require('express');
const router = express.Router();
const db = require('../config/database');
const { asyncHandler, commonErrors } = require('../middleware/errorHandler');

/**
 * @route GET /api/knowledge-base
 * @desc Articles publiés (recherche + filtre catégorie)
 * @access Public
 */
router.get('/', asyncHandler(async (req, res) => {
  const { search, category } = req.query;

  let query = db('knowledge_base_articles')
    .select(['id', 'title', 'slug', 'category', 'excerpt', 'tags', 'views_count', 'helpful_count', 'created_at', 'updated_at'])
    .where('is_published', true)
    .whereNull('deleted_at')
    .orderBy('sort_order', 'asc')
    .orderBy('views_count', 'desc');

  if (search) {
    query = query.where(function () {
      this.where('title', 'ilike', `%${search}%`)
        .orWhere('content', 'ilike', `%${search}%`)
        .orWhere('excerpt', 'ilike', `%${search}%`);
    });
  }
  if (category && category !== 'all') query = query.where('category', category);

  const articles = await query;
  res.json({ success: true, data: articles });
}));

/**
 * @route GET /api/knowledge-base/:slug
 * @desc Lire un article publié (incrémente le compteur de vues)
 * @access Public
 */
router.get('/:slug', asyncHandler(async (req, res) => {
  const article = await db('knowledge_base_articles')
    .where({ slug: req.params.slug, is_published: true })
    .whereNull('deleted_at')
    .first();

  if (!article) throw commonErrors.notFound('Article');

  await db('knowledge_base_articles').where({ id: article.id }).increment('views_count', 1);
  res.json({ success: true, data: article });
}));

module.exports = router;
