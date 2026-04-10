const Certificate = require('../models/Certificate');
const Profile = require('../models/Profile');

const uploadCertificate = async (req, res) => {
  try {
    const { title } = req.body;
    const fileUrl = `/uploads/${req.file.filename}`;
    const certificate = await Certificate.create({
      userId: req.user.id,
      title,
      fileUrl
    });
    res.status(201).json(certificate);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi hệ thống.' });
  }
};

const getMyCertificates = async (req, res) => {
    try {
        const certs = await Certificate.findAll({ where: { userId: req.user.id } });
        res.json(certs);
    } catch (error) {
        res.status(500).json({ message: 'Lỗi hệ thống.' });
    }
};

const approveCertificate = async (req, res) => {
    try {
        const cert = await Certificate.findByPk(req.params.id);
        if (!cert) return res.status(404).json({ message: 'Không tìm thấy chứng chỉ.' });
        await cert.update({ status: 'approved' });
        // Optionally update profile isVerified
        await Profile.update({ isVerified: true }, { where: { userId: cert.userId } });
        res.json({ message: 'Chứng chỉ đã được duyệt.' });
    } catch (error) {
        res.status(500).json({ message: 'Lỗi hệ thống.' });
    }
};

const getUserCertificates = async (req, res) => {
    try {
        const { id } = req.params;
        const certs = await Certificate.findAll({ 
            where: { userId: id, status: 'approved' } 
        });
        res.json(certs);
    } catch (error) {
        res.status(500).json({ message: 'Lỗi hệ thống.' });
    }
};

module.exports = { uploadCertificate, getMyCertificates, approveCertificate, getUserCertificates };
