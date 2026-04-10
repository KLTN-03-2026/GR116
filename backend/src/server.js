const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const http = require('http');
const path = require('path');
const fs = require('fs');
const { connectDB } = require('./config/database');
require('dotenv').config();

// Ensure uploads directory exists
const UPLOADS_DIR = path.join(__dirname, '../uploads');
if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true });

const { apiLimiter } = require('./middlewares/rateLimitMiddleware');
const { maintenanceMiddleware } = require('./middlewares/maintenanceMiddleware');
const app = express();
const server = http.createServer(app);

// Global Middleware
app.use(cors());
app.use(apiLimiter);
app.use(helmet());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded files with cross-origin policy so the frontend (port 5173) can load images
app.use('/uploads', (req, res, next) => {
  res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
  next();
}, express.static(UPLOADS_DIR));

// Socket.io
const { initSocket } = require('./config/socket');
initSocket(server);

// Maintenance Mode Check (applied before routes)
app.use(maintenanceMiddleware);

// Routes
app.use('/api/v1/auth', require('./routes/auth'));
app.use('/api/v1/profiles', require('./routes/profile'));
app.use('/api/v1/jobs', require('./routes/jobs'));
app.use('/api/v1/invitations', require('./routes/invitations'));
app.use('/api/v1/contracts', require('./routes/contracts'));
app.use('/api/v1/messages', require('./routes/messages'));
app.use('/api/v1/admin', require('./routes/admin'));
app.use('/api/v1/payment', require('./routes/payment'));
app.use('/api/v1/reviews', require('./routes/reviews'));
app.use('/api/v1/certificates', require('./routes/certificates'));
app.use('/api/v1/favorites', require('./routes/favorites'));
app.use('/api/v1/proposals', require('./routes/proposals'));
app.use('/api/v1/milestones', require('./routes/milestones'));
app.use('/api/v1/feedbacks', require('./routes/feedbacks'));

app.get('/', (req, res) => {
  res.json({ message: 'Welcome to Freelancer Matching System API' });
});

// Error handling
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!' });
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await connectDB();
  server.listen(PORT, () => {
    console.log(`Server 1 (Backend) is running on port ${PORT}`);
  });
};

startServer();
