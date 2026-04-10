const { Contract, Proposal, Job, User, Profile } = require('../models');
const { getIO, sendNotification } = require('../config/socket');
const { sendEmail, getNewProposalTemplate } = require('../utils/emailService');

const submitProposal = async (req, res) => {
  try {
    const { jobId, bidAmount, coverLetter } = req.body;
    const proposal = await Proposal.create({
      freelancerId: req.user.id,
      jobId,
      bidAmount,
      coverLetter
    });

    // Notify client via Socket and Email
    const job = await Job.findByPk(jobId, {
      include: [{ model: User, as: 'client', attributes: ['id', 'fullName', 'email'] }]
    });

    const freelancer = await User.findByPk(req.user.id, { attributes: ['fullName'] });

    if (job) {
      // 1. Web Notification (Socket)
      await sendNotification(
        job.clientId,
        'new_proposal',
        `Bạn có báo giá mới từ ${freelancer.fullName} cho dự án: ${job.title}`,
        { jobId, proposalId: proposal.id }
      );

      // 2. Email Notification
      if (job.client && job.client.email) {
        const htmlTemplate = getNewProposalTemplate(
          job.client.fullName, 
          freelancer.fullName, 
          job.title, 
          bidAmount, 
          coverLetter
        );
        await sendEmail(
          job.client.email,
          `Báo giá mới cho dự án: ${job.title}`,
          `Freelancer ${freelancer.fullName} vừa gửi báo giá cho dự án của bạn.`,
          htmlTemplate
        );
      }
    }

    res.status(201).json(proposal);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi hệ thống.' });
  }
};

const acceptProposal = async (req, res) => {
  try {
    const { id } = req.params;
    const proposal = await Proposal.findByPk(id, { include: [{ model: Job, as: 'job' }] });
    if (!proposal) return res.status(404).json({ message: 'Không tìm thấy báo giá.' });
    
    if (proposal.job.clientId !== req.user.id) {
        return res.status(403).json({ message: 'Bạn không có quyền chấp nhận báo giá này.' });
    }

    // 1. Update statuses
    await proposal.update({ status: 'accepted' });
    await Job.update({ status: 'in_progress' }, { where: { id: proposal.jobId } });

    // 2. Auto-create Contract Draft
    const contract = await Contract.create({
      jobId: proposal.jobId,
      freelancerId: proposal.freelancerId,
      clientId: req.user.id,
      terms: `Hợp đồng dựa trên báo giá #${proposal.id}.`,
      budget: proposal.bidAmount,
      status: 'sent'
    });

    // 3. Notify freelancer
    await sendNotification(
        proposal.freelancerId,
        'match',
        `Báo giá của bạn cho dự án "${proposal.job.title}" đã được chấp nhận!`,
        { contractId: contract.id }
    );

    res.json({ message: 'Đã chấp nhận báo giá và tạo hợp đồng dự thảo.', contract });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Lỗi hệ thống khi chấp nhận báo giá.' });
  }
};

const getJobProposals = async (req, res) => {
    try {
        const { jobId } = req.params;
        const proposals = await Proposal.findAll({ 
          where: { jobId },
          include: [
            { 
              model: User, 
              as: 'freelancer', 
              attributes: ['fullName', 'avatar'],
              include: [{ model: Profile, as: 'profile', attributes: ['rateHourly', 'location', 'averageRating'] }]
            }
          ],
          order: [['createdAt', 'DESC']]
        });
        res.json(proposals);
    } catch (error) {
        res.status(500).json({ message: 'Lỗi hệ thống.' });
    }
};

const getMyProposals = async (req, res) => {
  try {
    const proposals = await Proposal.findAll({ 
      where: { freelancerId: req.user.id },
      include: [{ model: Job, as: 'job', attributes: ['title', 'budgetMin', 'budgetMax', 'currency', 'status'] }],
      order: [['createdAt', 'DESC']]
    });
    res.json(proposals);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi hệ thống.' });
  }
};

module.exports = { submitProposal, getJobProposals, acceptProposal, getMyProposals };
