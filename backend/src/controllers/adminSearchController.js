const { User, Job, AdminLog } = require('../models');
const { Op } = require('sequelize');

/**
 * Performs a global search across Users, Jobs, and Admin Logs.
 */
const globalSearch = async (req, res) => {
  try {
    const { q } = req.query;
    if (!q || q.trim() === '') {
      return res.json({ users: [], jobs: [], logs: [] });
    }

    const query = q.trim();

    // 1. Search Users (Name, Email)
    const users = await User.findAll({
      where: {
        [Op.or]: [
          { fullName: { [Op.like]: `%${query}%` } },
          { email: { [Op.like]: `%${query}%` } }
        ]
      },
      limit: 5,
      attributes: ['id', 'fullName', 'email', 'role']
    });

    // 2. Search Jobs (Title)
    const jobs = await Job.findAll({
      where: {
        title: { [Op.like]: `%${query}%` }
      },
      limit: 5,
      attributes: ['id', 'title', 'status', 'budgetMin', 'budgetMax']
    });

    // 3. Search Admin Logs (Action, Details)
    const logs = await AdminLog.findAll({
      where: {
        [Op.or]: [
          { action: { [Op.like]: `%${query}%` } },
          { details: { [Op.like]: `%${query}%` } }
        ]
      },
      limit: 5,
      order: [['createdAt', 'DESC']]
    });

    res.json({
      users,
      jobs,
      logs
    });
  } catch (error) {
    console.error('Global Search Error:', error);
    res.status(500).json({ message: 'Lỗi máy chủ khi thực hiện tìm kiếm.' });
  }
};

module.exports = { globalSearch };
