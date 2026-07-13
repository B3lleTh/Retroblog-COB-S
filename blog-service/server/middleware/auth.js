module.exports = function requireUser(req, res, next) {
  const userId = req.headers['x-user-id']

  if (!userId) {
    return res.status(401).json({ error: 'No autorizado: falta identidad del usuario.' })
  }

  req.userId = userId
  next()
}