// Format respons seragam: { success, message, data }
function ok(res, data = null, message = "OK", code = 200) {
  return res.status(code).json({ success: true, message, data });
}

function fail(res, code, message) {
  return res.status(code).json({ success: false, message });
}

// Galat yang sengaja dilempar (mis. dari dalam sequelize.transaction)
class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function handleError(res, err) {
  if (err instanceof HttpError) {
    return fail(res, err.status, err.message);
  }
  if (err.name === "SequelizeUniqueConstraintError") {
    return fail(res, 409, "Data sudah ada (duplikat)");
  }
  if (err.name === "SequelizeForeignKeyConstraintError") {
    return fail(res, 409, "Data masih dipakai data lain");
  }
  console.error(err);
  return fail(res, 500, err.message || "Terjadi kesalahan server");
}

module.exports = { ok, fail, handleError, HttpError };
