const { 
  sequelize, 
  User, 
  Profile, 
  Job, 
  Invitation, 
  Contract, 
  Message, 
  Review, 
  Certificate, 
  Favorite, 
  Proposal, 
  Milestone, 
  Feedback,
  Report,
  AdminLog,
  Setting
} = require('./src/models');

const syncDatabase = async () => {
  try {
    console.log('🔄 Synchronizing database...');
    
    // Fix existing invalid JSON data in MySQL before syncing
    // Empty strings ('') are not valid JSON documents in MySQL 5.7+ / MariaDB
    try {
      console.log('🧹 Cleaning invalid JSON data...');
      await sequelize.query("UPDATE Profiles SET experience = NULL WHERE experience = ''");
      await sequelize.query("UPDATE Profiles SET skills = NULL WHERE skills = ''");
      await sequelize.query("UPDATE Profiles SET portfolioLinks = NULL WHERE portfolioLinks = ''");
      await sequelize.query("UPDATE Jobs SET requiredSkills = '[]' WHERE requiredSkills = ''");
    } catch (e) {
      // Ignore errors if tables don't exist yet
      console.log('ℹ️ Pre-sync cleanup skipped (tables may not exist).');
    }

    // Use alter: true to update existing tables without dropping them
    await sequelize.sync({ alter: true });
    console.log('✅ Database synchronized successfully.');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error synchronizing database:', error);
    process.exit(1);
  }
};

syncDatabase();
