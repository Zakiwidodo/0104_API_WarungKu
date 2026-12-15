// Appendix B: Transactions (id_transaction, id_user, id_product, jumlah_beli, total_harga, tanggal_transaksi, catatan)
module.exports = (sequelize, DataTypes) => {
  const Transaksi = sequelize.define("Transaksi", {
    id_transaction: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    id_user: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    id_product: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    jumlah_beli: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    total_harga: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    tanggal_transaksi: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW
    },
    catatan: {
      type: DataTypes.TEXT
    }
  }, {
    tableName: "transactions",
    createdAt: "created_at",
    updatedAt: "updated_at"
  });

  Transaksi.associate = (db) => {
    Transaksi.belongsTo(db.User, { foreignKey: "id_user", as: "user", onDelete: "RESTRICT" });
    Transaksi.belongsTo(db.Produk, { foreignKey: "id_product", as: "produk", onDelete: "RESTRICT" });
  };

  return Transaksi;
};
