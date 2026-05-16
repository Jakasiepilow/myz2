const db = require('../db');

// GET /api/categories
const getAllCategories = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM categories ORDER BY id ASC');
    return res.status(200).json(rows);
  } catch (err) {
    return res.status(500).json({ message: 'Server error.', error: err.message });
  }
};

// POST /api/categories
const createCategory = async (req, res) => {
  try {
    const { category_name } = req.body;
    if (!category_name) return res.status(400).json({ message: 'Nama kategori wajib diisi.' });

    const [result] = await db.query(
      'INSERT INTO categories (category_name) VALUES (?)', [category_name]
    );
    return res.status(201).json({ message: 'Kategori ditambahkan.', id: result.insertId });
  } catch (err) {
    return res.status(500).json({ message: 'Server error.', error: err.message });
  }
};

// PUT /api/categories/:id
const updateCategory = async (req, res) => {
  try {
    const { category_name } = req.body;
    await db.query('UPDATE categories SET category_name=? WHERE id=?', [category_name, req.params.id]);
    return res.status(200).json({ message: 'Kategori diperbarui.' });
  } catch (err) {
    return res.status(500).json({ message: 'Server error.', error: err.message });
  }
};

// DELETE /api/categories/:id
const deleteCategory = async (req, res) => {
  try {
    await db.query('DELETE FROM categories WHERE id=?', [req.params.id]);
    return res.status(200).json({ message: 'Kategori dihapus.' });
  } catch (err) {
    return res.status(500).json({ message: 'Server error.', error: err.message });
  }
};

module.exports = { getAllCategories, createCategory, updateCategory, deleteCategory };
