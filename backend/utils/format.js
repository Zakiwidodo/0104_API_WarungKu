// Bentuk JSON datar yang dipakai aplikasi Android
const batasStokMenipis = () => parseInt(process.env.STOK_MINIMUM, 10) || 10;

// Harga beli (modal) hanya terlihat oleh Pemilik Toko (SRS 2.3)
function formatProduk(p, role) {
  const j = p.toJSON();
  const out = {
    id_product: j.id_product,
    id_category: j.id_category,
    id_supplier: j.id_supplier,
    nama_produk: j.nama_produk,
    harga_jual: j.harga_jual,
    stok: j.stok,
    satuan: j.satuan,
    stok_menipis: j.stok < batasStokMenipis(),
    nama_kategori: j.kategori ? j.kategori.nama_kategori : null,
    nama_supplier: j.supplier ? j.supplier.nama_supplier : null,
    created_at: j.created_at,
    updated_at: j.updated_at
  };
  if (role === "OWNER") out.harga_beli = j.harga_beli;
  return out;
}

module.exports = { formatProduk, batasStokMenipis };
