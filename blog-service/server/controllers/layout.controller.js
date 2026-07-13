const layoutService = require('../services/layout.service')

module.exports = {
  async getLayout(req, res) {
    try {
      const layout = await layoutService.getLayout(req.userId, req.params.blogId)
      res.json(layout)
    } catch (err) {
      res.status(err.status || 500).json({ error: err.message || 'Internal error' })
    }
  },

  async updateLayout(req, res) {
    try {
      const { content_html } = req.body
      if (!content_html && content_html !== '') {
        return res.status(400).json({ error: 'content_html is required' })
      }

      const updated = await layoutService.updateLayout(req.userId, req.params.blogId, content_html)
      res.json(updated)
    } catch (err) {
      res.status(err.status || 500).json({ error: err.message || 'Internal Error' })
    }
  }
}