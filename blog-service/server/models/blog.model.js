const { pool } = require('../config/db')

module.exports = {
  async getBlogsByUserId(userId) {
    const r = await pool.query(
      'SELECT id, title, slug, description, status, cover_url, tags, created_at FROM blogs WHERE user_id = $1 ORDER BY created_at DESC',
      [userId]
    )
    return r.rows
  },

  async createBlog(userId, { title, slug, description, cover_url, tags }) {
    const client = await pool.connect()
    try {
      await client.query('BEGIN')

      const blogRes = await client.query(
        'INSERT INTO blogs (user_id, title, slug, description, cover_url, tags) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
        [userId, title, slug, description, cover_url || null, tags || []]
      )
      const newBlog = blogRes.rows[0]

      await client.query(
        "INSERT INTO layouts (blog_id, content_html) VALUES ($1, '')",
        [newBlog.id]
      )

      await client.query(
        'UPDATE users SET blogs_count = blogs_count + 1 WHERE id = $1',
        [userId]
      )

      await client.query('COMMIT')
      return newBlog;
    } catch (err) {
      await client.query('ROLLBACK')
      throw err
    } finally {
      client.release()
    }
  },

  async getBlogById(blogId) {
    const r = await pool.query('SELECT * FROM blogs WHERE id = $1', [blogId])
    return r.rows[0]
  },

  async updateBlog(blogId, { title, slug, description, status, cover_url, tags }) {
    const r = await pool.query(
      `UPDATE blogs 
       SET title = $1, slug = $2, description = $3, status = $4, cover_url = $5, tags = $6, updated_at = NOW() 
       WHERE id = $7 RETURNING *`,
      [title, slug, description, status, cover_url, tags, blogId]
    )
    return r.rows[0]
  },

  async deleteBlog(userId, blogId) {
    const client = await pool.connect()
    try {
      await client.query('BEGIN')

      await client.query('DELETE FROM blogs WHERE id = $1 AND user_id = $2', [blogId, userId])

      await client.query(
        'UPDATE users SET blogs_count = blogs_count - 1 WHERE id = $1',
        [userId]
      )

      await client.query('COMMIT')
      return true
    } catch (err) {
      await client.query('ROLLBACK')
      throw err
    } finally {
      client.release()
    }
  }
}