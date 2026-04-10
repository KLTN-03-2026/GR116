const { sequelize } = require('../config/database');
const User = require('./User');
const Profile = require('./Profile');
const Job = require('./Job');
const Contract = require('./Contract');
const Invitation = require('./Invitation');
const Proposal = require('./Proposal');
const Milestone = require('./Milestone');
const Message = require('./Message');
const Feedback = require('./Feedback');
const Report = require('./Report');
const Review = require('./Review');
const Favorite = require('./Favorite');
const Certificate = require('./Certificate');
const AdminLog = require('./AdminLog');
const Setting = require('./Setting');

// --- Associations ---

// User <-> Profile (1:1)
User.hasOne(Profile, { foreignKey: 'userId', as: 'profile' });
Profile.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// User <-> Job (Client: 1:N)
User.hasMany(Job, { foreignKey: 'clientId', as: 'postedJobs' });
Job.belongsTo(User, { foreignKey: 'clientId', as: 'client' });

// Job <-> Invitation (1:N)
Job.hasMany(Invitation, { foreignKey: 'jobId', as: 'invitations' });
Invitation.belongsTo(Job, { foreignKey: 'jobId', as: 'job' });

// Job <-> Proposal (1:N)
Job.hasMany(Proposal, { foreignKey: 'jobId', as: 'proposals' });
Proposal.belongsTo(Job, { foreignKey: 'jobId', as: 'job' });

// User <-> Proposal (Freelancer: 1:N)
User.hasMany(Proposal, { foreignKey: 'freelancerId', as: 'proposals' });
Proposal.belongsTo(User, { foreignKey: 'freelancerId', as: 'freelancer' });

// User <-> Invitation (Freelancer: 1:N)
User.hasMany(Invitation, { foreignKey: 'freelancerId', as: 'receivedInvitations' });
Invitation.belongsTo(User, { foreignKey: 'freelancerId', as: 'freelancer' });

// Contract Associations
Job.hasMany(Contract, { foreignKey: 'jobId', as: 'contracts' });
Contract.belongsTo(Job, { foreignKey: 'jobId', as: 'job' });

User.hasMany(Contract, { foreignKey: 'clientId', as: 'clientContracts' });
Contract.belongsTo(User, { foreignKey: 'clientId', as: 'client' });

User.hasMany(Contract, { foreignKey: 'freelancerId', as: 'freelancerContracts' });
Contract.belongsTo(User, { foreignKey: 'freelancerId', as: 'freelancer' });

// Contract <-> Milestone (1:N)
Contract.hasMany(Milestone, { foreignKey: 'contractId', as: 'milestones' });
Milestone.belongsTo(Contract, { foreignKey: 'contractId', as: 'contract' });

// Messages
User.hasMany(Message, { foreignKey: 'senderId', as: 'sentMessages' });
User.hasMany(Message, { foreignKey: 'receiverId', as: 'receivedMessages' });
Message.belongsTo(User, { foreignKey: 'senderId', as: 'sender' });
Message.belongsTo(User, { foreignKey: 'receiverId', as: 'receiver' });

// Reviews
User.hasMany(Review, { foreignKey: 'reviewerId', as: 'givenReviews' });
User.hasMany(Review, { foreignKey: 'reviewedId', as: 'receivedReviews' });
Review.belongsTo(User, { foreignKey: 'reviewerId', as: 'reviewer' });
Review.belongsTo(User, { foreignKey: 'reviewedId', as: 'reviewed' });

// Favorites
User.hasMany(Favorite, { foreignKey: 'userId', as: 'favorites' });
Favorite.belongsTo(User, { foreignKey: 'userId', as: 'user' });
Favorite.belongsTo(Job, { foreignKey: 'jobId', as: 'job' });

// Admin Logs
User.hasMany(AdminLog, { foreignKey: 'adminId', as: 'adminLogs' });
AdminLog.belongsTo(User, { foreignKey: 'adminId', as: 'admin' });

// Certificates
User.hasMany(Certificate, { foreignKey: 'userId', as: 'certificates' });
Certificate.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// Reports
User.hasMany(Report, { foreignKey: 'reporterId', as: 'reportsMade' });
Report.belongsTo(User, { foreignKey: 'reporterId', as: 'reporter' });

module.exports = {
  sequelize,
  User,
  Profile,
  Job,
  Contract,
  Invitation,
  Proposal,
  Milestone,
  Message,
  Feedback,
  Report,
  Review,
  Favorite,
  Certificate,
  AdminLog,
  Setting
};
