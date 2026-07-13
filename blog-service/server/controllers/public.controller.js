const { getPublicBlogBySlug } = require('../services/public.service');

async function getPublicBlog(req, res) {
  try {
    const { slug } = req.params;
    const blog = await getPublicBlogBySlug(slug);
    res.json(blog);
  } catch (err) {
    const status = err.status || 500;
    res.status(status).json({ error: err.message || 'Internal Error' });
  }
}

module.exports = { getPublicBlog };