// Jalankan sekali: npm run seed
require("dotenv").config();
const bcrypt = require("bcryptjs");
const db = require("./models");

(async () => {
  try {
    await db.sequelize.authenticate();
    await db.sequelize.sync();

    const akun = [
      { nama: "Pemilik WarungKu", email: "owner@warungku.local", password: "owner123", role: "OWNER" },
      { nama: "Kasir WarungKu", email: "kasir@warungku.local", password: "kasir123", role: "KASIR" }
    ];
    for (const a of akun) {
      const [, dibuat] = await db.User.findOrCreate({
        where: { email: a.email },
        defaults: {
          nama: a.nama,
          role: a.role,
          password_hash: await bcrypt.hash(a.password, 10)
        }
      });
      console.log(dibuat ? `${a.role} dibuat: ${a.email} / ${a.password}` : `${a.role} sudah ada`);
    }

    if ((await db.Kategori.count()) === 0) {
      const kategori = {};
      for (const k of [
        { nama_kategori: "Bahan Pokok", deskripsi: "Beras, gula, minyak goreng, tepung" },
        { nama_kategori: "Minuman", deskripsi: "Air mineral, teh, kopi" },
        { nama_kategori: "Bumbu Dapur", deskripsi: "Garam, kecap, bumbu instan" },
        { nama_kategori: "Perlengkapan Mandi", deskripsi: "Sabun, sampo, pasta gigi" }
      ]) {
        kategori[k.nama_kategori] = (await db.Kategori.create(k)).id_category;
      }

      const supplier = {};
      for (const s of [
        { nama_supplier: "UD Sumber Pangan Jaya", no_telepon: "081234560001", alamat: "Jl. Wonosari No. 12, Gunungkidul" },
        { nama_supplier: "CV Berkah Grosir", no_telepon: "081234560002", alamat: "Jl. Magelang KM 5, Sleman" },
        { nama_supplier: "Toko Agen Makmur", no_telepon: "081234560003", alamat: "Pasar Beringharjo, Yogyakarta" }
      ]) {
        supplier[s.nama_supplier] = (await db.Supplier.create(s)).id_supplier;
      }

      const A = supplier["UD Sumber Pangan Jaya"];
      const B = supplier["CV Berkah Grosir"];
      const C = supplier["Toko Agen Makmur"];
      await db.Produk.bulkCreate([
        { id_category: kategori["Bahan Pokok"], id_supplier: A, nama_produk: "Beras Premium 5 kg", harga_beli: 62000, harga_jual: 68000, stok: 40, satuan: "karung" },
        { id_category: kategori["Bahan Pokok"], id_supplier: A, nama_produk: "Gula Pasir 1 kg", harga_beli: 15000, harga_jual: 17000, stok: 60, satuan: "kg" },
        { id_category: kategori["Bahan Pokok"], id_supplier: B, nama_produk: "Minyak Goreng 1 L", harga_beli: 16500, harga_jual: 18500, stok: 8, satuan: "liter" },
        { id_category: kategori["Minuman"], id_supplier: B, nama_produk: "Air Mineral 600 ml", harga_beli: 2500, harga_jual: 3500, stok: 120, satuan: "botol" },
        { id_category: kategori["Minuman"], id_supplier: C, nama_produk: "Kopi Sachet", harga_beli: 1200, harga_jual: 2000, stok: 200, satuan: "sachet" },
        { id_category: kategori["Bumbu Dapur"], id_supplier: C, nama_produk: "Garam Dapur 250 g", harga_beli: 2000, harga_jual: 3000, stok: 5, satuan: "bungkus" },
        { id_category: kategori["Bumbu Dapur"], id_supplier: B, nama_produk: "Kecap Manis 135 ml", harga_beli: 6500, harga_jual: 8000, stok: 25, satuan: "botol" },
        { id_category: kategori["Perlengkapan Mandi"], id_supplier: C, nama_produk: "Sabun Mandi Batang", harga_beli: 2800, harga_jual: 4000, stok: 35, satuan: "pcs" }
      ]);
      console.log("Kategori, supplier, dan produk contoh dibuat");
    } else {
      console.log("Data master sudah ada, dilewati");
    }
    process.exit(0);
  } catch (err) {
    console.error("Seeding gagal:", err.message);
    process.exit(1);
  }
})();
