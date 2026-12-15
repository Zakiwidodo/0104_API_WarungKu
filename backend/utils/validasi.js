// Validasi masukan (SRS 5.2: cegah nilai kosong dan bilangan negatif)
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const INT_MAX = 2147483647;

// Ambil teks dari body/query; selain string dianggap kosong (mencegah error .trim())
const teks = (v) => (typeof v === "string" ? v.trim() : "");

const bulatNonNegatif = (v) => /^\d+$/.test(String(v)) && Number(v) <= INT_MAX;
const bulatPositif = (v) => bulatNonNegatif(v) && Number(v) > 0;

module.exports = { EMAIL_RE, teks, bulatNonNegatif, bulatPositif };
