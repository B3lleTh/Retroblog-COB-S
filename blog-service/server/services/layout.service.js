const layoutModel = require('../models/layout.model')
const blogModel = require('../models/blog.model')

module.exports = {
  async getLayout(userId, blogId) {
    const blog = await blogModel.getBlogById(blogId)
    if (!blog) throw { status: 404, message: 'Blog not Found' }
    if (blog.user_id !== userId) throw { status: 403, message: 'Not authorized' }

    const layout = await layoutModel.getLayoutByBlogId(blogId)
    if (!layout) throw { status: 404, message: 'Layout not found' }

    return layout
  },

  async updateLayout(userId, blogId, contentHtml) {
    const blog = await blogModel.getBlogById(blogId)
    if (!blog) throw { status: 404, message: 'Blog not Found' }
    if (blog.user_id !== userId) throw { status: 403, message: 'Not authorized' }

    const updated = await layoutModel.updateLayoutContent(blogId, contentHtml)
    if (!updated) throw { status: 404, message: 'Layout not found' }

    return updated
  }
}