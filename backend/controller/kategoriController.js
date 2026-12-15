const db = require("../models");
const { Op } = require("sequelize");
const { ok, fail, handleError } = require("../utils/response");
const { teks } = require("../utils/validasi");
const { Kategori, Produk } = db;

async function getAllKategori(req, res) {                     // REQ-4, REQ-6 (cari)
  try {
    const q = teks(req.query.q);
    const where = {};
    if (q) where.nama_kategori = { [Op.like]: `%${q}%` };
    const list = await Kategori.findAll({ where, order: [["nama_kategori", "ASC"]] });
    return ok(res, list);
  } catch (err) {
    return handleError(res, err);
  }
}

async function getKategoriById(req, res) {
  try {
    const kategori = await Kategori.findByPk(req.params.id);
    if (!kategori) return fail(res, 404, "Kategori tidak ditemukan.");
    return ok(res, kategori);
  } catch (err) {
    return handleError(res, err);
  }
}

async function createKategori(req, res) {                    // REQ-5
  try {
    const nama = teks(req.body.nama_kategori);
    if (!nama) return fail(res, 400, "Nama kategori tidak boleh kosong.");
    const kategori = await Kategori.create({ nama_kategori: nama, deskripsi: teks(req.body.deskripsi) });
    return ok(res, { id_category: kategori.id_category }, "Kategori ditambahkan.", 201);
  } catch (err) {
    return handleError(res, err);
  }
}

async function updateKategori(req, res) {                    // REQ-5
  try {
    const nama = teks(req.body.nama_kategori);
    if (!nama) return fail(res, 400, "Nama kategori tidak boleh kosong.");
    const kategori = await Kategori.findByPk(req.params.id);
    if (!kategori) return fail(res, 404, "Kategori tidak ditemukan.");
    kategori.nama_kategori = nama;
    kategori.deskripsi = teks(req.body.deskripsi);
    await kategori.save();
    return ok(res, null, "Kategori diperbarui.");
  } catch (err) {
    return handleError(res, err);
  }
}

async function deleteKategori(req, res) {                    // REQ-6
  try {
    const kategori = await Kategori.findByPk(req.params.id);
    if (!kategori) return fail(res, 404, "Kategori tidak ditemukan.");
    const dipakai = await Produk.count({ where: { id_category: kategori.id_category } });
    if (dipakai > 0) {
      return fail(res, 409, "Kategori tidak bisa dihapus karena masih dipakai produk.");
    }
    await kategori.destroy();
    return ok(res, null, "Kategori dihapus.");
  } catch (err) {
    return handleError(res, err);
  }
}

module.exports = { getAllKategori, getKategoriById, createKategori, updateKategori, deleteKategori };
