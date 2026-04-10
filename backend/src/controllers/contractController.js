const { Contract, Invitation, Job, User } = require('../models');
const { jsPDF } = require('jspdf');
const fs = require('fs');
const path = require('path');
const axios = require('axios');

const generateContract = async (req, res) => {
  try {
    const { jobId, freelancerId, terms, budget } = req.body;

    const contract = await Contract.create({
      jobId,
      freelancerId,
      clientId: req.user.id,
      terms,
      budget
    });

    // Professional PDF Generation Logic
    const doc = new jsPDF();
    
    // Header
    doc.setFontSize(18);
    doc.setFont("helvetica", "bold");
    doc.text("CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM", 105, 20, { align: "center" });
    doc.setFontSize(14);
    doc.text("Độc lập - Tự do - Hạnh phúc", 105, 28, { align: "center" });
    doc.line(70, 30, 140, 30); // Underline header

    doc.setFontSize(22);
    doc.text("HỢP ĐỒNG DỊCH VỤ FREELANCE", 105, 50, { align: "center" });
    
    doc.setFontSize(12);
    doc.setFont("helvetica", "normal");
    doc.text(`Mã số hợp đồng: ${contract.id}`, 20, 65);
    doc.text(`Ngày tạo: ${new Date().toLocaleDateString('vi-VN')}`, 20, 72);
    
    doc.setFont("helvetica", "bold");
    doc.text("ĐIỀU 1: GIÁ TRỊ HỢP ĐỒNG", 20, 85);
    doc.setFont("helvetica", "normal");
    doc.text(`Tổng ngân sách: ${budget.toLocaleString()} VND`, 25, 92);

    doc.setFont("helvetica", "bold");
    doc.text("ĐIỀU 2: ĐIỀU KHOẢN CHI TIẾT", 20, 105);
    doc.setFont("helvetica", "normal");
    const splitTerms = doc.splitTextToSize(terms, 160);
    doc.text(splitTerms, 25, 112);

    doc.setFont("helvetica", "bold");
    doc.text("ĐIỀU 3: CAM KẾT VÀ CHẤP THUẬN", 20, 160);
    doc.setFont("helvetica", "normal");
    doc.text("Hai bên đồng ý tuân thủ các điều khoản trên và thực hiện công việc đúng thời hạn.", 25, 167);

    // Signature Area
    doc.text("ĐẠI DIỆN KHÁCH HÀNG", 50, 200, { align: "center" });
    doc.text("(Ký và ghi rõ họ tên)", 50, 207, { align: "center" });
    
    doc.text("FREELANCER", 150, 200, { align: "center" });
    doc.text("(Ký và ghi rõ họ tên)", 150, 207, { align: "center" });

    const uploadsDir = path.join(__dirname, '../../uploads/contracts');
    if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });
    
    const filePath = path.join(uploadsDir, `${contract.id}.pdf`);
    fs.writeFileSync(filePath, Buffer.from(doc.output('arraybuffer')));

    await contract.update({ contractFileUrl: `/uploads/contracts/${contract.id}.pdf` });

    res.status(201).json({ message: 'Hợp đồng đã được tạo và lưu trữ PDF.', contract });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Lỗi hệ thống khi tạo hợp đồng.' });
  }
};

const getDraftContract = async (req, res) => {
  try {
    const { jobId, freelancerId } = req.body;
    const job = await Job.findByPk(jobId);
    const freelancer = await User.findByPk(freelancerId);

    if (!job || !freelancer) {
      return res.status(404).json({ message: 'Không tìm thấy công việc hoặc ứng viên.' });
    }

    const aiRes = await axios.post(`${process.env.AI_SERVICE_URL || 'http://localhost:8001'}/api/v1/generate/contract`, {
      job_title: job.title,
      job_description: job.description,
      budget_min: job.budgetMin,
      budget_max: job.budgetMax,
      currency: job.currency,
      deadline: job.deadline,
      freelancer_name: freelancer.fullName
    });

    res.json({ status: 'success', terms: aiRes.data.contract_terms });
  } catch (error) {
    console.error('AI Contract Gen Error:', error.message);
    res.status(500).json({ message: 'Lỗi khi soạn thảo hợp đồng bằng AI.' });
  }
};

const getMyContracts = async (req, res) => {
  try {
    const where = req.user.role === 'client' ? { clientId: req.user.id } : { freelancerId: req.user.id };
    const contracts = await Contract.findAll({
      where,
      include: [{ model: Job, as: 'job' }]
    });
    res.json(contracts);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi hệ thống.' });
  }
};

const getContractById = async (req, res) => {
  try {
    const contract = await Contract.findByPk(req.params.id, {
      include: [{ model: Job, as: 'job' }]
    });
    if (!contract) return res.status(404).json({ message: 'Không tìm thấy hợp đồng.' });
    res.json(contract);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi hệ thống.' });
  }
};

const updateContract = async (req, res) => {
  try {
    const { terms, budget } = req.body;
    const contract = await Contract.findByPk(req.params.id);
    if (!contract) return res.status(404).json({ message: 'Không tìm thấy hợp đồng.' });

    // Allow both client and freelancer to edit if not signed
    if (contract.status === 'signed' || contract.status === 'paid') {
      return res.status(400).json({ message: 'Hợp đồng đã ký không thể chỉnh sửa.' });
    }

    await contract.update({ 
      terms, 
      budget, 
      status: 'sent', // Reset status if edited
      lastModifiedBy: req.user.id 
    });

    res.json({ message: 'Hợp đồng đã được cập nhật.', contract });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi hệ thống.' });
  }
};

const signContract = async (req, res) => {
  try {
    const { signatureText } = req.body;
    const contract = await Contract.findByPk(req.params.id);
    
    if (!contract) return res.status(404).json({ message: 'Không tìm thấy hợp đồng.' });
    if (!signatureText) return res.status(400).json({ message: 'Vui lòng nhập tên xác nhận để ký.' });

    // Only freelancer can sign in this flow (Client creates)
    if (req.user.role === 'freelancer' && contract.freelancerId !== req.user.id) {
       return res.status(403).json({ message: 'Bạn không có quyền ký hợp đồng này.' });
    }

    await contract.update({ 
      status: 'signed', 
      isFinalized: true,
      lastModifiedBy: req.user.id // Track who signed
    });

    // Update the PDF to reflect finalized terms (Optional: can be triggered manually)

    res.json({ message: 'Đã ký hợp đồng số thành công.', signature: signatureText });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi hệ thống.' });
  }
};

const completeContract = async (req, res) => {
  try {
    const contract = await Contract.findByPk(req.params.id);
    if (!contract) return res.status(404).json({ message: 'Không tìm thấy hợp đồng.' });

    // Only client can complete
    if (req.user.role !== 'client' || contract.clientId !== req.user.id) {
      return res.status(403).json({ message: 'Chỉ khách hàng mới có quyền hoàn thành dự án này.' });
    }

    if (contract.status !== 'paid') {
      return res.status(400).json({ message: 'Dự án phải được thanh toán trước khi hoàn thành.' });
    }

    await contract.update({ 
      status: 'completed',
      isFinalized: true
    });

    res.json({ message: 'Dự án đã được đánh dấu là hoàn thành!', contract });
  } catch (error) {
    res.status(500).json({ message: 'Lỗi hệ thống khi hoàn thành hợp đồng.' });
  }
};

module.exports = { 
  generateContract, 
  getDraftContract, 
  getMyContracts, 
  getContractById, 
  updateContract, 
  signContract,
  completeContract
};
