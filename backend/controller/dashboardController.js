const db = require("../models");
const { Op } = require("sequelize");
const { ok, handleError } = require("../utils/response");
const { formatProduk, batasStokMenipis } = require("../utils/format");
const { rentangHari, hariIni } = require("../utils/tanggal");
const { Kategori, Supplier, Produk, Transaksi } = db;

// Ringkasan Beranda (SRS 4.1): total produk dan indikator stok menipis
async function getDashboard(req, res) {
  try {
    const batas = batasStokMenipis();
    const menipis = { stok: { [Op.lt]: batas } };

    const [total_produk, jumlah_stok_menipis, daftarMenipis] = await Promise.all([
      Produk.count(),
      Produk.count({ where: menipis }),
      Produk.findAll({
        where: menipis,
        include: [
          { model: Kategori, as: "kategori", attributes: ["id_category", "nama_kategori"] },
          { model: Supplier, as: "supplier", attributes: ["id_supplier", "nama_supplier"] }
        ],
        order: [["stok", "ASC"], ["nama_produk", "ASC"]],
        limit: 10
      })
    ]);

    const data = {
      total_produk,
      batas_stok_menipis: batas,
      jumlah_stok_menipis,
      produk_stok_menipis: daftarMenipis.map((p) => formatProduk(p, req.user.role))
    };

    if (req.user.role === "OWNER") {
      const [awal, akhir] = rentangHari(hariIni());
      const hariIniWhere = { tanggal_transaksi: { [Op.gte]: awal, [Op.lt]: akhir } };
      data.total_kategori = await Kategori.count();
      data.total_supplier = await Supplier.count();
      data.transaksi_hari_ini = await Transaksi.count({ where: hariIniWhere });
      data.omzet_hari_ini = (await Transaksi.sum("total_harga", { where: hariIniWhere })) || 0;
    }
    return ok(res, data);
  } catch (err) {
    return handleError(res, err);
  }
}

module.exports = { getDashboard };
