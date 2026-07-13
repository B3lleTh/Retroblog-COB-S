require('dotenv').config()
const express = require('express')
const { createProxyMiddleware } = require('http-proxy-middleware')
const rateLimit = require('express-rate-limit')
const cors = require('cors')
const verifyToken = require('./middleware/verifyToken')

const app = express()

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) {
      return callback(null, true)
    }
    callback(new Error('Not allowed by CORS'))
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}))

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests. Wait a moment.' }
})
app.use(limiter)

// ── /auth (público, sin JWT) ─────────────────────────────────────────
app.use('/auth', createProxyMiddleware({
  target: process.env.AUTH_SERVICE_URL,
  changeOrigin: true,
  pathRewrite: (path) => '/auth' + path,
  on: {
    error: (err, req, res) => {
      console.error('[Gateway] auth-service:', err.message)
      res.status(503).json({ error: 'Authentication service not available.' })
    }
  }
}))

// ── /blog/public (sin JWT) ───────────────────────────────────────────
app.use('/blog/public', createProxyMiddleware({
  target: process.env.BLOG_SERVICE_URL,
  changeOrigin: true,
  pathRewrite: (path) => '/blog/public' + path,
  on: {
    error: (err, req, res) => {
      console.error('[Gateway] blog-service (public):', err.message)
      res.status(503).json({ error: 'Blog service not available.' })
    }
  }
}))

app.use('/blog/uploads', verifyToken, createProxyMiddleware({
  target: process.env.BLOG_SERVICE_URL,
  changeOrigin: true,
  pathRewrite: (path) => '/blog/uploads' + path,
  on: {
    proxyReq: (proxyReq, req) => {
      proxyReq.setHeader('x-user-id', req.user.userId)
      proxyReq.setHeader('x-user-email', req.user.email)
    },
    error: (err, req, res) => {
      console.error('[Gateway] blog-service (uploads):', err.message)
      res.status(503).json({ error: 'Blog service not available.' })
    }
  }
}))

// ── /blog/layouts (protegido) — DEBE ir antes del /blog genérico ────
app.use('/blog/layouts', verifyToken, createProxyMiddleware({
  target: process.env.BLOG_SERVICE_URL,
  changeOrigin: true,
  pathRewrite: (path) => '/blog/layouts' + path,
  on: {
    proxyReq: (proxyReq, req) => {
      proxyReq.setHeader('x-user-id', req.user.userId)
      proxyReq.setHeader('x-user-email', req.user.email)
    },
    error: (err, req, res) => {
      console.error('[Gateway] blog-service (layouts):', err.message)
      res.status(503).json({ error: 'Blog service not available.' })
    }
  }
}))

// ── /blog/blogs (protegido) — usado directamente por editor.js ──────
// DEBE ir antes del /blog genérico, mismo motivo que /blog/layouts
app.use('/blog/blogs', verifyToken, createProxyMiddleware({
  target: process.env.BLOG_SERVICE_URL,
  changeOrigin: true,
  pathRewrite: (path) => '/blog/blogs' + path,
  on: {
    proxyReq: (proxyReq, req) => {
      proxyReq.setHeader('x-user-id', req.user.userId)
      proxyReq.setHeader('x-user-email', req.user.email)
    },
    error: (err, req, res) => {
      console.error('[Gateway] blog-service (blogs):', err.message)
      res.status(503).json({ error: 'Blog service not available.' })
    }
  }
}))

// ── /blog (protegido, genérico — va AL FINAL de todos los /blog/*) ──
app.use('/blog', verifyToken, createProxyMiddleware({
  target: process.env.BLOG_SERVICE_URL,
  changeOrigin: true,
  pathRewrite: (path) => '/blog/blogs' + path,
  on: {
    proxyReq: (proxyReq, req) => {
      proxyReq.setHeader('x-user-id', req.user.userId)
      proxyReq.setHeader('x-user-email', req.user.email)
    },
    error: (err, req, res) => {
      console.error('[Gateway] blog-service:', err.message)
      res.status(503).json({ error: 'Blog service not available.' })
    }
  }
}))

app.get('/health', (_, res) => res.json({
  status: 'ok',
  service: 'gateway',
  timestamp: new Date(),
  upstreams: {
    auth: process.env.AUTH_SERVICE_URL,
    blog: process.env.BLOG_SERVICE_URL
  }
}))

app.use((req, res) => {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.path}` })
})

const PORT = process.env.PORT || 3000

app.listen(PORT, () => {
  console.log(`Gateway running in http://localhost:${PORT}`)
})