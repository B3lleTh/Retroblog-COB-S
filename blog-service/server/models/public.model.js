const { pool } = require('../config/db')

async function findPublishedBlogBySlug(slug) {
  const query = `
    SELECT
      b.title,
      b.slug,
      b.description,
      b.cover_url,
      b.tags,
      b.created_at,
      l.content_html
    FROM blogs b
    JOIN layouts l ON l.blog_id = b.id
    WHERE b.slug = $1 AND b.status = 'published'
    LIMIT 1
  `
  const { rows } = await pool.query(query, [slug])
  return rows[0] || null
}

module.exports = { findPublishedBlogBySlug }