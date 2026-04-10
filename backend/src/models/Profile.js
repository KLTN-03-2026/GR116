const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Profile = sequelize.define('Profile', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  userId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'Users',
      key: 'id',
    },
  },
  bio: {
    type: DataTypes.TEXT,
  },
  skills: {
    type: DataTypes.JSON, // Stores array of skills
  },
  experience: {
    type: DataTypes.JSON, // Stores array of project objects { title, description }
  },
  portfolioLinks: {
    type: DataTypes.JSON,
  },
  location: {
    type: DataTypes.STRING,
  },
  rateHourly: {
    type: DataTypes.DECIMAL(10, 2),
  },
  currency: {
    type: DataTypes.STRING,
    defaultValue: 'USD',
  },
  availability: {
    type: DataTypes.STRING,
    defaultValue: 'available',
    validate: {
      isIn: [['available', 'busy', 'unavailable']],
    },
  },
  totalSpent: {
    type: DataTypes.DECIMAL(15, 2),
    defaultValue: 0,
  },
  clientRating: {
    type: DataTypes.DECIMAL(3, 2),
    defaultValue: 0,
  },
  averageRating: {
    type: DataTypes.DECIMAL(3, 2),
    defaultValue: 0,
  },
  isVerified: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
}, {
  timestamps: true,
  indexes: [
    { fields: ['userId'] },
    { fields: ['isVerified'] }
  ]
});

module.exports = Profile;
