// Appendix B: Categories (id_category, nama_kategori, deskripsi)
module.exports = (sequelize, DataTypes) => {
  const Kategori = sequelize.define("Kategori", {
    id_category: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    nama_kategori: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true
    },
    deskripsi: {
      type: DataTypes.TEXT
    }
  }, {
    tableName: "categories",
    createdAt: "created_at",
    updatedAt: "updated_at"
  });

  Kategori.associate = (db) => {
    Kategori.hasMany(db.Produk, { foreignKey: "id_category", as: "produk", onDelete: "RESTRICT" });
  };

  return Kategori;
};
