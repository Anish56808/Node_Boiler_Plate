import * as jwt from 'jsonwebtoken'
import { config } from '../../config/config'
import stringConstants from '../../common/stringConstants'
import { tokenService } from '../common/tokenService'
import createError from 'http-errors'

class JWTService {
  /**
   * Generate token with roles
   * @param {*} payload - user data including roles
   * @returns
   */
  async generateToken(payload: { userId: string; roles: string[] }) {
    try {
      let token = jwt.sign(
        { userId: payload.userId, roles: payload.roles }, // Include roles in token
        config.secret,
        { expiresIn: config.authConfig.tokenExpiry }
      )
      return `Bearer ${token}`
    } catch (err) {
      return Promise.reject(err)
    }
  }

  /**
   * Verify token and check roles
   * @param {*} token
   * @returns
   */
  async verifyToken(token: string) {
    try {
      const jwtToken = token.split(' ')[1]
      const decodedToken: any = await jwt.verify(jwtToken, config.secret)
      await tokenService.getToken(decodedToken.userId)
      return decodedToken
    } catch (err) {
      let error = err
      if (err instanceof jwt.TokenExpiredError) {
        error = createError(401, stringConstants.authServiceMessage.TOKEN_EXPIRED)
      }
      if (err instanceof jwt.NotBeforeError || err instanceof jwt.JsonWebTokenError) {
        error = createError(401, stringConstants.authServiceMessage.UNAUTHORIZED_CLIENT)
      }
      return Promise.reject(error)
    }
  }

  /**
   * Middleware to check role-based access
   * @param {*} allowedRoles - Roles allowed to access a specific route
   */
  authorize(allowedRoles: string[]) {
    return async (req: any, res: any, next: any) => {
      try {
        const authHeader = req.headers.authorization
        if (!authHeader) {
          throw createError(401, 'No token provided')
        }

        const decodedToken = await this.verifyToken(authHeader)
        
        // Check if the user has any of the required roles
        const userRoles = decodedToken.roles || []
        const hasAccess = allowedRoles.some(role => userRoles.includes(role))

        if (!hasAccess) {
          throw createError(403, 'Access denied: insufficient permissions')
        }

        req.user = decodedToken // Attach user data to request
        next()
      } catch (error) {
        next(error)
      }
    }
  }
}

const jwtService = new JWTService()
export { jwtService }
