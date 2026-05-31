const db = require('../db');

// GET /api/reports
const getAllReports = async (req, res) => {
  try {
    const { status } = req.query;
    let sql = 'SELECT * FROM vw_reports_detail';
    const params = [];
    if (status) { sql += ' WHERE status = ?'; params.push(status); }
    sql += ' ORDER BY created_at DESC';
    const [rows] = await db.query(sql, params);
    return res.status(200).json(rows);
  } catch (err) {
    return res.status(500).json({ message: 'Server error.', error: err.message });
  }
};

// GET /api/reports/activity
const getActivity = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT 'laporan' AS type, header AS text, u.username AS actor, pr.created_at AS time
      FROM public_reports pr
      JOIN users u ON u.id = pr.user_id
      UNION ALL
      SELECT 'komentar' AS type, CONCAT('Komentar di: ', pr.header) AS text, u.username AS actor, cm.created_at AS time
      FROM comments cm
      JOIN users u ON u.id = cm.user_id
      JOIN public_reports pr ON pr.id = cm.public_report_id
      ORDER BY time DESC
      LIMIT 6
    `);
    return res.status(200).json(rows);
  } catch (err) {
    return res.status(500).json({ message: 'Server error.', error: err.message });
  }
};

// GET /api/reports/:id
const getReportById = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM vw_reports_detail WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ message: 'Laporan tidak ditemukan.' });
    return res.status(200).json(rows[0]);
  } catch (err) {
    return res.status(500).json({ message: 'Server error.', error: err.message });
  }
};

// POST /api/reports
const createReport = async (req, res) => {
  try {
    const { header, body, category_id } = req.body;
    const image = req.file ? req.file.filename : null;
    if (!header || !body || !category_id) return res.status(400).json({ message: 'Header, body, dan category_id wajib diisi.' });
    if (!image) return res.status(400).json({ message: 'Foto bukti wajib diupload.' });
    const [result] = await db.query(
      'INSERT INTO public_reports (header, body, user_id, category_id, image) VALUES (?,?,?,?,?)',
      [header, body, req.user.id, category_id, image]
    );
    return res.status(201).json({ message: 'Laporan berhasil dibuat.', reportId: result.insertId });
  } catch (err) {
    return res.status(500).json({ message: 'Server error.', error: err.message });
  }
};

// PUT /api/reports/:id
const updateReport = async (req, res) => {
  try {
    const { header, body, category_id } = req.body;
    const [rows] = await db.query('SELECT * FROM public_reports WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ message: 'Laporan tidak ditemukan.' });
    const report  = rows[0];
    const isOwner = report.user_id === req.user.id;
    const isAdmin = ['admin', 'super_admin'].includes(req.user.role);
    if (!isOwner && !isAdmin) return res.status(403).json({ message: 'Tidak memiliki izin.' });
    const image = req.file ? req.file.filename : report.image;
    await db.query('UPDATE public_reports SET header=?, body=?, category_id=?, image=? WHERE id=?',
      [header ?? report.header, body ?? report.body, category_id ?? report.category_id, image, req.params.id]);
    return res.status(200).json({ message: 'Laporan berhasil diperbarui.' });
  } catch (err) {
    return res.status(500).json({ message: 'Server error.', error: err.message });
  }
};

// PATCH /api/reports/:id/status
const updateStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!['pending', 'approved', 'rejected'].includes(status)) return res.status(400).json({ message: 'Status tidak valid.' });
    const [rows] = await db.query('SELECT id FROM public_reports WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ message: 'Laporan tidak ditemukan.' });
    await db.query('UPDATE public_reports SET status = ? WHERE id = ?', [status, req.params.id]);
    return res.status(200).json({ message: `Status laporan diubah menjadi ${status}.` });
  } catch (err) {
    return res.status(500).json({ message: 'Server error.', error: err.message });
  }
};

// DELETE /api/reports/:id
const deleteReport = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM public_reports WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ message: 'Laporan tidak ditemukan.' });
    const report  = rows[0];
    const isOwner = report.user_id === req.user.id;
    const isAdmin = ['admin', 'super_admin'].includes(req.user.role);
    if (!isOwner && !isAdmin) return res.status(403).json({ message: 'Tidak memiliki izin.' });
    await db.query('DELETE FROM public_reports WHERE id = ?', [req.params.id]);
    return res.status(200).json({ message: 'Laporan berhasil dihapus.' });
  } catch (err) {
    return res.status(500).json({ message: 'Server error.', error: err.message });
  }
};

module.exports = { getAllReports, getReportById, createReport, updateReport, updateStatus, deleteReport, getActivity };