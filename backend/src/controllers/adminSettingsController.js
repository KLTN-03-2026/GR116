const { Setting, AdminLog } = require('../models');
const { Op } = require('sequelize');
const { triggerBackup: runBackup } = require('../utils/backupHelper');

const getSettings = async (req, res) => {
  try {
    let settings = await Setting.findOne();
    
    // If no settings exist, create default
    if (!settings) {
      settings = await Setting.create({});
    }
    
    // Auto-cleanup logs if enabled
    if (settings && settings.notificationCleanupDays) {
      const cutoff = new Date();
      cutoff.setDate(cutoff.getDate() - settings.notificationCleanupDays);
      await AdminLog.destroy({
        where: { createdAt: { [Op.lt]: cutoff } }
      });
    }
    
    res.json(settings);
  } catch (error) {
    console.error('Get Settings Error:', error);
    res.status(500).json({ message: 'Lỗi hệ thống khi lấy cài đặt.' });
  }
};

const updateSettings = async (req, res) => {
  try {
    const updatedData = req.body;
    let settings = await Setting.findOne();

    if (!settings) {
      settings = await Setting.create(updatedData);
    } else {
      await settings.update(updatedData);
    }

    // Trigger immediate cleanup if days was updated
    if (updatedData.notificationCleanupDays) {
      const cutoff = new Date();
      cutoff.setDate(cutoff.getDate() - updatedData.notificationCleanupDays);
      await AdminLog.destroy({
        where: { createdAt: { [Op.lt]: cutoff } }
      });
    }

    res.json({ message: 'Cập nhật cài đặt hệ thống thành công.', settings });
  } catch (error) {
    console.error('Update Settings Error:', error);
    res.status(500).json({ message: 'Lỗi hệ thống khi cập nhật cài đặt.' });
  }
};

const triggerBackup = async (req, res) => {
  try {
    const result = await runBackup();
    
    // Update lastBackupAt in settings
    const settings = await Setting.findOne();
    if (settings) {
      await settings.update({ lastBackupAt: result.timestamp });
    }

    res.json({ message: 'Sao lưu dữ liệu thành công!', details: result });
  } catch (error) {
    res.status(500).json({ message: 'Sao lưu thất bại.' });
  }
};

const clearLogs = async (req, res) => {
  try {
    // Delete all admin logs
    await AdminLog.destroy({ where: {}, truncate: true });
    res.json({ message: 'Đã dọn dẹp toàn bộ dữ liệu nhật ký hệ thống.' });
  } catch (error) {
    res.status(500).json({ message: 'Dọn dẹp thất bại.' });
  }
};

module.exports = { getSettings, updateSettings, triggerBackup, clearLogs };
