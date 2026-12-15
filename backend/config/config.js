require("dotenv").config();

const base = {
  username: process.env.DB_USER,
  password: process.env.DB_PASSWORD ?? process.env.DB_PASS,
  database: process.env.DB_NAME ?? process.env.DB_DATABASE,
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  dialect: process.env.DB_DIALECT || "mysql",
  timezone: process.env.DB_TIMEZONE || "+07:00",
  logging: false
};

module.exports = {
  development: base,
  production: base
};
