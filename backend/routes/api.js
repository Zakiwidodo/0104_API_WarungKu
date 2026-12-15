const express = require("express");
const router = express.Router();

const authController = require("../controller/authController");
const kategoriController = require("../controller/kategoriController");
const produkController = require("../controller/produkController");
const supplierController = require("../controller/supplierController");
const transaksiController = require("../controller/transaksiController");
const dashboardController = require("../controller/dashboardController");
const reportController = require("../controller/reportController");

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const owner = roleMiddleware("OWNER");

// Auth (publik)
router.post("/auth/register", authController.register);
router.post("/auth/login", authController.login);
router.post("/auth/refresh", authController.refresh);
router.post("/auth/logout", authController.logout);

// Beranda (login)
router.get("/dashboard", authMiddleware, dashboardController.getDashboard);

// Kategori: baca = login, ubah = Pemilik Toko (REQ-3)
router.get("/categories", authMiddleware, kategoriController.getAllKategori);
router.get("/categories/:id", authMiddleware, kategoriController.getKategoriById);
router.post("/categories", authMiddleware, owner, kategoriController.createKategori);
router.put("/categories/:id", authMiddleware, owner, kategoriController.updateKategori);
router.delete("/categories/:id", authMiddleware, owner, kategoriController.deleteKategori);

// Produk: baca = login (Kasir tidak melihat harga beli), ubah = Pemilik Toko (REQ-3)
router.get("/products", authMiddleware, produkController.getAllProduk);
router.get("/products/:id", authMiddleware, produkController.getProdukById);
router.post("/products", authMiddleware, owner, produkController.createProduk);
router.put("/products/:id", authMiddleware, owner, produkController.updateProduk);
router.delete("/products/:id", authMiddleware, owner, produkController.deleteProduk);

// Supplier: baca = login, ubah = Pemilik Toko (REQ-3)
router.get("/suppliers", authMiddleware, supplierController.getAllSupplier);
router.get("/suppliers/:id", authMiddleware, supplierController.getSupplierById);
router.post("/suppliers", authMiddleware, owner, supplierController.createSupplier);
router.put("/suppliers/:id", authMiddleware, owner, supplierController.updateSupplier);
router.delete("/suppliers/:id", authMiddleware, owner, supplierController.deleteSupplier);

// Transaksi: Pemilik semua data, Kasir hanya miliknya; hapus = Pemilik Toko
router.post("/transactions", authMiddleware, transaksiController.createTransaksi);
router.get("/transactions", authMiddleware, transaksiController.getAllTransaksi);
router.get("/transactions/:id", authMiddleware, transaksiController.getTransaksiById);
router.put("/transactions/:id", authMiddleware, transaksiController.updateCatatan);
router.delete("/transactions/:id", authMiddleware, owner, transaksiController.deleteTransaksi);

// Data laporan untuk diekspor aplikasi (REQ-14)
router.get("/reports/products", authMiddleware, reportController.laporanProduk);
router.get("/reports/transactions", authMiddleware, reportController.laporanTransaksi);

module.exports = router;
