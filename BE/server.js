const app = require('./app');
const db  = require('./db');
const fs  = require('fs');

const PORT = process.env.PORT || 5000;

// Buat folder uploads kalau belum ada
if (!fs.existsSync('uploads')) fs.mkdirSync('uploads');

// Test koneksi database sebelum server jalan
db.getConnection()
  .then(conn => {
    console.log('✅ Database terhubung!');
    conn.release();
    app.listen(PORT, () => {
      console.log(`🚀 MYZ Server berjalan di http://localhost:${PORT}`);
    });
  })
  .catch(err => {
    console.error('❌ Gagal terhubung ke database:', err.message);
    process.exit(1);
  });
