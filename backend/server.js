// server.js — Express app entry point
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const connectDB = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');

// ---- Connect to MongoDB ----
connectDB();

const app = express();

// ---- Security middleware ----
app.use(helmet());

// ---- CORS (allow frontend origin) ----
app.use(cors({
  origin: [
    'http://localhost:3000',
    'http://127.0.0.1:3000',
    'http://localhost:5500',   // VS Code Live Server default
    'http://127.0.0.1:5500',
    'null',                    // file:// origin for direct open
  ],
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
}));

// ---- Body parsers ----
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// ---- Routes ----
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);

// ---- Health check ----
app.get('/', (req, res) => {
  res.json({ status: 'HireFlow API is running 🚀', version: '1.0.0' });
});

// ---- 404 handler ----
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found.' });
});

// ---- Global error handler ----
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Something went wrong on the server.' });
});

// ---- Start server ----
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀  Server running on http://localhost:${PORT}`);
});