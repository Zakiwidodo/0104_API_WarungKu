const db = require("../models");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const { Op } = require("sequelize");
const { ok, fail, handleError } = require("../utils/response");
const { EMAIL_RE, teks } = require("../utils/validasi");
const User = db.User;
const RefreshToken = db.RefreshToken;

const ROLES = ["OWNER", "KASIR"];
const sha = (t) => crypto.createHash("sha256").update(t).digest("hex");

function signAccess(user) {                                   // REQ-2: Access Token (JWT)
  return jwt.sign(
    { id_user: user.id_user, role: user.role, nama: user.nama },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRE || "15m" }
  );
}

async function register(req, res) {                           // REQ-1
  try {
    const nama = teks(req.body.nama);
    const email = teks(req.body.email).toLowerCase();
    const password = typeof req.body.password === "string" ? req.body.password : "";
    const role = req.body.role || "KASIR";                    // SRS 3.1: pengguna memilih peran akun

    if (!nama || !email || !password) {
      return fail(res, 400, "Nama, email, dan password wajib diisi.");
    }
    if (!EMAIL_RE.test(email)) {
      return fail(res, 400, "Format email tidak valid.");
    }
    if (password.length < 6) {
      return fail(res, 400, "Password minimal 6 karakter.");
    }
    if (!ROLES.includes(role)) {
      return fail(res, 400, "Role harus OWNER atau KASIR.");
    }

    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return fail(res, 409, "Email sudah terdaftar");
    }
    const hashedPassword = await bcrypt.hash(password, 10);   // SRS 5.3: password di-hash di server
    const user = await User.create({ nama, email, password_hash: hashedPassword, role });
    return ok(res, { id_user: user.id_user, email: user.email, role: user.role }, "Registrasi berhasil, silakan login", 201);
  } catch (err) {
    return handleError(res, err);
  }
}

async function login(req, res) {
  try {
    const email = teks(req.body.email).toLowerCase();
    const password = typeof req.body.password === "string" ? req.body.password : "";
    if (!email || !password) {
      return fail(res, 400, "Email dan password wajib diisi.");
    }

    const user = await User.findOne({ where: { email } });
    if (!user) {
      return fail(res, 401, "Email atau password salah");
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return fail(res, 401, "Email atau password salah");
    }

    const refreshToken = jwt.sign(
      { id_user: user.id_user },
      process.env.JWT_REFRESH_SECRET,
      { expiresIn: process.env.JWT_REFRESH_EXPIRE || "7d" }
    );
    await RefreshToken.create({
      id_user: user.id_user,
      token_hash: sha(refreshToken),
      expires_at: new Date(jwt.decode(refreshToken).exp * 1000)
    });

    return ok(res, {
      accessToken: signAccess(user),
      refreshToken,
      user: { id_user: user.id_user, nama: user.nama, email: user.email, role: user.role }
    }, "Login berhasil.");
  } catch (err) {
    return handleError(res, err);
  }
}

async function refresh(req, res) {                            // REQ-2: perbarui Access Token otomatis
  try {
    const { refreshToken } = req.body;
    if (!refreshToken || typeof refreshToken !== "string") {
      return fail(res, 400, "Refresh token wajib diisi.");
    }
    try {
      jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
    } catch (e) {
      return fail(res, 401, "Refresh token tidak valid.");
    }

    const row = await RefreshToken.findOne({
      where: { token_hash: sha(refreshToken), revoked: false, expires_at: { [Op.gt]: new Date() } },
      include: [{ model: User, as: "user" }]
    });
    if (!row || !row.user) {
      return fail(res, 401, "Sesi berakhir, silakan login ulang.");
    }
    return ok(res, { accessToken: signAccess(row.user) }, "Token diperbarui.");
  } catch (err) {
    return handleError(res, err);
  }
}

async function logout(req, res) {
  try {
    const { refreshToken } = req.body;
    if (refreshToken && typeof refreshToken === "string") {
      await RefreshToken.update({ revoked: true }, { where: { token_hash: sha(refreshToken) } });
    }
    return ok(res, null, "Logout berhasil.");
  } catch (err) {
    return handleError(res, err);
  }
}

module.exports = { register, login, refresh, logout };
