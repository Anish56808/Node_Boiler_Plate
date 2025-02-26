import stringConstants from '../../../common/stringConstants';
import { passwordService } from '../../../services/user/passwordService';
import { jwtService } from '../../../services/user/jwtService';
import { tokenService } from '../../../services/common/tokenService';
import { config } from '../../../config/config';
import { User } from '../../../models/User/user';
import {
  generatePassword,
} from '../../../common/utility';
import { redisService } from '../../../services/common/redisService';
import { userService } from '../services/user.service';

class AuthController {

  async handleRequest(req: any, res: any, next: any, handler: any) {
    try {
      await handler(req, res, next);
    } catch (err) {
      console.error('AuthController Error:', err);
      next(err);
    }
  }

  async register(req: any, res: any, next: any) {
    this.handleRequest(req, res, next, async () => {
      const { email, password, username } = req.body;
      const passwordHash = await passwordService.hashPassword(password);

      const user = await User.create({
        email: email.toLowerCase(),
        password: passwordHash,
        username,
      });

      const tokenPayload = {
        userId: user.userId,
        username: user.username,
        email: user.email,
        role: user.role,
        profileImg: user.profileImg || null,
        phone: user.phone || null,
      };

      const token = await jwtService.generateToken(tokenPayload);
      await tokenService.setToken(user.userId, token, config.authConfig.tokenExpiry);

      res.locals.response = {
        body: { data: { token } },
        message: stringConstants.userControllerMessage.REGISTERED,
      };
      next();
    });
  }

  async login(req: any, res: any, next: any) {
    this.handleRequest(req, res, next, async () => {
      const { email } = req.body;
      const user = res.locals.request.user;

      if (!user) {
        return next(new Error('User not found'));
      }

      const token = await userService.createLoginToken(user, email);

      res.locals.response = {
        body: { data: { token, isKycDone: user.isKycDone, role: user.role } },
        message: stringConstants.userControllerMessage.LOGGED_IN,
      };
      next();
    });
  }

  async logout(req: any, res: any, next: any) {
    this.handleRequest(req, res, next, async () => {
      const user = res.locals.request.user;
      if (user) {
        await tokenService.deleteToken(user.userId);
      }
      res.locals.response = { message: stringConstants.userControllerMessage.LOGGED_OUT };
      next();
    });
  }

  async forgotPassword(req: any, res: any, next: any) {
    this.handleRequest(req, res, next, async () => {
      const user = res.locals.request.user;
      if (!user) {
        return next(new Error('User not found for forgot password request'));
      }

      res.locals.response = {
        body: { data: { name: user.username } },
        message: stringConstants.userControllerMessage.VERIFICATION_MAIL_SENT,
      };
      next();
    });
  }

  async verifyOtp(req: any, res: any, next: any) {
    this.handleRequest(req, res, next, async () => {
      const { email } = req.body;
      const verificationCode = generatePassword();

      await redisService.delete(email);
      await redisService.setWithExpiry(email, verificationCode, config.otpConfig.otpExpiry);

      res.locals.response = {
        message: stringConstants.genericMessage.OTP_VERIFIED_SUCCESSFULLY,
        body: { data: { code: verificationCode } },
      };
      next();
    });
  }

  async resetPassword(req: any, res: any, next: any) {
    this.handleRequest(req, res, next, async () => {
      const { new_password, email } = req.body;
      const user = res.locals.request.user;

      if (!user) {
        return next(new Error('User not found for reset password request'));
      }

      const passwordHash = await passwordService.hashPassword(new_password);
      await redisService.delete(email);

      await User.update(
        {
          password: passwordHash,
          oldPasswordOne: user.password,
          oldPasswordTwo: user.oldPasswordOne,
        },
        { where: { email, userId: user.userId } }
      );

      res.locals.response = { message: stringConstants.userControllerMessage.RESET_PASSWORD };
      next();
    });
  }

  async changePassword(req: any, res: any, next: any) {
    this.handleRequest(req, res, next, async () => {
      const { new_password } = req.body;
      const user = res.locals.request.user;

      if (!user) {
        return next(new Error('User not found for change password request'));
      }

      const hashPassword = await passwordService.hashPassword(new_password);
      await User.update(
        {
          password: hashPassword,
          oldPasswordOne: user.password,
          oldPasswordTwo: user.oldPasswordOne,
        },
        { where: { email: user.email, userId: user.userId } }
      );

      res.locals.response = { message: stringConstants.userControllerMessage.PASSWORD_CHANGED };
      next();
    });
  }
}

const authController = new AuthController();
export { authController };
