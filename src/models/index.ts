/* eslint-disable no-undef */
'use strict';

import { Sequelize } from 'sequelize-typescript';
import { config } from '../config/config';
import { User } from './User/user';

const models = [User];

const db: any = {};
const dbConfig = config.dbConfig;
let sequelize: Sequelize;

// Set timezone to UTC at the database level
sequelize = new Sequelize(
  'postgres://' +
    dbConfig.username +
    ':' +
    dbConfig.password +
    '@localhost/' +
    dbConfig.database,
  {
    dialect: 'postgres',
    host: dbConfig.host,
    port: Number(dbConfig.port),
    timezone: 'UTC',  // Store timestamps in UTC
    dialectOptions: {
      useUTC: true, // Ensure that Sequelize stores all timestamps in UTC
      dateStrings: true,
      typeCast: function (field: any, next: any) {
        // Convert TIMESTAMP to a proper Date object
        if (field.type === 'DATETIME' || field.type === 'TIMESTAMP') {
          return new Date(field.string() + 'Z');
        }
        return next();
      }
    }
  }
);

sequelize.addModels(models);

// Sync database
async function initializeDatabase() {
  await sequelize.sync();
}
initializeDatabase();

db.sequelize = sequelize;
db.Sequelize = Sequelize;

export default db;
