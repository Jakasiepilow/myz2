const bcrypt = require('bcryptjs');
const db     = require('../db');

// GET /api/users
const getAllUsers = async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT id, username, email, role, created_at FROM users ORDER BY created_at DESC'
    );
    return res.status(200).json(rows);
  } catch (err) {
    return res.status(500).json({ message: 'Server error.', error: err.message });
  }
};

// GET /api/users/:id
const getUserById = async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT id, username, email, role, created_at FROM users WHERE id = ?',
      [req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ message: 'User tidak ditemukan.' });
    return res.status(200).json(rows[0]);
  } catch (err) {
    return res.status(500).json({ message: 'Server error.', error: err.message });
  }
};

// PUT /api/users/:id
const updateUser = async (req, res) => {
  try {
    const { username, email, password, role } = req.body;
    const [rows] = await db.query('SELECT * FROM users WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ message: 'User tidak ditemukan.' });

    const user   = rows[0];
    const hashed = password ? await bcrypt.hash(password, 10) : user.password;

    await db.query(
      'UPDATE users SET username=?, email=?, password=?, role=? WHERE id=?',
      [username ?? user.username, email ?? user.email, hashed, role ?? user.role, req.params.id]
    );

    return res.status(200).json({ message: 'User berhasil diperbarui.' });
  } catch (err) {
    return res.status(500).json({ message: 'Server error.', error: err.message });
  }
};

// DELETE /api/users/:id
const deleteUser = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT id FROM users WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ message: 'User tidak ditemukan.' });

    await db.query('DELETE FROM users WHERE id = ?', [req.params.id]);
    return res.status(200).json({ message: 'User berhasil dihapus.' });
  } catch (err) {
    return res.status(500).json({ message: 'Server error.', error: err.message });
  }
};

module.exports = { getAllUsers, getUserById, updateUser, deleteUser };
