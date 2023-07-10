import { Joi } from 'express-validation';
const verifyOtpValidation = {
  body: Joi.object({
    email: Joi.string().trim().email().required(),
    verification_code: Joi.number().required(),
  }),
};

const validateUpdatePassword = {
  body: Joi.object({
    old_password: Joi.string().trim().required(),
    new_password: Joi.string().trim().required(),
  }),
};

export = {
  verifyOtpValidation,
  validateUpdatePassword,
};
