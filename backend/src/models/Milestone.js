const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Milestone = sequelize.define('Milestone', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  contractId: {
    type: DataTypes.UUID,
    allowNull: false,
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  description: {
    type: DataTypes.TEXT,
  },
  amount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
  },
  status: {
    type: DataTypes.ENUM('pending', 'submitted', 'completed', 'paid'),
    defaultValue: 'pending',
  },
  proofFileUrl: {
    type: DataTypes.STRING,
  },
  proofDescription: {
    type: DataTypes.TEXT,
  },
  completedAt: {
    type: DataTypes.DATE,
  },
}, {
  timestamps: true,
});

module.exports = Milestone;
