const { Invitation, Job, User, Profile } = require('../models');
const axios = require('axios');

const sendInvite = async (req, res) => {
  try {
    const { jobId, freelancerId, message } = req.body;
    
    // Check if invitation already exists
    const existing = await Invitation.findOne({ where: { jobId, freelancerId } });
    if (existing) return res.status(400).json({ message: 'Bạn đã gửi lời mời cho ứng viên này.' });

    const invitation = await Invitation.create({
      jobId,
      freelancerId,
      clientId: req.user.id,
      message
    });

    // Notify freelancer
    const { sendNotification } = require('../config/socket');
    sendNotification(freelancerId, 'new_invite', `Bạn có lời mời mới cho công việc: ${jobId}`, { jobId });

    res.status(201).json({ message: 'Gửi lời mời thành công.', invitation });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi hệ thống.' });
  }
};

const generateInviteMessage = async (req, res) => {
  try {
    const { jobId, freelancerId } = req.body;
    const job = await Job.findByPk(jobId);
    const freelancer = await User.findByPk(freelancerId, {
      include: [{ model: Profile, as: 'profile' }]
    });

    if (!job || !freelancer) {
      return res.status(404).json({ message: 'Không tìm thấy công việc hoặc ứng viên.' });
    }

    const aiRes = await axios.post(`${process.env.AI_SERVICE_URL || 'http://localhost:8001'}/api/v1/generate/invite`, {
      job_title: job.title,
      freelancer_name: freelancer.fullName,
      skills_match: freelancer.profile?.skills || [],
      additional_context: `Dự án này yêu cầu trình độ ${job.skillLevel}.`
    });

    res.json({ status: 'success', message: aiRes.data.message });
  } catch (error) {
    console.error('AI Invite Gen Error:', error.message);
    res.status(500).json({ message: 'Lỗi khi soạn thảo lời mời bằng AI.' });
  }
};

const getInvitations = async (req, res) => {
  try {
    const invities = await Invitation.findAll({
      where: { freelancerId: req.user.id },
      include: [
        { model: Job, as: 'job' },
        { model: User, as: 'client', attributes: ['fullName', 'avatar'] }
      ]
    });
    res.json(invities);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi hệ thống.' });
  }
};

const respondToInvite = async (req, res) => {
  try {
    const { status } = req.body;
    const invite = await Invitation.findByPk(req.params.id);
    if (!invite) return res.status(404).json({ message: 'Không tìm thấy lời mời.' });
    
    await invite.update({ status });
    res.json({ message: `Đã ${status === 'accepted' ? 'chấp nhận' : 'từ chối'} lời mời.` });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi hệ thống.' });
  }
};

module.exports = { sendInvite, generateInviteMessage, getInvitations, respondToInvite };
