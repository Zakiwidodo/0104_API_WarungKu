const db = require("../models");
const { ok, fail, handleError, HttpError } = require("../utils/response");
const { teks, bulatPositif } = require("../utils/validasi");
const { include, formatTransaksi, cariTransaksi } = require("../utils/transaksiQuery");
const { sequelize, Transaksi, Produk } = db;

const isOwner = (req) => req.user.role === "OWNER";

// Pemilik boleh mengakses semua transaksi, Kasir hanya transaksi miliknya sendiri
async function ambil(req, res) {
  const t = await Transaksi.findByPk(req.params.id, { include });
  if (!t || (!isOwner(req) && t.id_user !== req.user.id_user)) {
    fail(res, 404, "Transaksi tidak ditemukan.");
    return null;
  }
  return t;
}

async function createTransaksi(req, res) {                    // REQ-12
  try {
    const { id_product, jumlah_beli } = req.body;
    if (!bulatPositif(id_product)) return fail(res, 400, "Produk wajib dipilih.");
    if (!bulatPositif(jumlah_beli)) return fail(res, 400, "Jumlah beli harus angka bulat lebih dari 0.");
    const jumlah = Number(jumlah_beli);

    // Cek stok, simpan transaksi, dan kurangi stok dalam satu transaksi database
    const id = await sequelize.transaction(async (trx) => {
      const produk = await Produk.findByPk(id_product, { transaction: trx, lock: trx.LOCK.UPDATE });
      if (!produk) throw new HttpError(404, "Produk tidak ditemukan.");
      if (jumlah > produk.stok) {
        throw new HttpError(400, `Stok tidak mencukupi. Sisa stok ${produk.stok} ${produk.satuan}.`);
      }
      produk.stok -= jumlah;
      await produk.save({ transaction: trx });
      const t = await Transaksi.create({
        id_user: req.user.id_user,
        id_product: produk.id_product,
        jumlah_beli: jumlah,
        total_harga: produk.harga_jual * jumlah,              // total dihitung server
        catatan: teks(req.body.catatan) || null
      }, { transaction: trx });
      return t.id_transaction;
    });

    const baru = await Transaksi.findByPk(id, { include });
    return ok(res, formatTransaksi(baru), "Transaksi dicatat.", 201);
  } catch (err) {
    return handleError(res, err);
  }
}

async function getAllTransaksi(req, res) {                    // REQ-13 (riwayat + cari nama produk / tanggal)
  try {
    const list = await cariTransaksi(req);
    return ok(res, list.map(formatTransaksi));
  } catch (err) {
    return handleError(res, err);
  }
}

async function getTransaksiById(req, res) {
  try {
    const t = await ambil(req, res);
    if (!t) return;
    return ok(res, formatTransaksi(t));
  } catch (err) {
    return handleError(res, err);
  }
}

async function updateCatatan(req, res) {                      // REQ-13 (ubah catatan keterangan)
  try {
    const t = await ambil(req, res);
    if (!t) return;
    t.catatan = teks(req.body.catatan) || null;
    await t.save();
    return ok(res, null, "Catatan diperbarui.");
  } catch (err) {
    return handleError(res, err);
  }
}

async function deleteTransaksi(req, res) {                    // REQ-13 (hapus transaksi yang dibatalkan)
  try {
    await sequelize.transaction(async (trx) => {
      const t = await Transaksi.findByPk(req.params.id, { transaction: trx, lock: trx.LOCK.UPDATE });
      if (!t) throw new HttpError(404, "Transaksi tidak ditemukan.");
      // Transaksi dibatalkan -> barang kembali ke stok
      const produk = await Produk.findByPk(t.id_product, { transaction: trx, lock: trx.LOCK.UPDATE });
      if (produk) {
        produk.stok += t.jumlah_beli;
        await produk.save({ transaction: trx });
      }
      await t.destroy({ transaction: trx });
    });
    return ok(res, null, "Transaksi dihapus, stok dikembalikan.");
  } catch (err) {
    return handleError(res, err);
  }
}

module.exports = { createTransaksi, getAllTransaksi, getTransaksiById, updateCatatan, deleteTransaksi };
