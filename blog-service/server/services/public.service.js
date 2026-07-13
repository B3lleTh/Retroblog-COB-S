const { findPublishedBlogBySlug } = require('../models/public.model');

async function getPublicBlogBySlug(slug) {
  const blog = await findPublishedBlogBySlug(slug);
  if (!blog) {
    const error = new Error('Blog no encontrado');
    error.status = 404;
    throw error;
  }
  return blog;
}

module.exports = { getPublicBlogBySlug };