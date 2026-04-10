const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Setting = sequelize.define('Setting', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  siteName: {
    type: DataTypes.STRING,
    defaultValue: 'FreelanceMatch AI'
  },
  maintenanceMode: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  registrationEnabled: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  maxFileUploadSize: {
    type: DataTypes.INTEGER,
    defaultValue: 50 // MB
  },
  supportedCurrencies: {
    type: DataTypes.JSON,
    defaultValue: ['USD', 'VND']
  },
  // Security Tab
  minPasswordLength: {
    type: DataTypes.INTEGER,
    defaultValue: 8
  },
  sessionTimeout: {
    type: DataTypes.INTEGER,
    defaultValue: 3600 // seconds (1 hour)
  },
  // Notifications Tab
  emailNotifications: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  systemNotifications: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  notificationCleanupDays: {
    type: DataTypes.INTEGER,
    defaultValue: 30
  },
  // Data/Storage Tab
  backupEnabled: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  lastBackupAt: {
    type: DataTypes.DATE,
    allowNull: true
  }
}, {
  timestamps: true
});

module.exports = Setting;
