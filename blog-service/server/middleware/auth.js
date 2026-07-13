module.exports = function requireUser(req, res, next) {
  const userId = req.headers['x-user-id']

  if (!userId) {
    return res.status(401).json({ error: 'Unauthorized: user identity missing.' })
  }

  req.userId = userId
  next()
}