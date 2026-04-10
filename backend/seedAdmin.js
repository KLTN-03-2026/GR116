const bcrypt = require('bcryptjs');
const { User, sequelize } = require('./src/models');
require('dotenv').config();

const seedAdmin = async () => {
  try {
    await sequelize.authenticate();
    console.log('Connection has been established successfully.');

    const adminEmail = 'admin@gmail.com';
    const adminPassword = 'admin123';
    const fullName = 'System Admin';

    // Check if admin already exists
    const existingAdmin = await User.findOne({ where: { email: adminEmail } });
    if (existingAdmin) {
      console.log('Admin user already exists. Updating password...');
      const hashedPassword = await bcrypt.hash(adminPassword, 10);
      await existingAdmin.update({ password: hashedPassword, role: 'admin' });
      console.log('Admin password updated successfully.');
    } else {
      console.log('Creating new Admin user...');
      const hashedPassword = await bcrypt.hash(adminPassword, 10);
      await User.create({
        fullName,
        email: adminEmail,
        password: hashedPassword,
        role: 'admin',
        isActive: true
      });
      console.log('Admin user created successfully.');
    }

    console.log('-----------------------------------');
    console.log('Email: ' + adminEmail);
    console.log('Password: ' + adminPassword);
    console.log('-----------------------------------');

    process.exit(0);
  } catch (error) {
    console.error('Unable to seed admin user:', error);
    process.exit(1);
  }
};

seedAdmin();
