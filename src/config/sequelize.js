const { Sequelize } = require('sequelize');
require('dotenv').config();

const sequelize = new Sequelize(
  process.env.PG_DATABASE || 'kopilokal',
  process.env.PG_USER || 'postgres',
  process.env.PG_PASSWORD,
  {
    host: process.env.PG_HOST || 'localhost',
    port: Number(process.env.PG_PORT || 5432),
    dialect: 'postgres',
    dialectModule: require('pg'),
    logging: false,
    dialectOptions: process.env.PG_HOST?.endsWith('.neon.tech')
      ? {
          ssl: {
            require: true,
            rejectUnauthorized: true
          }
        }
      : {}
  }
);

module.exports = sequelize;
