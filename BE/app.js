const express  = require('express');
const cors     = require('cors');
const morgan   = require('morgan');
const path     = require('path');
require('dotenv').config();

const app = express();

// ── Middleware Global ──────────────────────────────
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── Static folder upload gambar ────────────────────
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ── Routes ─────────────────────────────────────────
const authRoutes     = require('./routes/authRoutes');
const reportRoutes   = require('./routes/reportRoutes');
const commentRoutes  = require('./routes/commentRoutes');
const userRoutes     = require('./routes/userRoutes');
const categoryRoutes = require('./routes/categoryRoutes');

app.use('/api/auth',                       authRoutes);
app.use('/api/reports',                    reportRoutes);
app.use('/api/reports/:reportId/comments', commentRoutes);
app.use('/api/comments',                   commentRoutes);
app.use('/api/users',                      userRoutes);
app.use('/api/categories',                 categoryRoutes);

// ── Health check ───────────────────────────────────
app.get('/', (req, res) => {
  res.json({ message: '🚀 MYZ API is running!', version: '1.0.0' });
});

// ── 404 Handler ────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ message: 'Endpoint tidak ditemukan.' });
});

module.exports = app;