require('dotenv').config()
const express = require('express')
const cors = require('cors')

const app = express()

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) {
      return callback(null, true)
    }
    callback(new Error('Not allowed by CORS'))
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-user-id', 'x-user-email']
}))

app.use(express.json())

const blogRoutes = require('./routes/blog.routes')
const layoutRoutes = require('./routes/layout.routes')
const uploadRoutes = require('./routes/upload.routes')
const publicRoutes = require('./routes/public.routes')

app.use('/blog/blogs', blogRoutes)
app.use('/blog/layouts', layoutRoutes)
app.use('/blog/uploads', uploadRoutes)
app.use('/blog/public', publicRoutes)

app.get('/health', (_, res) => res.json({ status: 'ok', service: 'blog', timestamp: new Date() }))

app.use((req, res) => {
  res.status(404).json({ error: `Ruta no encontrada: ${req.method} ${req.path}` })
})

app.use((err, req, res, next) => {
  console.error(err.stack)
  res.status(err.status || 500).json({ error: err.message || 'Error interno del servidor' })
})

module.exports = app