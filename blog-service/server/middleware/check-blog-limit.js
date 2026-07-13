const { pool } = require('../config/db')
const { MAX_BLOGS_PER_USER } = require('../config/limits')

async function checkBlogLimit(req, res, next) {
  try {
    const r = await pool.query(
      'SELECT COUNT(*) FROM blogs WHERE user_id = $1',
      [req.userId]
    )
    const count = parseInt(r.rows[0].count, 10)
    if (count >= MAX_BLOGS_PER_USER)
      return res.status(403).json({ error: `Limit of ${MAX_BLOGS_PER_USER} blogs reached` })
    next()
  } catch (err) {
    next(err)
  }
}

module.exports = checkBlogLimit