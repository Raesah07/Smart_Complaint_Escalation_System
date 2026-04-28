require('dotenv').config();

const cors = require('cors');
const express = require('express');
const fs = require('fs');
const mongoose = require('mongoose');
const path = require('path');

const authRoutes = require('./routes/auth');
const complaintRoutes = require('./routes/complaints');
const dashboardRoutes = require('./routes/dashboard');
const departmentRoutes = require('./routes/departments');
const notificationRoutes = require('./routes/notifications');
const { router: slaRoutes, initSlaCron } = require('./routes/sla');

const app = express();
const port = process.env.PORT || 5000;
const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
const uploadsDirectory = path.join(__dirname, 'uploads');

if (!process.env.MONGO_URI || !process.env.JWT_SECRET) {
  throw new Error('MONGO_URI and JWT_SECRET must be provided in the server environment.');
}

if (!fs.existsSync(uploadsDirectory)) {
  fs.mkdirSync(uploadsDirectory, { recursive: true });
}

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || origin === clientUrl) {
        callback(null, true);
        return;
      }

      callback(new Error('Not allowed by CORS'));
    },
    credentials: true,
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(uploadsDirectory));

app.get('/api/health', (_req, res) => {
  res.json({ message: 'Smart Complaint Escalation System API is running.' });
});

app.use('/api/auth', authRoutes);
app.use('/api/complaints', complaintRoutes);
app.use('/api/departments', departmentRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/sla', slaRoutes);

app.use((req, res) => {
  res.status(404).json({ message: `Route not found: ${req.originalUrl}` });
});

app.use((error, _req, res, _next) => {
  if (error.message === 'Not allowed by CORS') {
    return res.status(403).json({ message: error.message });
  }

  if (error.name === 'MulterError') {
    return res.status(400).json({ message: error.message });
  }

  console.error(error);
  return res.status(error.status || 500).json({
    message: error.message || 'An unexpected server error occurred.',
  });
});

const startServer = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  app.listen(port, () => {
    initSlaCron();
    console.log(`Server listening on port ${port}`);
  });
};

startServer().catch((error) => {
  console.error('Failed to start server:', error.message);
  process.exit(1);
});

module.exports = app;

