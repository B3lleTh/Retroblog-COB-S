const { pool } = require('../config/db')

module.exports = {
  async getLayoutByBlogId(blogId) {
    const r = await pool.query(
      'SELECT id, blog_id, content_html, updated_at FROM layouts WHERE blog_id = $1',
      [blogId]
    )
    return r.rows[0] || null
  },

  async updateLayoutContent(blogId, contentHtml) {
    const r = await pool.query(
      `UPDATE layouts 
       SET content_html = $1, updated_at = NOW() 
       WHERE blog_id = $2 RETURNING *`,
      [contentHtml, blogId]
    )
    return r.rows[0] || null
  }
}