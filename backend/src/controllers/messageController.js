const { Message, User, sequelize } = require('../models');
const { getIO } = require('../config/socket');
const { Op } = require('sequelize');

const sendMessage = async (req, res) => {
  try {
    const { receiverId, content } = req.body;
    const message = await Message.create({
      senderId: req.user.id,
      receiverId,
      content
    });

    // Real-time emit
    const io = getIO();
    io.to(receiverId).emit('new_message', message);

    res.status(201).json(message);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi hệ thống.' });
  }
};

const getMessages = async (req, res) => {
  try {
    const { contactId } = req.params;
    const messages = await Message.findAll({
      where: {
        [Op.or]: [
          { senderId: req.user.id, receiverId: contactId },
          { senderId: contactId, receiverId: req.user.id }
        ]
      },
      order: [['createdAt', 'ASC']],
      include: [
        { model: User, as: 'sender', attributes: ['fullName', 'avatar'] }
      ]
    });

    // Mark as read when fetching
    await Message.update({ isRead: true }, {
        where: {
            senderId: contactId,
            receiverId: req.user.id,
            isRead: false
        }
    });

    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: 'Lỗi hệ thống.' });
  }
};

const getConversations = async (req, res) => {
  try {
    const userId = req.user.id;
    
    // Find unique users involved in chats with the current user
    const conversations = await sequelize.query(`
      SELECT 
        u.id, 
        u.fullName, 
        u.avatar, 
        m.content as lastMessage, 
        m.createdAt as lastMessageTime,
        (SELECT COUNT(*) FROM Messages WHERE receiverId = :userId AND senderId = u.id AND isRead = 0) as unreadCount
      FROM Users u
      JOIN Messages m ON (m.senderId = u.id AND m.receiverId = :userId) OR (m.senderId = :userId AND m.receiverId = u.id)
      WHERE u.id != :userId AND m.id = (
        SELECT id FROM Messages 
        WHERE (senderId = u.id AND receiverId = :userId) OR (senderId = :userId AND receiverId = u.id)
        ORDER BY createdAt DESC LIMIT 1
      )
      ORDER BY m.createdAt DESC
    `, {
      replacements: { userId },
      type: sequelize.QueryTypes.SELECT
    });

    res.json(conversations);
  } catch (error) {
    console.error('Get Conversations Error:', error);
    res.status(500).json({ message: 'Lỗi hệ thống khi lấy danh sách hội thoại.' });
  }
};

const markAsRead = async (req, res) => {
    try {
        const { contactId } = req.params;
        await Message.update({ isRead: true }, {
            where: {
                senderId: contactId,
                receiverId: req.user.id,
                isRead: false
            }
        });
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ message: 'Lỗi hệ thống.' });
    }
};

module.exports = { sendMessage, getMessages, getConversations, markAsRead };
