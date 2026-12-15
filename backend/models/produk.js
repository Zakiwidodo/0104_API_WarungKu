// Appendix B: Products (id_product, id_category, id_supplier, nama_produk, harga_beli, harga_jual, stok, satuan)
module.exports = (sequelize, DataTypes) => {
  const Produk = sequelize.define("Produk", {
    id_product: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    id_category: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    id_supplier: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    nama_produk: {
      type: DataTypes.STRING(100),
      allowNull: false
    },
    harga_beli: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    harga_jual: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    stok: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0
    },
    satuan: {
      type: DataTypes.STRING(20),
      allowNull: false,
      defaultValue: "pcs"
    }
  }, {
    tableName: "products",
    createdAt: "created_at",
    updatedAt: "updated_at"
  });

  Produk.associate = (db) => {
    Produk.belongsTo(db.Kategori, { foreignKey: "id_category", as: "kategori", onDelete: "RESTRICT" });
    Produk.belongsTo(db.Supplier, { foreignKey: "id_supplier", as: "supplier", onDelete: "RESTRICT" });
    Produk.hasMany(db.Transaksi, { foreignKey: "id_product", as: "transaksi", onDelete: "RESTRICT" });
  };

  return Produk;
};
