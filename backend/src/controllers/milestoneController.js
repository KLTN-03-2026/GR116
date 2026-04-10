const { Milestone, Contract, Job, User } = require('../models');

/**
 * Client tạo Milestones cho hợp đồng
 */
const createMilestones = async (req, res) => {
  try {
    const { contractId, milestones } = req.body;
    const contract = await Contract.findByPk(contractId);

    if (!contract) return res.status(404).json({ message: 'Hợp đồng không tồn tại.' });
    if (contract.clientId !== req.user.id) {
      return res.status(403).json({ message: 'Bạn không có quyền quản lý hợp đồng này.' });
    }

    // Validate total amount doesn't exceed contract budget
    const totalAmount = milestones.reduce((sum, m) => sum + parseFloat(m.amount), 0);
    if (totalAmount > parseFloat(contract.budget)) {
      return res.status(400).json({ message: 'Tổng ngân sách milestone vượt quá giá trị hợp đồng.' });
    }

    const createdMilestones = await Promise.all(
      milestones.map(m => Milestone.create({
        contractId,
        title: m.title,
        description: m.description,
        amount: m.amount,
        status: 'pending'
      }))
    );

    res.status(201).json(createdMilestones);
  } catch (error) {
    console.error('Create Milestones Error:', error);
    res.status(500).json({ message: 'Lỗi hệ thống.' });
  }
};

/**
 * Freelancer nộp bằng chứng hoàn thành milestone
 */
const submitProof = async (req, res) => {
  try {
    const { milestoneId } = req.params;
    const { proofDescription } = req.body;
    const proofFileUrl = req.file ? `/uploads/proofs/${req.file.filename}` : null;

    const milestone = await Milestone.findByPk(milestoneId, {
      include: [{ model: Contract, as: 'contract' }]
    });

    if (!milestone) return res.status(404).json({ message: 'Milestone không tồn tại.' });
    if (milestone.contract.freelancerId !== req.user.id) {
      return res.status(403).json({ message: 'Bạn không có quyền bình luận về milestone này.' });
    }

    milestone.proofDescription = proofDescription;
    if (proofFileUrl) milestone.proofFileUrl = proofFileUrl;
    milestone.status = 'submitted';
    await milestone.save();

    res.json({ message: 'Đã nộp minh chứng thành công.', milestone });
  } catch (error) {
    console.error('Submit Proof Error:', error);
    res.status(500).json({ message: 'Lỗi hệ thống.' });
  }
};

/**
 * Client phê duyệt milestone
 */
const approveMilestone = async (req, res) => {
  try {
    const { milestoneId } = req.params;
    const milestone = await Milestone.findByPk(milestoneId, {
      include: [{ model: Contract, as: 'contract' }]
    });

    if (!milestone) return res.status(404).json({ message: 'Milestone không tồn tại.' });
    if (milestone.contract.clientId !== req.user.id) {
      return res.status(403).json({ message: 'Bạn không có quyền duyệt milestone này.' });
    }

    milestone.status = 'completed';
    milestone.completedAt = new Date();
    await milestone.save();

    // Logic thanh toán Mock (có thể tích hợp VNPAY payout ở đây sau)
    res.json({ message: 'Milestone đã được phê duyệt.', milestone });
  } catch (error) {
    console.error('Approve Milestone Error:', error);
    res.status(500).json({ message: 'Lỗi hệ thống.' });
  }
};

/**
 * Lấy danh sách milestones của một hợp đồng
 */
const getContractMilestones = async (req, res) => {
  try {
    const { contractId } = req.params;
    const milestones = await Milestone.findAll({ 
      where: { contractId },
      order: [['createdAt', 'ASC']]
    });
    res.json(milestones);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi hệ thống.' });
  }
};

module.exports = {
  createMilestones,
  submitProof,
  approveMilestone,
  getContractMilestones
};
