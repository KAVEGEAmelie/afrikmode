const express = require('express');
const router = express.Router();
const db = require('../../config/database');
const { asyncHandler, commonErrors } = require('../../middleware/errorHandler');
const { requireAdminRole } = require('../../middleware/auth');

router.use(requireAdminRole);

const slugify = (text) => text
  .toString()
  .toLowerCase()
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-+|-+$/g, '')
  .substring(0, 300);

/**
 * @route GET /api/admin/knowledge-base
 * @desc Lister tous les articles (y compris brouillons)
 */
router.get('/', asyncHandler(async (req, res) => {
  const { search, category, status } = req.query;

  let query = db('knowledge_base_articles')
    .whereNull('deleted_at')
    .orderBy('sort_order', 'asc')
    .orderBy('created_at', 'desc');

  if (search) {
    query = query.where(function () {
      this.where('title', 'ilike', `%${search}%`)
        .orWhere('content', 'ilike', `%${search}%`);
    });
  }
  if (category && category !== 'all') query = query.where('category', category);
  if (status === 'published') query = query.where('is_published', true);
  if (status === 'draft') query = query.where('is_published', false);

  const articles = await query;

  const stats = await db('knowledge_base_articles')
    .whereNull('deleted_at')
    .select([
      db.raw('COUNT(*) as total'),
      db.raw('COUNT(CASE WHEN is_published THEN 1 END) as published'),
      db.raw('COUNT(CASE WHEN NOT is_published THEN 1 END) as drafts'),
      db.raw('COALESCE(SUM(views_count), 0) as total_views')
    ])
    .first();

  res.json({ success: true, data: { articles, stats } });
}));

/**
 * @route POST /api/admin/knowledge-base
 * @desc Créer un article
 */
router.post('/', asyncHandler(async (req, res) => {
  const { title, category = 'general', excerpt, content, tags, is_published = false, sort_order = 0 } = req.body;

  if (!title || title.trim().length < 3) {
    throw commonErrors.validation({ title: 'Le titre est requis (3 caractères minimum)' });
  }
  if (!content || content.trim().length < 10) {
    throw commonErrors.validation({ content: 'Le contenu est requis (10 caractères minimum)' });
  }

  let slug = slugify(title);
  const existing = await db('knowledge_base_articles').where({ slug }).first();
  if (existing) slug = `${slug}-${Date.now().toString(36)}`;

  const [article] = await db('knowledge_base_articles')
    .insert({
      title: title.trim(),
      slug,
      category,
      excerpt: excerpt || content.trim().substring(0, 200),
      content: content.trim(),
      tags: JSON.stringify(tags || []),
      is_published,
      sort_order,
      created_by: req.user.id
    })
    .returning('*');

  res.status(201).json({ success: true, message: 'Article créé', data: article });
}));

/**
 * @route PUT /api/admin/knowledge-base/:id
 * @desc Modifier un article
 */
router.put('/:id', asyncHandler(async (req, res) => {
  const { id } = req.params;
  const article = await db('knowledge_base_articles').where({ id }).whereNull('deleted_at').first();
  if (!article) throw commonErrors.notFound('Article');

  const { title, category, excerpt, content, tags, is_published, sort_order } = req.body;
  const updateData = { updated_by: req.user.id, updated_at: db.fn.now() };

  if (title !== undefined) updateData.title = title.trim();
  if (category !== undefined) updateData.category = category;
  if (excerpt !== undefined) updateData.excerpt = excerpt;
  if (content !== undefined) updateData.content = content.trim();
  if (tags !== undefined) updateData.tags = JSON.stringify(tags);
  if (is_published !== undefined) updateData.is_published = is_published;
  if (sort_order !== undefined) updateData.sort_order = sort_order;

  const [updated] = await db('knowledge_base_articles').where({ id }).update(updateData).returning('*');
  res.json({ success: true, message: 'Article mis à jour', data: updated });
}));

/**
 * @route PATCH /api/admin/knowledge-base/:id/publish
 * @desc Publier / dépublier un article
 */
router.patch('/:id/publish', asyncHandler(async (req, res) => {
  const { id } = req.params;
  const article = await db('knowledge_base_articles').where({ id }).whereNull('deleted_at').first();
  if (!article) throw commonErrors.notFound('Article');

  const [updated] = await db('knowledge_base_articles')
    .where({ id })
    .update({ is_published: !article.is_published, updated_by: req.user.id, updated_at: db.fn.now() })
    .returning('*');

  res.json({
    success: true,
    message: updated.is_published ? 'Article publié' : 'Article dépublié',
    data: updated
  });
}));

/**
 * @route DELETE /api/admin/knowledge-base/:id
 * @desc Supprimer un article (soft delete)
 */
router.delete('/:id', asyncHandler(async (req, res) => {
  const { id } = req.params;
  const article = await db('knowledge_base_articles').where({ id }).whereNull('deleted_at').first();
  if (!article) throw commonErrors.notFound('Article');

  await db('knowledge_base_articles').where({ id }).update({ deleted_at: db.fn.now(), updated_by: req.user.id });
  res.json({ success: true, message: 'Article supprimé' });
}));

module.exports = router;
