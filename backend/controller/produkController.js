const db = require("../models");
const { Op } = require("sequelize");
const { ok, fail, handleError } = require("../utils/response");
const { teks, bulatPositif, bulatNonNegatif } = require("../utils/validasi");
const { formatProduk, batasStokMenipis } = require("../utils/format");
const { Kategori, Supplier, Produk, Transaksi } = db;

const include = [
  { model: Kategori, as: "kategori", attributes: ["id_category", "nama_kategori"] },
  { model: Supplier, as: "supplier", attributes: ["id_supplier", "nama_supplier"] }
];

function validasi(b) {                                        // REQ-8
  if (!teks(b.nama_produk)) return "Nama produk wajib diisi.";
  if (!b.id_category || !b.id_supplier) return "Kategori dan supplier wajib dipilih.";
  if (!bulatPositif(b.harga_beli) || !bulatPositif(b.harga_jual)) {
    return "Harga beli dan harga jual harus angka bulat lebih dari 0.";
  }
  if (!bulatNonNegatif(b.stok)) return "Stok harus angka bulat dan tidak boleh negatif.";
  return null;
}

async function getAllProduk(req, res) {                       // REQ-7, REQ-9 (cari nama)
  try {
    const q = teks(req.query.q);
    const { id_category, id_supplier, stok_menipis } = req.query;
    const where = {};
    if (q) where.nama_produk = { [Op.like]: `%${q}%` };
    if (id_category) where.id_category = id_category;
    if (id_supplier) where.id_supplier = id_supplier;
    if (stok_menipis === "true") where.stok = { [Op.lt]: batasStokMenipis() };
    const list = await Produk.findAll({ where, include, order: [["nama_produk", "ASC"]] });
    return ok(res, list.map((p) => formatProduk(p, req.user.role)));
  } catch (err) {
    return handleError(res, err);
  }
}

async function getProdukById(req, res) {
  try {
    const produk = await Produk.findByPk(req.params.id, { include });
    if (!produk) return fail(res, 404, "Produk tidak ditemukan.");
    return ok(res, formatProduk(produk, req.user.role));
  } catch (err) {
    return handleError(res, err);
  }
}

async function createProduk(req, res) {                       // REQ-8
  try {
    const err = validasi(req.body);
    if (err) return fail(res, 400, err);
    const { id_category, id_supplier, harga_beli, harga_jual, stok } = req.body;
    if (!(await Kategori.findByPk(id_category))) return fail(res, 404, "Kategori tidak ditemukan.");
    if (!(await Supplier.findByPk(id_supplier))) return fail(res, 404, "Supplier tidak ditemukan.");
    const produk = await Produk.create({
      id_category, id_supplier,
      nama_produk: teks(req.body.nama_produk),
      harga_beli, harga_jual, stok,
      satuan: teks(req.body.satuan) || "pcs"
    });
    return ok(res, { id_product: produk.id_product }, "Produk ditambahkan.", 201);
  } catch (err) {
    return handleError(res, err);
  }
}

async function updateProduk(req, res) {                       // REQ-8
  try {
    const err = validasi(req.body);
    if (err) return fail(res, 400, err);
    const produk = await Produk.findByPk(req.params.id);
    if (!produk) return fail(res, 404, "Produk tidak ditemukan.");
    const { id_category, id_supplier, harga_beli, harga_jual, stok } = req.body;
    if (!(await Kategori.findByPk(id_category))) return fail(res, 404, "Kategori tidak ditemukan.");
    if (!(await Supplier.findByPk(id_supplier))) return fail(res, 404, "Supplier tidak ditemukan.");
    produk.id_category = id_category;
    produk.id_supplier = id_supplier;
    produk.nama_produk = teks(req.body.nama_produk);
    produk.harga_beli = harga_beli;
    produk.harga_jual = harga_jual;
    produk.stok = stok;
    produk.satuan = teks(req.body.satuan) || produk.satuan;
    await produk.save();
    return ok(res, null, "Produk diperbarui.");
  } catch (err) {
    return handleError(res, err);
  }
}

async function deleteProduk(req, res) {                       // REQ-9
  try {
    const produk = await Produk.findByPk(req.params.id);
    if (!produk) return fail(res, 404, "Produk tidak ditemukan.");
    const dipakai = await Transaksi.count({ where: { id_product: produk.id_product } });
    if (dipakai > 0) {
      return fail(res, 409, "Produk tidak bisa dihapus karena sudah dipakai transaksi.");
    }
    await produk.destroy();
    return ok(res, null, "Produk dihapus.");
  } catch (err) {
    return handleError(res, err);
  }
}

module.exports = { getAllProduk, getProdukById, createProduk, updateProduk, deleteProduk };
