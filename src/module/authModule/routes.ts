import { validateUserApis } from './policies/auth.policies';
import validateUserAPIJOI from './validators/auth.chain';
import { verifyClient } from '../../services/common/requestResponseHandler';
import { authController } from './controllers/auth.controller';
import { validate } from 'express-validation';
import authChain from './validators/auth.chain';

class AuthRoutes {
  constructor(private authRouter: any) {
    this.authRouter = authRouter;
    this.registerRoutes();
  }
  registerRoutes() {
    /**
     * @route POST /user/register
     * @group User - Operations about user
     * @param {string} email.body.required - email - eg: user@domain
     * @param {string} password.body.required - user's password.
     * @param {string} username.body.required - user's username.
     * @returns {object} 200 - Token Successfully registered
     * @returns {Error}  default - Server Error
     */
    this.authRouter.post(
      '/register',
      validateUserApis.validateRegisterRequest.bind(validateUserApis),
      authController.register
    );
    /**
     * @route POST /user/authenticate
     * @group User - Operations about user
     * @param {string} email.body.required - email - eg: user@domain
     * @param {string} password.body.required - user's password.
     * @returns {object} 200 - Token Successfully login
     * @returns {Error}  default - Server Error
     */
    this.authRouter.post(
      '/authenticate',
      validateUserApis.validateLoginRequest.bind(validateUserApis),
      authController.login
    );

    /**
     * @route DELETE /user/authenticate
     * @group User - Operations about user
     * @returns {object} 200 - Successfully logged out
     * @returns {Error}  default - Server Error
     */
    this.authRouter.delete(
      '/authenticate',
      verifyClient.bind(verifyClient),
      authController.logout
    );
    /**
     * @route POST /user/password/forgot
     * @param {string} email.body.required - email - eg: user@domain
     * @group User - Operations about user
     * @returns {object} 200 - Successfully logged out
     * @returns {Error}  default - Server Error
     */
    this.authRouter.post(
      '/password/forgot',
      validateUserApis.validateForgotPasswordRequest,
      authController.forgotPassword
    );

    /**
     * @route POST /user/
     * @param {string} email.body.required - email - eg: user@domain
     * @param {string} verification_code.body.required - verification_code - eg: user
     * @group User - Operations about user
     * @returns {object} 200 - Otp verified successfully
     * @returns {Error}  default - Server Error
     */
    this.authRouter.post(
      '/verify/otp',
      validate(validateUserAPIJOI.verifyOtpValidation, {}, {}),
      validateUserApis.validateVerifyOtpRequest,
      authController.verifyOtp
    );

    /**
     * @route PUT /user/password/reset
     * @param {Number} verification_code.body.required - verification_code - eg: 111111
     * @param {string} email.body.required - email - eg: user@domain
     * @param {string} new_password.body.required - new_password - eg: test13@
     * @group User - Operations about user
     * @returns {object} 200 - Successfully logged out
     * @returns {Error}  default - Server Error
     */
    this.authRouter.put(
      '/password/reset',
      validateUserApis.validateResetPasswordRequest,
      authController.resetPassword
    );

    this.authRouter.put(
      '/password/update',
      verifyClient.bind(verifyClient),
      validate(authChain.validateUpdatePassword, {}, {}),
      validateUserApis.validateUpdatePasswordRequest,
      authController.changePassword
    );
  }
}
const authRoutes = (authRouter: any) => {
  return new AuthRoutes(authRouter);
};

export = {
  AuthRoutes,
  authRoutes,
};
