const fs = require('fs');
const path = require('path');
const { sequelize } = require('../models');

const triggerBackup = async () => {
  try {
    const backupDir = path.join(__dirname, '../../backups');
    if (!fs.existsSync(backupDir)) fs.mkdirSync(backupDir, { recursive: true });

    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `backup-${timestamp}.json`;
    const filePath = path.join(backupDir, filename);

    // Modern "Backup": Extract all tables to JSON for demonstration
    // In a real prod environment, use mysqldump or similar
    const data = {};
    const models = sequelize.models;
    
    for (const modelName in models) {
      data[modelName] = await models[modelName].findAll();
    }

    fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
    
    return { 
      success: true, 
      filename, 
      path: filePath, 
      size: fs.statSync(filePath).size,
      timestamp: new Date()
    };
  } catch (error) {
    console.error('Backup Error:', error);
    throw error;
  }
};

module.exports = { triggerBackup };
