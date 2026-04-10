const { Profile, User, Job, Proposal, Contract, Favorite, Invitation, sequelize } = require('../models');
const { Op } = require('sequelize');
const path = require('path');

const getProfile = async (req, res) => {
  try {
    let profile = await Profile.findOne({
      where: { userId: req.user.id },
      include: [{ model: User, as: 'user', attributes: ['fullName', 'email', 'avatar'] }]
    });

    // Auto-create empty profile for new users instead of returning 404
    if (!profile) {
      profile = await Profile.create({ userId: req.user.id });
      // Re-fetch with include
      profile = await Profile.findOne({
        where: { userId: req.user.id },
        include: [{ model: User, as: 'user', attributes: ['fullName', 'email', 'avatar'] }]
      });
    }

    res.json(profile);
  } catch (error) {
    console.error('Get Profile Error:', error);
    res.status(500).json({ message: 'Lỗi hệ thống khi lấy profile.' });
  }
};

const updateProfile = async (req, res) => {
  try {
    const { bio, skills, experience, portfolioLinks, location, rateHourly, currency, availability } = req.body;
    
    let profile = await Profile.findOne({ where: { userId: req.user.id } });

    if (!profile) {
      // Create new profile if not exists
      profile = await Profile.create({
        userId: req.user.id,
        bio,
        skills,
        experience,
        portfolioLinks,
        location,
        rateHourly,
        currency,
        availability
      });
    } else {
      // Update existing
      await profile.update({
        bio,
        skills,
        experience,
        portfolioLinks,
        location,
        rateHourly,
        currency,
        availability
      });
    }

    // Trigger AI Ingestion
    const { triggerIngestion } = require('../utils/aiHelper');
    triggerIngestion('profile', profile);

    res.json({ message: 'Cập nhật profile thành công.', profile });
  } catch (error) {
    console.error('Update Profile Error:', error);
    res.status(500).json({ message: 'Lỗi hệ thống khi cập nhật profile.' });
  }
};

const uploadAvatar = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Không tìm thấy file ảnh.' });
    }

    // Build a URL path the frontend can use (served as static from /uploads)
    const avatarUrl = `/uploads/${req.file.filename}`;

    await User.update({ avatar: avatarUrl }, { where: { id: req.user.id } });

    res.json({ message: 'Cập nhật ảnh đại diện thành công.', avatar: avatarUrl });
  } catch (error) {
    console.error('Upload Avatar Error:', error);
    res.status(500).json({ message: 'Lỗi hệ thống khi cập nhật ảnh đại diện.' });
  }
};

const getPublicProfile = async (req, res) => {
  try {
    let { id } = req.params;
    
    // Remove leading colon if present (sometimes happens with bad frontend URL construction)
    if (id && id.startsWith(':')) {
      id = id.substring(1);
    }

    if (!id) {
      return res.status(400).json({ message: 'ID người dùng không được để trống.' });
    }

    const profile = await Profile.findOne({
      where: { userId: id },
      include: [{ model: User, as: 'user', attributes: ['id', 'fullName', 'avatar', 'role'] }]
    });

    if (!profile) {
      const user = await User.findByPk(id, { attributes: ['id', 'fullName', 'avatar', 'role'] });
      
      // If user completely missing, return a virtual object to satisfy Chat UI
      const userData = user ? user.get({ plain: true }) : { 
        id, 
        fullName: 'Người dùng (Đã xóa)', 
        avatar: null, 
        role: 'unknown' 
      };

      return res.json({
        userId: id,
        user: userData,
        bio: user ? '' : 'Người dùng này không còn tồn tại trên hệ thống.',
        skills: [],
        experience: [],
        portfolioLinks: [],
        isFavorited: false,
        isGhost: !user
      });
    }

    const pData = profile.get({ plain: true });
    if (req.user) {
      const fav = await Favorite.findOne({ 
        where: { userId: req.user.id, targetId: id, type: 'freelancer' } 
      });
      pData.isFavorited = !!fav;
    }
    res.json(pData);
  } catch (error) {
    console.error('Get Public Profile Error:', error);
    res.status(500).json({ message: 'Lỗi hệ thống.' });
  }
};

const searchProfiles = async (req, res) => {
  try {
    const { query, location, skills, minRate, maxRate, availability, sortBy } = req.query;
    
    const where = { 
      // Only search for freelancers by default in this view
      // We'll join with User to check role if needed, or assume Profile table only contains freelancers or handles it.
      // In this system, every user has a profile, so we filter by User.role === 'freelancer'
    };

    const userWhere = { role: 'freelancer' };
    if (query) {
      userWhere.fullName = { [Op.like]: `%${query}%` };
    }

    if (location) where.location = { [Op.like]: `%${location}%` };
    if (availability) where.availability = availability;
    
    if (minRate || maxRate) {
        where.rateHourly = {};
        if (minRate) where.rateHourly[Op.gte] = parseFloat(minRate);
        if (maxRate) where.rateHourly[Op.lte] = parseFloat(maxRate);
    }

    if (skills) {
        const skillArray = skills.split(',').map(s => s.trim());
        where[Op.or] = skillArray.map(skill => ({
            skills: { [Op.like]: `%${skill}%` }
        }));
    }

    let order = [];
    if (sortBy === 'rating_desc') order = [['clientRating', 'DESC']];
    else if (sortBy === 'price_asc') order = [['rateHourly', 'ASC']];
    else if (sortBy === 'newest') order = [['createdAt', 'DESC']];

    const profiles = await Profile.findAll({
      where,
      include: [{ 
        model: User, 
        as: 'user', 
        where: userWhere,
        attributes: ['id', 'fullName', 'avatar', 'email'] 
      }],
      order: order.length > 0 ? order : [['clientRating', 'DESC']]
    });

    // Check favorites if user logged in
    let favoriteIds = new Set();
    if (req.user) {
      const favorites = await Favorite.findAll({
        where: { userId: req.user.id, type: 'freelancer' },
        attributes: ['targetId']
      });
      favoriteIds = new Set(favorites.map(f => f.targetId));
    }

    const enrichedProfiles = profiles.map(p => {
      const pData = p.get({ plain: true });
      pData.isFavorited = favoriteIds.has(p.userId);
      return pData;
    });

    res.json(enrichedProfiles);
  } catch (error) {
    console.error('Search Profiles Error:', error);
    res.status(500).json({ message: 'Lỗi hệ thống khi tìm kiếm ứng viên.' });
  }
};

const getUserAnalytics = async (req, res) => {
  try {
    let userId = req.query.userId || req.query.id || req.user.id;
    
    // Remove leading colon if present
    if (typeof userId === 'string' && userId.startsWith(':')) {
      userId = userId.substring(1);
    }

    const targetUser = await User.findByPk(userId);
    
    if (!targetUser) {
        return res.status(404).json({ message: 'Người dùng không tồn tại.' });
    }

    const role = targetUser.role;

    if (role === 'freelancer') {
      const totalProposals = await Proposal.count({ where: { freelancerId: userId } });
      const totalInvitations = await Invitation.count({ where: { freelancerId: userId } });
      
      const contracts = await Contract.findAll({ 
        where: { 
          freelancerId: userId,
          status: ['signed', 'paid', 'completed']
        } 
      });

      const totalSuccessCount = contracts.length;
      const totalEarnings = contracts.reduce((sum, c) => sum + parseFloat(c.budget), 0);
      const successRate = totalProposals > 0 ? (totalSuccessCount / totalProposals) * 100 : 0;

      return res.json({
        matchHistory: totalProposals + totalInvitations,
        successRate: successRate.toFixed(1),
        earningsEstimated: totalEarnings,
        activeContracts: contracts.filter(c => c.status === 'signed' || c.status === 'paid').length,
        completedJobs: contracts.filter(c => c.status === 'completed').length
      });
    } else {
      // Client Role
      const totalJobsPosted = await Job.count({ where: { clientId: userId } });
      
      const contracts = await Contract.findAll({ 
        where: { 
          clientId: userId,
          status: ['signed', 'paid', 'completed']
        } 
      });

      const hiredJobsCount = new Set(contracts.map(c => c.jobId)).size;
      const totalSpent = contracts.reduce((sum, c) => sum + parseFloat(c.budget), 0);
      const hiringRate = totalJobsPosted > 0 ? (hiredJobsCount / totalJobsPosted) * 100 : 0;
      const avgCost = hiredJobsCount > 0 ? totalSpent / hiredJobsCount : 0;

      return res.json({
        jobsPosted: totalJobsPosted,
        hiringRate: hiringRate.toFixed(1),
        totalSpent: totalSpent,
        avgCost: avgCost.toFixed(1),
        activeContracts: contracts.filter(c => c.status === 'signed' || c.status === 'paid').length
      });
    }
  } catch (error) {
    console.error('Get User Analytics Error:', error);
    res.status(500).json({ message: 'Lỗi hệ thống khi lấy dữ liệu phân tích.' });
  }
};

const deleteProfile = async (req, res) => {
  try {
    await Profile.destroy({ where: { userId: req.user.id } });
    res.json({ message: 'Đã xóa hồ sơ thành công.' });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi hệ thống khi xóa hồ sơ.' });
  }
};

module.exports = { 
  getProfile, 
  updateProfile, 
  uploadAvatar, 
  deleteProfile,
  getPublicProfile, 
  searchProfiles,
  getUserAnalytics 
};
