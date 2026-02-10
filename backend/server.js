require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const authRoutes = require('./routes/authRoutes');
const labRoutes = require('./routes/labs');
const adminRoutes = require('./routes/adminRoutes');
const certificateRoutes = require('./routes/certificates');
const contactRoutes = require("./routes/contactRoutes");

const app = express();
const PORT = process.env.PORT || 5000;

const path = require('path');
app.use(cors());
app.use(express.json());

// MVP convenience: serve frontend static files if frontend folder exists
const frontendPath = path.join(__dirname, '..', 'frontend');
const fs = require('fs');
if (fs.existsSync(frontendPath)) {
  app.use(express.static(frontendPath));
  // serve index for client-side routes (simple SPA behavior)
  app.get(['/', '/index.html'], (req, res) => res.sendFile(path.join(frontendPath, 'index.html')));
}

// Attempt MongoDB connection; allow server startup in demo mode if DB is unavailable
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/bioskillx';
mongoose.connect(MONGO_URI, { connectTimeoutMS: 5000 })
  .then(() => console.log('Connected to MongoDB'))
  .catch(() => {
    console.warn('MongoDB not available. Running in limited demo mode.');
  });

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/labs', labRoutes);
app.use('/api/certificates', certificateRoutes);
app.use('/api/contact', contactRoutes);

// Admin routes are protected by role-based middleware inside adminRoutes
app.use('/api/admin', adminRoutes);

app.get("/", (req, res) => {
  res.send("BioSkillX Backend is running");
});

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: "Internal server error" });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
