// Appendix B: Users (id_user, nama, email, password_hash, role)
module.exports = (sequelize, DataTypes) => {
  const User = sequelize.define("User", {
    id_user: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    nama: {
      type: DataTypes.STRING(100),
      allowNull: false
    },
    email: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true
    },
    password_hash: {
      type: DataTypes.STRING(255),
      allowNull: false
    },
    role: {
      type: DataTypes.ENUM("OWNER", "KASIR"),
      allowNull: false,
      defaultValue: "KASIR"
    }
  }, {
    tableName: "users",
    createdAt: "created_at",
    updatedAt: "updated_at"
  });

  User.associate = (db) => {
    User.hasMany(db.Transaksi, { foreignKey: "id_user", as: "transaksi", onDelete: "RESTRICT" });
    User.hasMany(db.RefreshToken, { foreignKey: "id_user", as: "refresh_tokens", onDelete: "CASCADE" });
  };

  return User;
};
