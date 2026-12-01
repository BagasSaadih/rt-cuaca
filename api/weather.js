module.exports = async function handler(req, res) {
  const { q } = req.query;
  const apiKey = process.env.WEATHER_API_KEY;

  if (!q) {
    return res.status(400).json({ error: "Parameter lokasi (q) wajib diisi." });
  }

  if (!apiKey) {
    return res.status(500).json({ error: "API Key belum terbaca dari .env." });
  }

  try {
    const response = await fetch(
      `https://api.weatherapi.com/v1/forecast.json?key=${apiKey}&q=${encodeURIComponent(q)}&days=3&aqi=no&lang=id`,
    );
    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        error: data.error?.message || "Kota tidak ditemukan.",
      });
    }

    return res.status(200).json(data);
  } catch (error) {
    return res
      .status(500)
      .json({ error: "Terjadi kesalahan koneksi ke server cuaca." });
  }
};
