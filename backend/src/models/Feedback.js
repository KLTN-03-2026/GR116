const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Feedback = sequelize.define('Feedback', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  userId: {
    type: DataTypes.UUID,
    allowNull: false,
  },
  suggestionId: {
    type: DataTypes.STRING, // ID from ChromaDB matches
    allowNull: false,
  },
  isHelpful: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
  },
  comment: {
    type: DataTypes.TEXT,
  },
}, {
  timestamps: true,
});

module.exports = Feedback;
