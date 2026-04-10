const socketIO = require('socket.io');
const { User } = require('../models');
const { sendEmail } = require('../utils/emailService');

let io;

const initSocket = (server) => {
  io = socketIO(server, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"]
    }
  });

  io.on('connection', (socket) => {
    console.log('⚡ New client connected:', socket.id);

    socket.on('join', (userId) => {
      socket.join(userId);
      console.log(`👤 User ${userId} joined their room`);
    });

    socket.on('disconnect', () => {
      console.log('🔥 Client disconnected');
    });
  });

  return io;
};

const getIO = () => {
  if (!io) {
    throw new Error("Socket.io not initialized!");
  }
  return io;
};

const sendNotification = async (userId, type, message, data = {}) => {
  if (io) {
    try {
      // 1. Send Real-time WebSocket
      io.to(userId).emit('notification', { type, message, data });

      // 2. Email Fallback
      // Fetch user to get email
      const user = await User.findByPk(userId);
      if (user && user.email) {
        let subject = "Thống báo mới từ Freelancer AI";
        if (type === 'invitation') subject = "Lời mời làm việc mới!";
        if (type === 'match') subject = "Việc làm phù hợp mới!";
        
        // Simple plain text for now, can be expanded to HTML templates
        await sendEmail(user.email, subject, message);
      }
    } catch (error) {
      console.error('Error in sendNotification:', error);
    }
  }
};

module.exports = { initSocket, getIO, sendNotification };
