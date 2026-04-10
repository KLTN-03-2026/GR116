const { Sequelize } = require('sequelize');
require('dotenv').config();

console.log('Testing DB connection...');
console.log('DB_HOST:', process.env.DB_HOST);
console.log('DB_USER:', process.env.DB_USER);
console.log('DB_NAME:', process.env.DB_NAME);

const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASS,
  {
    host: process.env.DB_HOST,
    dialect: 'mysql',
    logging: console.log, // Enable logging for test
    pool: {
      max: 1,
      min: 0,
      acquire: 5000, // Short timeout
      idle: 1000
    }
  }
);

async function test() {
  try {
    console.log('Attempting to authenticate...');
    await sequelize.authenticate();
    console.log('✅ Connection has been established successfully.');
    process.exit(0);
  } catch (error) {
    console.error('❌ Unable to connect to the database:', error);
    process.exit(1);
  }
}

test();
