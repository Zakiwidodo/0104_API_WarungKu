// Dipakai bersama oleh daftar transaksi dan laporan
const { Op } = require("sequelize");
const db = require("../models");
const { HttpError } = require("./response");
const { rentangHari } = require("./tanggal");
const { teks } = require("./validasi");
const { Transaksi, User, Produk } = db;

const TGL_RE = /^\d{4}-\d{2}-\d{2}$/;

const include = [
  { model: User, as: "user", attributes: ["id_user", "nama"] },
  { model: Produk, as: "produk", attributes: ["id_product", "nama_produk", "satuan"] }
];

function hari(str, nama) {
  const r = rentangHari(str);
  if (!r) throw new HttpError(400, `Format ${nama} harus YYYY-MM-DD.`);
  return r;
}

// Pemilik melihat semua transaksi, Kasir hanya miliknya sendiri.
// Pencarian: q = nama produk (atau tanggal YYYY-MM-DD), tanggal, dari, sampai.
function buatFilter(req) {
  const q = teks(req.query.q);
  const tanggal = teks(req.query.tanggal) || (TGL_RE.test(q) ? q : "");
  const where = {};
  if (req.user.role !== "OWNER") where.id_user = req.user.id_user;

  const tgl = {};
  if (tanggal) {
    const [awal, akhir] = hari(tanggal, "tanggal");
    tgl[Op.gte] = awal;
    tgl[Op.lt] = akhir;
  } else {
    if (teks(req.query.dari)) tgl[Op.gte] = hari(teks(req.query.dari), "dari")[0];
    if (teks(req.query.sampai)) tgl[Op.lt] = hari(teks(req.query.sampai), "sampai")[1];
  }
  if (Reflect.ownKeys(tgl).length) where.tanggal_transaksi = tgl;

  if (q && !TGL_RE.test(q)) where["$produk.nama_produk$"] = { [Op.like]: `%${q}%` };
  return where;
}

function formatTransaksi(t) {
  const j = t.toJSON();
  return {
    id_transaction: j.id_transaction,
    id_user: j.id_user,
    id_product: j.id_product,
    jumlah_beli: j.jumlah_beli,
    total_harga: j.total_harga,
    tanggal_transaksi: j.tanggal_transaksi,
    catatan: j.catatan,
    created_at: j.created_at,
    updated_at: j.updated_at,
    nama_kasir: j.user ? j.user.nama : null,
    nama_produk: j.produk ? j.produk.nama_produk : null,
    satuan: j.produk ? j.produk.satuan : null
  };
}

async function cariTransaksi(req) {
  return Transaksi.findAll({
    where: buatFilter(req),
    include,
    order: [["tanggal_transaksi", "DESC"], ["id_transaction", "DESC"]]
  });
}

module.exports = { include, buatFilter, formatTransaksi, cariTransaksi };
