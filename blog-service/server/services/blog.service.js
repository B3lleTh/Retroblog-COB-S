const blogModel = require('../models/blog.model')
const slugify = require('slugify')

module.exports = {
  async getMyBlogs(userId) {
    return await blogModel.getBlogsByUserId(userId)
  },

  async create(userId, { title, description, cover_url, tags }) {
    let slug = slugify(title, { lower: true, strict: true })

    const blogsDeUsuario = await blogModel.getBlogsByUserId(userId)
    const existeSlug = blogsDeUsuario.some(b => b.slug === slug)
    if (existeSlug) {
      slug = `${slug}-${Date.now().toString().slice(-4)}`
    }

    return await blogModel.createBlog(userId, { title, slug, description, cover_url, tags })
  },

  async update(userId, blogId, body) {
    const blogExistente = await blogModel.getBlogById(blogId)

    if (!blogExistente) {
      const error = new Error('Blog no encontrado')
      error.status = 404
      throw error
    }

    if (blogExistente.user_id !== userId) {
      const error = new Error('No tienes permisos para modificar este recurso')
      error.status = 403
      throw error
    }

    const title = body.title !== undefined ? body.title : blogExistente.title
    const description = body.description !== undefined ? body.description : blogExistente.description
    const status = body.status !== undefined ? body.status : blogExistente.status
    const cover_url = body.cover_url !== undefined ? body.cover_url : blogExistente.cover_url
    const tags = body.tags !== undefined ? body.tags : blogExistente.tags

    let slug = blogExistente.slug
    if (body.title && body.title !== blogExistente.title) {
      slug = slugify(body.title, { lower: true, strict: true })
    }

    return await blogModel.updateBlog(blogId, { title, slug, description, status, cover_url, tags })
  },

  async delete(userId, blogId) {
    const blogExistente = await blogModel.getBlogById(blogId)

    if (!blogExistente) {
      const error = new Error('El blog ya no existe')
      error.status = 404
      throw error
    }

    if (blogExistente.user_id !== userId) {
      const error = new Error('No autorizado para purgar este recurso')
      error.status = 403
      throw error
    }

    return await blogModel.deleteBlog(userId, blogId)
  }
}