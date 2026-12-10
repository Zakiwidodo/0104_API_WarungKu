require('dotenv').config();
const app = require('./src/app');
const pool = require('./src/config/db');

const PORT = process.env.PORT || 3000;

async function startServer() {
  try {
    const connection = await pool.getConnection();
    connection.release();
    console.log('Koneksi database MySQL (warungku) berhasil.');

    app.listen(PORT, () => {
      console.log(`Server WarungKu berjalan di http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Gagal terhubung ke MySQL:', err.message);
    process.exit(1);
  }
}

startServer();
