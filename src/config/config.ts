const config = {
  serverConfig: {
    PORT: process.env.SERVER_PORT,
    env: process.env.NODE_ENV,
  },
  dbConfig: {
    username: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    dialect: 'postgres',
    define: {
      freezeTableName: true,
      underscored: true,
      timestamps: true,
    },
  },
  authConfig: {
    tokenExpiry: 2592000,
    secretKey: process.env.JWT_SECRET_KEY,
    hashSaltRounds: 8,
  },
  redisConfig: {
    host: process.env.REDIS_HOST,
    port: Number(process.env.REDIS_PORT),
  },
  secret: process.env.APP_SECRET,
  nodemailerConfig: {
    username: process.env.NODEMAILER_USERNAME,
    password: process.env.NODEMAILER_PASSWORD,
    fromEmail: process.env.NODEMAILER_FROM_EMAIL,
    host: process.env.NODEMAILER_EMAIL_HOST,
    port: 587,
  },
  userRolesObject: {
    ADMIN: 'ADMIN',
  },
  SECRET_KEY_FOR_PASSWORD_FORGOT: 'secret_01@34',
  otpConfig: { otpExpiry: 1800 },
  authHeaderName: 'Authorization',
};

export { config };
