// Pencarian transaksi per tanggal memakai zona waktu yang sama dengan koneksi database
const DAY_MS = 24 * 60 * 60 * 1000;
const TZ = () => process.env.DB_TIMEZONE || "+07:00";

function offsetMenit() {
  const m = /^([+-])(\d{2}):(\d{2})$/.exec(TZ());
  if (!m) return 0;
  const menit = Number(m[2]) * 60 + Number(m[3]);
  return m[1] === "-" ? -menit : menit;
}

// "2026-12-16" -> [awal hari, awal hari berikutnya]; null jika format/tanggal tidak valid
function rentangHari(str) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(str)) return null;
  const awal = new Date(`${str}T00:00:00${TZ()}`);
  if (Number.isNaN(awal.getTime())) return null;
  const balik = new Date(awal.getTime() + offsetMenit() * 60000).toISOString().slice(0, 10);
  if (balik !== str) return null;                              // tolak mis. 2026-02-31
  return [awal, new Date(awal.getTime() + DAY_MS)];
}

function hariIni() {
  return new Date(Date.now() + offsetMenit() * 60000).toISOString().slice(0, 10);
}

// Date -> "YYYY-MM-DD HH:mm:ss" pada zona waktu database (untuk laporan CSV)
function formatLokal(d) {
  return new Date(d.getTime() + offsetMenit() * 60000).toISOString().slice(0, 19).replace("T", " ");
}

module.exports = { rentangHari, hariIni, formatLokal };
