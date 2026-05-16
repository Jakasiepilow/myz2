const db = require('../db');

// GET /api/reports/:reportId/comments
const getCommentsByReport = async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT * FROM vw_comments_detail WHERE public_report_id = ? ORDER BY created_at ASC',
      [req.params.reportId]
    );
    return res.status(200).json(rows);
  } catch (err) {
    return res.status(500).json({ message: 'Server error.', error: err.message });
  }
};

// POST /api/reports/:reportId/comments
const createComment = async (req, res) => {
  try {
    const { body } = req.body;
    if (!body) return res.status(400).json({ message: 'Isi komentar tidak boleh kosong.' });

    const [report] = await db.query(
      'SELECT id FROM public_reports WHERE id = ?',
      [req.params.reportId]
    );
    if (report.length === 0) return res.status(404).json({ message: 'Laporan tidak ditemukan.' });

    const [result] = await db.query(
      'INSERT INTO comments (body, user_id, public_report_id) VALUES (?,?,?)',
      [body, req.user.id, req.params.reportId]
    );

    return res.status(201).json({ message: 'Komentar berhasil ditambahkan.', commentId: result.insertId });
  } catch (err) {
    return res.status(500).json({ message: 'Server error.', error: err.message });
  }
};

// DELETE /api/comments/:id
const deleteComment = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM comments WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ message: 'Komentar tidak ditemukan.' });

    const comment = rows[0];
    const isOwner = comment.user_id === req.user.id;
    const isAdmin = ['admin', 'super_admin'].includes(req.user.role);

    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: 'Tidak memiliki izin menghapus komentar ini.' });
    }

    await db.query('DELETE FROM comments WHERE id = ?', [req.params.id]);
    return res.status(200).json({ message: 'Komentar berhasil dihapus.' });
  } catch (err) {
    return res.status(500).json({ message: 'Server error.', error: err.message });
  }
};

module.exports = { getCommentsByReport, createComment, deleteComment };
