const { 
  User, 
  Job, 
  Profile, 
  Contract, 
  Report, 
  AdminLog, 
  Certificate,
  Proposal,
  Invitation,
  sequelize 
} = require('../models');
const { Op } = require('sequelize');

const getSystemStats = async (req, res) => {
  try {
    const totalUsers = await User.count();
    const totalJobs = await Job.count();
    const totalContracts = await Contract.count();
    const activeContracts = await Contract.count({ where: { status: 'signed' } });
    
    // Total Matching = Proposals + Invitations
    const totalProposals = await Proposal.count();
    const totalInvitations = await Invitation.count();
    const totalMatching = totalProposals + totalInvitations;

    // Active Users in last 24 hours
    const activeUsers = await User.count({
      where: {
        updatedAt: { [Op.gte]: new Date(Date.now() - 24 * 60 * 60 * 1000) }
      }
    });

    res.json({
      totalUsers,
      totalJobs,
      totalContracts,
      activeContracts,
      totalMatching,
      activeUsers
    });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi hệ thống.' });
  }
};

const getUsers = async (req, res) => {
    try {
        const users = await User.findAll({ attributes: { exclude: ['password'] } });
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: 'Lỗi hệ thống.' });
    }
};

const getAnalytics = async (req, res) => {
    try {
        const userGrowth = await User.findAll({
            attributes: [
                [sequelize.fn('DATE_FORMAT', sequelize.col('createdAt'), '%Y-%m'), 'month'],
                [sequelize.fn('COUNT', sequelize.col('id')), 'count']
            ],
            group: ['month'],
            order: [['month', 'ASC']]
        });

        const jobGrowth = await Job.findAll({
            attributes: [
                [sequelize.fn('DATE_FORMAT', sequelize.col('createdAt'), '%Y-%m'), 'month'],
                [sequelize.fn('COUNT', sequelize.col('id')), 'count']
            ],
            group: ['month'],
            order: [['month', 'ASC']]
        });

        res.json({ userGrowth, jobGrowth });
    } catch (error) {
        res.status(500).json({ message: 'Lỗi hệ thống.' });
    }
};

const toggleUserLock = async (req, res) => {
    try {
        const user = await User.findByPk(req.params.id);
        if (!user) return res.status(404).json({ message: 'Không tìm thấy người dùng.' });
        await user.update({ isActive: !user.isActive });
        res.json({ message: `Người dùng đã được ${user.isActive ? 'mở khóa' : 'khóa'}.`, user });
    } catch (error) {
        res.status(500).json({ message: 'Lỗi hệ thống.' });
    }
};

const updateUserRole = async (req, res) => {
    try {
        const { role } = req.body;
        const user = await User.findByPk(req.params.id);
        if (!user) return res.status(404).json({ message: 'Không tìm thấy người dùng.' });
        await user.update({ role });
        res.json({ message: 'Cập nhật role thành công.', user });
    } catch (error) {
        res.status(500).json({ message: 'Lỗi hệ thống.' });
    }
};

const getModerationQueue = async (req, res) => {
    try {
        const pendingJobs = await Job.findAll({ where: { status: 'pending' } });
        const reports = await Report.findAll({ where: { status: 'pending' } });
        res.json({ pendingJobs, reports });
    } catch (error) {
        res.status(500).json({ message: 'Lỗi hệ thống.' });
    }
};

const moderateJob = async (req, res) => {
    try {
        const { status } = req.body; // 'open', 'cancelled', etc.
        const job = await Job.findByPk(req.params.id);
        if (!job) return res.status(404).json({ message: 'Không tìm thấy công việc.' });
        
        await job.update({ status });
        
        await AdminLog.create({
            adminId: req.user.id,
            action: 'MODERATE_JOB',
            details: `Updated job ${job.id} status to ${status}`,
            targetId: job.id
        });

        res.json({ message: 'Cập nhật trạng thái công việc thành công.', job });
    } catch (error) {
        res.status(500).json({ message: 'Lỗi hệ thống.' });
    }
};

const getAllPayments = async (req, res) => {
    try {
        const payments = await Contract.findAll({
            where: { status: ['paid', 'payment_failed'] },
            order: [['updatedAt', 'DESC']]
        });
        res.json(payments);
    } catch (error) {
        res.status(500).json({ message: 'Lỗi hệ thống.' });
    }
};

const resolveReport = async (req, res) => {
    try {
        const { status } = req.body; // 'resolved', 'dismissed'
        const report = await Report.findByPk(req.params.id);
        if (!report) return res.status(404).json({ message: 'Không tìm thấy báo cáo.' });
        
        await report.update({ status });
        
        await AdminLog.create({
            adminId: req.user.id,
            action: 'RESOLVE_REPORT',
            details: `Report ${report.id} set to ${status}`,
            targetId: report.id
        });

        res.json({ message: 'Đã xử lý báo cáo.', report });
    } catch (error) {
        res.status(500).json({ message: 'Lỗi hệ thống.' });
    }
};

const getAdminLogs = async (req, res) => {
    try {
        const logs = await AdminLog.findAll({ order: [['createdAt', 'DESC']] });
        res.json(logs);
    } catch (error) {
        res.status(500).json({ message: 'Lỗi hệ thống.' });
    }
};

const getCertificatesToVerify = async (req, res) => {
    try {
        const certificates = await Certificate.findAll({
            where: { status: 'pending' },
            include: [{ model: User, as: 'user', attributes: ['fullName', 'email'] }]
        });
        res.json(certificates);
    } catch (error) {
        res.status(500).json({ message: 'Lỗi hệ thống.' });
    }
};

const getMatches = async (req, res) => {
    try {
        const proposals = await Proposal.findAll({
            limit: 25,
            order: [['createdAt', 'DESC']],
            include: [
                { model: Job, as: 'job', attributes: ['title'] },
                { model: User, as: 'freelancer', attributes: ['fullName', 'avatar'] }
            ]
        });

        const invitations = await Invitation.findAll({
            limit: 25,
            order: [['createdAt', 'DESC']],
            include: [
                { model: Job, as: 'job', attributes: ['title'] },
                { model: User, as: 'freelancer', attributes: ['fullName', 'avatar'] }
            ]
        });

        const matches = [
            ...proposals.map(p => ({ ...p.toJSON(), type: 'proposal' })),
            ...invitations.map(i => ({ ...i.toJSON(), type: 'invitation' }))
        ].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

        res.json(matches);
    } catch (error) {
        console.error('Get Matches Error:', error);
        res.status(500).json({ message: 'Lỗi hệ thống khi lấy danh sách Match.' });
    }
};

const verifyCertificate = async (req, res) => {
    try {
        const { status } = req.body; // 'verified', 'rejected'
        const certificate = await Certificate.findByPk(req.params.id);
        if (!certificate) return res.status(404).json({ message: 'Không tìm thấy chứng chỉ.' });
        
        await certificate.update({ status });
        
        await AdminLog.create({
            adminId: req.user.id,
            action: 'VERIFY_CERTIFICATE',
            details: `Certificate ${certificate.id} set to ${status}`,
            targetId: certificate.id
        });

        res.json({ message: 'Cập nhật trạng thái chứng chỉ thành công.', certificate });
    } catch (error) {
        res.status(500).json({ message: 'Lỗi hệ thống.' });
    }
};

module.exports = { 
  getSystemStats, 
  getUsers, 
  getAnalytics, 
  toggleUserLock, 
  updateUserRole, 
  getModerationQueue,
  moderateJob,
  getAllPayments,
  resolveReport,
  getAdminLogs,
  getCertificatesToVerify,
  verifyCertificate,
  getMatches
};
