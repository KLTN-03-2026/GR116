const { Job, User, Profile, Proposal, Favorite, sequelize } = require('../models');
const { sendNotification } = require('../config/socket');
const axios = require('axios');
const { Op } = require('sequelize');

const createJob = async (req, res) => {
  try {
    const { title, description, requiredSkills, budgetMin, budgetMax, currency, duration, skillLevel, paymentType, location, deadline } = req.body;
    
    const job = await Job.create({
      clientId: req.user.id,
      title,
      description,
      requiredSkills,
      budgetMin: parseFloat(budgetMin),
      budgetMax: parseFloat(budgetMax),
      currency: currency || 'USD',
      duration,
      skillLevel,
      paymentType,
      location,
      deadline
    });

    // Trigger AI Ingestion
    const { triggerIngestion } = require('../utils/aiHelper');
    triggerIngestion('job', job);

    // --- AI Matching Notification Trigger ---
    // Notify freelancers who match this new job
    (async () => {
      try {
        const aiServiceUrl = process.env.AI_SERVICE_URL || 'http://localhost:8001';
        const aiRes = await axios.post(`${aiServiceUrl}/api/v1/query`, {
          text: `${job.title} ${job.description} ${job.requiredSkills.join(' ')}`,
          top_k: 8
        });

        if (aiRes.data.status === 'success') {
          for (const match of aiRes.data.matches) {
             if (match.score >= 70) { // Only notify high matches
               await sendNotification(
                 match.id, 
                 'match', 
                 `🤖 AI Match: Có công việc mới "${job.title}" cực kỳ phù hợp với kỹ năng của bạn (Khớp ${match.score}%)!`,
                 { jobId: job.id, score: match.score }
               );
             }
          }
        }
      } catch (err) {
        console.error('[AI Matching Notification Error]:', err.message);
      }
    })();
    // ----------------------------------------

    res.status(201).json({ message: 'Đăng tin tuyển dụng thành công.', job });
  } catch (error) {
    console.error('Create Job Error:', error);
    res.status(500).json({ message: 'Lỗi hệ thống khi đăng tin.' });
  }
};

const calculateMatchScore = (jobSkills, userSkills) => {
  if (!jobSkills || !userSkills || jobSkills.length === 0) return 0;
  const matches = jobSkills.filter(skill => 
    userSkills.some(uSkill => uSkill.toLowerCase().includes(skill.toLowerCase()))
  );
  return Math.round((matches.length / jobSkills.length) * 100);
};

const getMyJobs = async (req, res) => {
  try {
    const jobs = await Job.findAll({
      where: { clientId: req.user.id },
      include: [
        { 
          model: User, 
          as: 'client', 
          attributes: ['fullName', 'avatar'],
          include: [{ model: Profile, as: 'profile', attributes: ['clientRating', 'totalSpent', 'isVerified'] }]
        }
      ],
      attributes: {
        include: [
          [
            sequelize.literal(`(SELECT COUNT(*) FROM Proposals WHERE Proposals.jobId = Job.id)`),
            'applicantsCount'
          ]
        ]
      },
      order: [['createdAt', 'DESC']]
    });

    res.json(jobs);
  } catch (error) {
    console.error('Get My Jobs Error:', error);
    res.status(500).json({ message: 'Lỗi hệ thống khi lấy danh sách công việc của bạn.' });
  }
};

const getJobs = async (req, res) => {
  try {
    const userId = req.user?.id;
    const userRole = req.user?.role;

    // Get user skills for AI Match calculation
    let userSkills = [];
    if (userId && userRole === 'freelancer') {
      const profile = await Profile.findOne({ where: { userId } });
      userSkills = profile?.skills || [];
    }

    const jobs = await Job.findAll({
      include: [
        { 
          model: User, 
          as: 'client', 
          attributes: ['fullName', 'avatar'],
          include: [{ model: Profile, as: 'profile', attributes: ['clientRating', 'totalSpent', 'isVerified'] }]
        }
      ],
      attributes: {
        include: [
          [
            sequelize.literal(`(SELECT COUNT(*) FROM Proposals WHERE Proposals.jobId = Job.id)`),
            'applicantsCount'
          ]
        ]
      },
      order: [['createdAt', 'DESC']]
    });

    // Check favorites if user logged in
    let favoriteIds = new Set();
    if (userId) {
      const favorites = await Favorite.findAll({
        where: { userId, type: 'job' },
        attributes: ['targetId']
      });
      favoriteIds = new Set(favorites.map(f => f.targetId));
    }

    const jobsWithStats = jobs.map(job => {
      const jobData = job.get({ plain: true });
      
      // Calculate AI Match Score if applicable
      if (userRole === 'freelancer') {
        jobData.matchScore = calculateMatchScore(jobData.requiredSkills, userSkills);
      }

      jobData.isFavorited = favoriteIds.has(job.id);

      return jobData;
    });

    res.json(jobsWithStats);
  } catch (error) {
    console.error('Get Jobs Error:', error);
    res.status(500).json({ message: 'Lỗi hệ thống khi lấy danh sách công việc.' });
  }
};

const searchJobs = async (req, res) => {
  try {
    const { query, location, minBudget, skillLevel, duration, paymentType } = req.query;
    const userId = req.user?.id;
    const userRole = req.user?.role;

    const aiServiceUrl = process.env.AI_SERVICE_URL || 'http://localhost:8001';
    let jobIds = [];
    let isAiSearch = false;

    try {
      const aiRes = await axios.post(`${aiServiceUrl}/api/v1/search`, {
        query: query || '',
        collection_name: 'jobs',
        location: location || undefined,
        min_budget: parseFloat(minBudget) || undefined
      });
      jobIds = [...new Set(aiRes.data.hits.map(h => h.id))];
      isAiSearch = true;
    } catch (aiError) {
      console.warn('[AI Search] Service unavailable or error. Falling back to SQL search.', aiError.message);
      
      const fallbackWhere = { status: 'open' };
      if (query) {
        fallbackWhere[Op.or] = [
          { title: { [Op.like]: `%${query}%` } },
          { description: { [Op.like]: `%${query}%` } }
        ];
      }
      if (location) fallbackWhere.location = { [Op.like]: `%${location}%` };
      
      const fallbackJobs = await Job.findAll({
        where: fallbackWhere,
        attributes: ['id'],
        limit: 100
      });
      jobIds = [...new Set(fallbackJobs.map(j => j.id))];
    }
    
    // Base filters
    const where = { id: { [Op.in]: jobIds }, status: 'open' };
    if (skillLevel) where.skillLevel = skillLevel;
    if (duration) where.duration = duration;
    if (paymentType) where.paymentType = paymentType;
    if (minBudget) where.budgetMin = { [Op.gte]: parseFloat(minBudget) };

    // Handle isSaved filter (Bookmarked Only)
    if (req.query.isSaved === 'true' && userId) {
        const favoriteJobIds = await Favorite.findAll({
            where: { userId, type: 'job' },
            attributes: ['targetId']
        }).then(favs => favs.map(f => f.targetId));
        
        where.id = { 
            [Op.and]: [
                { [Op.in]: jobIds },
                { [Op.in]: favoriteJobIds }
            ]
        };
    }

    // Sort logic
    let order = [];
    if (req.query.sortBy === 'newest') order = [['createdAt', 'DESC']];
    else if (req.query.sortBy === 'budget_desc') order = [['budgetMax', 'DESC']];
    else if (req.query.sortBy === 'budget_asc') order = [['budgetMin', 'ASC']];
    else if (req.query.sortBy === 'rating_desc') order = [[{ model: User, as: 'client' }, { model: Profile, as: 'profile' }, 'clientRating', 'DESC']];

    const jobs = await Job.findAll({
      where,
      include: [
        { 
          model: User, 
          as: 'client', 
          attributes: ['fullName', 'avatar'],
          include: [{ model: Profile, as: 'profile', attributes: ['clientRating', 'totalSpent', 'isVerified'] }]
        }
      ],
      attributes: {
        include: [
          [
            sequelize.literal(`(SELECT COUNT(*) FROM Proposals WHERE Proposals.jobId = Job.id)`),
            'applicantsCount'
          ]
        ]
      },
      order: order.length > 0 ? order : undefined
    });

    // Get user skills for AI Match calculation
    let userSkills = [];
    if (userId && userRole === 'freelancer') {
      const profile = await Profile.findOne({ where: { userId } });
      userSkills = profile?.skills || [];
    }

    // If using AI Search result and NO explicit sortBy, maintain AI ranking
    let results = jobs;
    if (isAiSearch && !req.query.sortBy) {
        results = jobIds.map(id => {
          const job = jobs.find(j => j.id === id);
          if (!job) return null;
          const jobData = job.get({ plain: true });
          if (userRole === 'freelancer') {
            jobData.matchScore = calculateMatchScore(jobData.requiredSkills, userSkills);
          }
          return jobData;
        }).filter(Boolean);
    } else {
        results = jobs.map(job => {
            const jobData = job.get({ plain: true });
            if (userRole === 'freelancer') {
                jobData.matchScore = calculateMatchScore(jobData.requiredSkills, userSkills);
            }
            return jobData;
        });
    }

    res.json(results);
  } catch (error) {
    console.error('Search Jobs Error:', error);
    res.status(500).json({ message: 'Lỗi hệ thống khi tìm kiếm.' });
  }
};

const getJobById = async (req, res) => {
  try {
    const job = await Job.findByPk(req.params.id, {
      include: [
        { 
          model: User, 
          as: 'client', 
          attributes: ['fullName', 'email', 'avatar'],
          include: [{ model: Profile, as: 'profile', attributes: ['clientRating', 'totalSpent', 'isVerified'] }]
        }
      ],
      attributes: {
        include: [
          [
            sequelize.literal(`(SELECT COUNT(*) FROM Proposals WHERE Proposals.jobId = Job.id)`),
            'applicantsCount'
          ]
        ]
      }
    });

    if (!job) return res.status(404).json({ message: 'Không tìm thấy công việc.' });
    
    const jobData = job.get({ plain: true });
    
    // Check if current user has applied
    if (req.user?.id && req.user.role === 'freelancer') {
      const proposal = await Proposal.findOne({ 
        where: { jobId: job.id, freelancerId: req.user.id } 
      });
      jobData.hasApplied = !!proposal;
    }

    res.json(jobData);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi hệ thống.' });
  }
};

const updateJob = async (req, res) => {
  try {
    const job = await Job.findByPk(req.params.id);
    if (!job) return res.status(404).json({ message: 'Không tìm thấy công việc.' });
    
    if (job.clientId !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Bạn không có quyền chỉnh sửa tin này.' });
    }

    await job.update(req.body);
    res.json({ message: 'Cập nhật thành công.', job });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi hệ thống.' });
  }
};

const getSimilarJobs = async (req, res) => {
  try {
    const { id } = req.params;
    const job = await Job.findByPk(id);
    if (!job) return res.status(404).json({ message: 'Không tìm thấy công việc.' });


    const similarJobs = await Job.findAll({
      where: {
        id: { [Op.ne]: id },
        status: 'open',
        [Op.or]: job.requiredSkills.length > 0 
          ? job.requiredSkills.map(skill => ({
              requiredSkills: { [Op.like]: `%${skill}%` }
            }))
          : []
      },
      limit: 3,

      include: [{ model: User, as: 'client', attributes: ['fullName', 'avatar'] }]
    });

    res.json(similarJobs);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi hệ thống.' });
  }
};

const getMarketStats = async (req, res) => {
  try {
    const totalJobs = await Job.count({ where: { status: 'open' } });
    const last24h = await Job.count({
      where: {
        status: 'open',
        createdAt: { [Op.gte]: new Date(Date.now() - 24 * 60 * 60 * 1000) }
      }
    });

    res.json({ totalJobs, last24h });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi hệ thống.' });
  }
};

const auditJobDescription = async (req, res) => {
  try {
    const { title, description, requiredSkills, budgetMin, budgetMax, currency } = req.body;
    
    const aiServiceUrl = process.env.AI_SERVICE_URL || 'http://localhost:8001';
    const response = await axios.post(`${aiServiceUrl}/api/v1/audit/job`, {
      title,
      description,
      required_skills: requiredSkills,
      budget_min: parseFloat(budgetMin),
      budget_max: parseFloat(budgetMax),
      currency: currency || 'USD'
    });

    res.json(response.data);
  } catch (error) {
    console.error('Audit Job Error:', error.message);
    res.status(500).json({ message: 'Lỗi hệ thống khi kiểm định tin tuyển dụng.' });
  }
};

module.exports = { createJob, getJobs, getMyJobs, getJobById, updateJob, searchJobs, getSimilarJobs, getMarketStats, auditJobDescription };
