require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDatabase = require("./config/db");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

let databaseReady = false;
let databasePromise = null;

app.use(async (req, res, next) => {
  try {
    if (!databaseReady) {
      if (!databasePromise) {
        databasePromise = connectDatabase();
      }

      await databasePromise;
      databaseReady = true;
    }

    next();
  } catch (error) {
    console.error("Database initialization failed:", error.message);

    databasePromise = null;

    return res.status(500).json({
      success: false,
      message: "Database initialization failed."
    });
  }
});

app.use("/api", require("./routes/api"));

// Penanganan galat
app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ success: false, message: "Format JSON tidak valid" });
  }
  console.error(err);
  return res.status(err.status || 500).json({
    success: false,
    message: err.message || "Terjadi kesalahan server"
  });
});

// Jalan langsung dengan `npm start` -> listen. Tetap bisa di-require sebagai app.
if (require.main === module) {
  const PORT = process.env.PORT || 3000;
  connectDatabase()
    .then(() => {
      databaseReady = true;
      app.listen(PORT, "0.0.0.0", () => console.log(`WarungKu API jalan di port ${PORT}`));
    })
    .catch((error) => {
      console.error("Database initialization failed:", error.message);
      process.exit(1);
    });
}

module.exports = app;
