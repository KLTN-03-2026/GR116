const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Job = sequelize.define('Job', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  clientId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'Users',
      key: 'id',
    },
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  requiredSkills: {
    type: DataTypes.JSON, // Array of skill tags
    allowNull: false,
  },
  budgetMin: {
    type: DataTypes.DECIMAL(15, 2),
    allowNull: false,
  },
  budgetMax: {
    type: DataTypes.DECIMAL(15, 2),
    allowNull: false,
  },
  currency: {
    type: DataTypes.STRING,
    defaultValue: 'USD',
  },
  duration: {
    type: DataTypes.ENUM('short', 'medium', 'long'),
    defaultValue: 'medium',
  },
  skillLevel: {
    type: DataTypes.ENUM('entry', 'intermediate', 'expert'),
    defaultValue: 'intermediate',
  },
  paymentType: {
    type: DataTypes.ENUM('fixed', 'hourly'),
    defaultValue: 'fixed',
  },
  location: {
    type: DataTypes.STRING,
    defaultValue: 'Remote',
  },
  status: {
    type: DataTypes.ENUM('pending', 'open', 'in_progress', 'completed', 'cancelled'),
    defaultValue: 'open',
  },
  deadline: {
    type: DataTypes.DATE,
  },
}, {
  timestamps: true,
  indexes: [
    { fields: ['status'] },
    { fields: ['location'] },
    { fields: ['clientId'] },
    { fields: ['skillLevel'] },
    { fields: ['duration'] }
  ]
});

module.exports = Job;
