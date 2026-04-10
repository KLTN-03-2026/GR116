const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Contract = sequelize.define('Contract', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  jobId: {
    type: DataTypes.UUID,
    allowNull: false,
  },
  freelancerId: {
    type: DataTypes.UUID,
    allowNull: false,
  },
  clientId: {
    type: DataTypes.UUID,
    allowNull: false,
  },
  terms: {
    type: DataTypes.TEXT,
    allowNull: false,
  },
  budget: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
  },
  status: {
    type: DataTypes.ENUM('draft', 'sent', 'signed', 'paid', 'payment_failed', 'completed', 'cancelled'),
    defaultValue: 'draft',
  },
  isFinalized: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
  lastModifiedBy: {
    type: DataTypes.UUID,
  },
  contractFileUrl: {
    type: DataTypes.STRING,
  },
}, {
  timestamps: true,
});

module.exports = Contract;
