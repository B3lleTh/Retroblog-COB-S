const { validationResult, body } = require('express-validator')

// Middleware genérico que corta la request si hay errores de validación
const validate = (req, res, next) => {
  const errors = validationResult(req)
  if (!errors.isEmpty()) {
    return res.status(400).json({
      error: errors.array()[0].msg // solo devuelve el primer error (más limpio para el front)
    })
  }
  next()
}

const registerRules = [
  body('name')
    .trim()
    .notEmpty().withMessage('The name is required')
    .isLength({ max: 100 }).withMessage('The name is too long'),
  body('email')
    .isEmail().withMessage('Invalid email')
    .normalizeEmail(),
  body('password')
    .isLength({ min: 8 }).withMessage('The password must be at least 8 characters.')
]

const loginRules = [
  body('email')
    .isEmail().withMessage('Invalid email')
    .normalizeEmail(),
  body('password')
    .notEmpty().withMessage('Password is required')
]

const verifyRules = [
  body('email')
    .isEmail().withMessage('Invalid email')
    .normalizeEmail(),
  body('code')
    .isLength({ min: 6, max: 6 }).withMessage('The code must be 6 digits.')
    .isNumeric().withMessage('The code should only contain numbers')
]

const resendRules = [
  body('email')
    .isEmail().withMessage('Invalid email')
    .normalizeEmail()
]

module.exports = { validate, registerRules, loginRules, verifyRules, resendRules }