// Appendix B: Suppliers (id_supplier, nama_supplier, no_telepon, alamat)
module.exports = (sequelize, DataTypes) => {
  const Supplier = sequelize.define("Supplier", {
    id_supplier: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    nama_supplier: {
      type: DataTypes.STRING(100),
      allowNull: false
    },
    no_telepon: {
      type: DataTypes.STRING(20),
      allowNull: false
    },
    alamat: {
      type: DataTypes.TEXT,
      allowNull: false
    }
  }, {
    tableName: "suppliers",
    createdAt: "created_at",
    updatedAt: "updated_at"
  });

  Supplier.associate = (db) => {
    Supplier.hasMany(db.Produk, { foreignKey: "id_supplier", as: "produk", onDelete: "RESTRICT" });
  };

  return Supplier;
};
