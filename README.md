# 🌤️ RT CUACA — Realtime Weather Web Application

Aplikasi web pemantau cuaca *real-time* dan prakiraan 3 hari ke depan dengan antarmuka adaptif siang/malam serta arsitektur *serverless proxy* untuk mengamankan kredensial API.

🔗 **Live Demo:** [Masukkan URL .vercel.app Anda di sini]

## ✨ Fitur Utama
- **Real-Time Weather & 3-Day Forecast:** Menampilkan suhu aktual, kelembapan udara, kecepatan angin, kondisi cuaca, serta rentang suhu maksimum/minimum untuk 3 hari ke depan.
- **Dynamic Day/Night UI:** Tema antarmuka (latar belakang, pencahayaan matahari/bulan, dan palet warna) otomatis menyesuaikan jam lokal (`localtime`) dari kota yang dicari.
- **Geolocation Detection:** Mengambil data cuaca berdasarkan titik koordinat GPS pengguna secara langsung melalui Browser Geolocation API.
- **Search History Persistence:** Menyimpan hingga 4 riwayat pencarian kota terakhir secara otomatis menggunakan `localStorage` untuk akses cepat.
- **Async State & Error Handling:** Penanganan status *loading* dan validasi *error* informatif ketika kota tidak ditemukan atau akses lokasi ditolak.

## 🛠️ Arsitektur & Teknologi
- **Frontend:** Semantic HTML5, Modern CSS3 (Flexbox, Grid, Glassmorphism, CSS Variables), Vanilla JavaScript (ES6+ `async/await`).
- **Backend Proxy:** Node.js Serverless Function (`/api/weather.js`) di-deploy pada **Vercel** untuk menyembunyikan `WEATHER_API_KEY` melalui *Environment Variables* sehingga tidak terekspos di sisi klien (*client-side*).
- **External API:** WeatherAPI.com REST API.

## 🚀 Cara Menjalankan Secara Lokal
1. Clone repositori ini:
   ```bash
   git clone [https://github.com/username/rt-cuaca.git](https://github.com/username/rt-cuaca.git)