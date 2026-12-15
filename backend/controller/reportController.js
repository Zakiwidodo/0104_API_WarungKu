// Data laporan untuk diekspor ke penyimpanan lokal Android (REQ-14).
// Format: JSON (default) atau CSV (?format=csv). Berkas ditulis oleh aplikasi.
const db = require("../models");
const { ok, handleError } = require("../utils/response");
const { formatProduk } = require("../utils/format");
const { cariTransaksi, formatTransaksi } = require("../utils/transaksiQuery");
const { formatLokal } = require("../utils/tanggal");
const { Kategori, Supplier, Produk } = db;

// Awali sel berbahaya (=, +, -, @) dengan ' agar tidak dibaca sebagai rumus spreadsheet
function sel(v) {
  let s = v === null || v === undefined ? "" : v instanceof Date ? formatLokal(v) : String(v);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

function kirimCsv(res, nama, kolom, baris) {
  const isi = [kolom.join(",")]
    .concat(baris.map((b) => kolom.map((k) => sel(b[k])).join(",")))
    .join("\r\n");
  res.setHeader("Content-Type", "text/csv; charset=utf-8");
  res.setHeader("Content-Disposition", `attachment; filename="${nama}.csv"`);
  return res.send("\uFEFF" + isi);
}

async function laporanProduk(req, res) {
  try {
    const list = await Produk.findAll({
      include: [
        { model: Kategori, as: "kategori", attributes: ["id_category", "nama_kategori"] },
        { model: Supplier, as: "supplier", attributes: ["id_supplier", "nama_supplier"] }
      ],
      order: [["nama_produk", "ASC"]]
    });
    const data = list.map((p) => formatProduk(p, req.user.role));

    if (req.query.format === "csv") {
      const kolom = ["id_product", "nama_produk", "nama_kategori", "nama_supplier"]
        .concat(req.user.role === "OWNER" ? ["harga_beli"] : [])
        .concat(["harga_jual", "stok", "satuan", "stok_menipis"]);
      return kirimCsv(res, "laporan_stok", kolom, data);
    }
    return ok(res, {
      judul: "Laporan Stok Produk",
      dibuat_pada: new Date().toISOString(),
      ringkasan: { jumlah_produk: data.length, jumlah_stok_menipis: data.filter((d) => d.stok_menipis).length },
      data
    });
  } catch (err) {
    return handleError(res, err);
  }
}

async function laporanTransaksi(req, res) {
  try {
    const data = (await cariTransaksi(req)).map(formatTransaksi);

    if (req.query.format === "csv") {
      const kolom = ["id_transaction", "tanggal_transaksi", "nama_produk", "jumlah_beli", "satuan", "total_harga", "nama_kasir", "catatan"];
      return kirimCsv(res, "laporan_transaksi", kolom, data);
    }
    return ok(res, {
      judul: "Laporan Transaksi Penjualan",
      dibuat_pada: new Date().toISOString(),
      ringkasan: {
        jumlah_transaksi: data.length,
        total_item_terjual: data.reduce((n, d) => n + d.jumlah_beli, 0),
        total_penjualan: data.reduce((n, d) => n + d.total_harga, 0)
      },
      data
    });
  } catch (err) {
    return handleError(res, err);
  }
}

module.exports = { laporanProduk, laporanTransaksi };
