/**
 * Router-level / Route-specific Authentication Middleware Demo
 * Uses an environment variable API_KEY (with a dev-only fallback) to protect routes.
 */

const EXPECTED_KEY = process.env.API_KEY || 'dev-only-api-key';

function requireApiKey(req, res, next) {
  const providedKey = req.headers['x-api-key'];

  if (!providedKey || providedKey !== EXPECTED_KEY) {
    return res.status(401).json({
      error: 'Unauthorized',
      message: 'Missing or invalid x-api-key header.',
    });
  }

  return next();
}

module.exports = { requireApiKey };
