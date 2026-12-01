// authenticates ADMIN user type
const jwt = require('jsonwebtoken')

const {
  cookieNotAvailable,
  tokenNotAvailable,
  invalidTokenVerification,
  tokenVerificationError,
  unauthorizedUser,
} = require('./ErrorsMiddleware')

const adminAuthorization = async (req, res, next) => {
  try {
    // Get the JWT token from cookie or Authorization header fallback
    let token = req.cookies['access-cookie']
    if (!token && req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1]
    }

    if (!token) {
      return tokenNotAvailable(req, res)
    }

    // Verify the token and decode the payload
    await jwt.verify(token, process.env.JWT_SECRET, (err, payload) => {
      if (err) {
        return invalidTokenVerification(req, res)
      }

      // Check if the user type is admin
      if (payload.userType === 'admin_user') {
        next()
      } else {
        // User is not an admin, send an error response
        unauthorizedUser(req, res)
      }
    })
  } catch (err) {
    // Token verification failed, send an error response
    tokenVerificationError(req, res)
  }
}

module.exports = adminAuthorization
