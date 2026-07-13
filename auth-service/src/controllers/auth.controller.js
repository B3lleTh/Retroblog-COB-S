const authService = require("../services/auth.service");

// Mapeo de errores internos → respuestas HTTP claras para el front
const ERROR_MAP = {
  EMAIL_IN_USE: { status: 409, message: "This email is already registered." },
  USER_NOT_FOUND: {
    status: 404,
    message: "We did not find an account with that email.",
  },
  INVALID_CREDENTIALS: {
    status: 401,
    message: "Incorrect email or password.",
  },
  NOT_VERIFIED: {
    status: 403,
    message: "Verify your email before logging in.",
  },
  ALREADY_VERIFIED: { status: 400, message: "This account is already verified." },
  INVALID_CODE: { status: 400, message: "The code is incorrect." },
  CODE_EXPIRED: {
    status: 400,
    message: "The code expired. Request a new one.",
  },
  NO_CODE_FOUND: {
    status: 400,
    message: "There is no pending code for this email.",
  },
  TOKEN_REVOKED: {
    status: 401,
    message: "Invalid session. Sign in again.",
  },
  TOKEN_EXPIRED: {
    status: 401,
    message: "Session expired. Sign in again.",
  },
  EMAIL_SEND_FAILED: {
    status: 502,
    message: "The email could not be sent. Try again.",
  },
};

// Wrapper que captura errores y los transforma en respuestas HTTP consistentes
const handle = (fn) => async (req, res) => {
  try {
    const result = await fn(req, res);
    res.json(result);
  } catch (err) {
    const mapped = ERROR_MAP[err.message];
    if (mapped) {
      return res.status(mapped.status).json({ error: mapped.message });
    }
    // Error no mapeado = inesperado, loguear en servidor
    console.error("[AuthController] Unhandled error:", err);
    res.status(500).json({ error: "Internal server error." });
  }
};

module.exports = {
  register: handle((req) => authService.register(req.body)),
  verifyEmail: handle((req) => authService.verifyEmail(req.body)),
  login: handle((req) => authService.login(req.body)),
  logout: handle((req) => authService.logout(req.body.refreshToken)),
  refresh: handle((req) =>
    authService.refreshAccessToken(req.body.refreshToken),
  ),
  resendCode: handle((req) => authService.resendCode(req.body)),
};