const db = require("../models");
const { Op } = require("sequelize");
const { ok, fail, handleError } = require("../utils/response");
const { teks } = require("../utils/validasi");
const { Supplier, Produk } = db;

function validasi(b) {                                        // REQ-11
  if (!teks(b.nama_supplier) || !teks(b.no_telepon) || !teks(b.alamat)) {
    return "Nama supplier, nomor telepon, dan alamat wajib diisi.";
  }
  return null;
}

async function getAllSupplier(req, res) {                     // REQ-10, REQ-11 (cari nama / alamat)
  try {
    const q = teks(req.query.q);
    const where = {};
    if (q) {
      where[Op.or] = [
        { nama_supplier: { [Op.like]: `%${q}%` } },
        { alamat: { [Op.like]: `%${q}%` } }
      ];
    }
    const list = await Supplier.findAll({ where, order: [["nama_supplier", "ASC"]] });
    return ok(res, list);
  } catch (err) {
    return handleError(res, err);
  }
}

async function getSupplierById(req, res) {
  try {
    const supplier = await Supplier.findByPk(req.params.id);
    if (!supplier) return fail(res, 404, "Supplier tidak ditemukan.");
    return ok(res, supplier);
  } catch (err) {
    return handleError(res, err);
  }
}

async function createSupplier(req, res) {
  try {
    const err = validasi(req.body);
    if (err) return fail(res, 400, err);
    const supplier = await Supplier.create({
      nama_supplier: teks(req.body.nama_supplier),
      no_telepon: teks(req.body.no_telepon),
      alamat: teks(req.body.alamat)
    });
    return ok(res, { id_supplier: supplier.id_supplier }, "Supplier ditambahkan.", 201);
  } catch (err) {
    return handleError(res, err);
  }
}

async function updateSupplier(req, res) {
  try {
    const err = validasi(req.body);
    if (err) return fail(res, 400, err);
    const supplier = await Supplier.findByPk(req.params.id);
    if (!supplier) return fail(res, 404, "Supplier tidak ditemukan.");
    supplier.nama_supplier = teks(req.body.nama_supplier);
    supplier.no_telepon = teks(req.body.no_telepon);
    supplier.alamat = teks(req.body.alamat);
    await supplier.save();
    return ok(res, null, "Supplier diperbarui.");
  } catch (err) {
    return handleError(res, err);
  }
}

async function deleteSupplier(req, res) {
  try {
    const supplier = await Supplier.findByPk(req.params.id);
    if (!supplier) return fail(res, 404, "Supplier tidak ditemukan.");
    const dipakai = await Produk.count({ where: { id_supplier: supplier.id_supplier } });
    if (dipakai > 0) {
      return fail(res, 409, "Supplier tidak bisa dihapus karena masih dipakai produk.");
    }
    await supplier.destroy();
    return ok(res, null, "Supplier dihapus.");
  } catch (err) {
    return handleError(res, err);
  }
}

module.exports = { getAllSupplier, getSupplierById, createSupplier, updateSupplier, deleteSupplier };
