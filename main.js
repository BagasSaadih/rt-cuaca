// seleksi elemen DOM
const searchForm = document.getElementById("search-form");
const cityInput = document.getElementById("city-input");
const geoBtn = document.getElementById("geo-btn");
const recentCitiesContainer = document.getElementById("recent-cities");
const loadingEl = document.getElementById("loading");
const errorEl = document.getElementById("error-message");
const weatherContentEl = document.getElementById("weather-content");
const forecastContainer = document.getElementById("forecast");

const STORAGE_KEY = "rt_cuaca_recent_cities";

// 1. Pemetaan kode kondisi WeatherAPI ke Emoji
function getIconEmoji(code, isNightMode = false) {
  if ([1000].includes(code)) return isNightMode ? "🌙" : "☀️";
  if ([1003].includes(code)) return isNightMode ? "☁️" : "🌤️";
  if ([1006, 1009].includes(code)) return "☁️";
  if ([1030, 1135, 1147].includes(code)) return "🌫️";
  if ([1063, 1150, 1153, 1180, 1183, 1240].includes(code))
    return isNightMode ? "🌧️" : "🌦️";
  if ([1186, 1189, 1192, 1195, 1243, 1246].includes(code)) return "🌧️";
  if (
    [
      1066, 1069, 1072, 1168, 1171, 1204, 1207, 1210, 1213, 1216, 1219, 1222,
      1225, 1237, 1249, 1252, 1255, 1258, 1261, 1264,
    ].includes(code)
  )
    return "❄️";
  if (
    [1069, 1072, 1168, 1171, 1204, 1207, 1237, 1249, 1252, 1261, 1264].includes(
      code,
    )
  )
    return "❄️";
  if ([1087, 1273, 1276, 1279, 1282].includes(code)) return "⛈️";
  return "🌡️";
}

// 2. cek apakah waktu lokal kota termasuk malam (18.00 - 05.59)
function checkIsNight(localtimeStr) {
  const timePart = localtimeStr.split(" ")[1];
  const hour = parseInt(timePart.split(":")[0], 10);
  return hour >= 18 || hour < 6;
}

// 3. Kontrol tampilan Loading & error
function setLoading(isLoading) {
  loadingEl.classList.toggle("hidden", !isLoading);
  if (isLoading) {
    errorEl.classList.add("hidden");
  }
}

function showError(message) {
  errorEl.textContent = message;
  errorEl.classList.remove("hidden");
}

// 4. Manajemen Riwayat Kota di localStorage
function saveRecentCity(cityName) {
  let cities = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  cities = cities.filter((c) => c.toLowerCase() !== cityName.toLowerCase());
  cities.unshift(cityName);
  cities = cities.slice(0, 4);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(cities));
  renderRecentCities();
}

function renderRecentCities() {
  const cities = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  recentCitiesContainer.innerHTML = "";

  cities.forEach((city) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "city-chip";
    btn.textContent = city;
    btn.addEventListener("click", () => fetchWeatherByQuery(city));
    recentCitiesContainer.appendChild(btn);
  });
}

// 5. Render Prakiraan 3 Hari ke dalam Grid
function renderForecast(forecastDays) {
  forecastContainer.innerHTML = "";

  forecastDays.forEach((dayItem, index) => {
    const dateObj = new Date(dayItem.date + "T00:00:00");
    const dayLabel =
      index == 0
        ? "Hari ini"
        : dateObj.toLocaleDateString("id-ID", { weekday: "short" });

    const emoji = getIconEmoji(dayItem.day.condition.code, false);
    const maxTemp = Math.round(dayItem.day.maxtemp_c);
    const minTemp = Math.round(dayItem.day.mintemp_c);

    const card = document.createElement("div");
    card.className = "forecast-item";
    card.innerHTML = `
      <span class="forecast-day">${dayLabel}</span>
      <span class="forecast-emoji">${emoji}</span>
      <span class="forecast-temp">${maxTemp}° / ${minTemp}°</span>
    `;
    forecastContainer.appendChild(card);
  });
}

// 6. Render Data Cuaca Utama & Ganti Tema Siang/Malam
function renderWeather(result) {
  const { location, current, forecast } = result;
  const nightMode = checkIsNight(location.localtime);
  const emoji = getIconEmoji(current.condition.code, nightMode);

  const body = document.body;
  const card = document.querySelector(".weather-card");
  const sun = document.querySelector(".sun");
  const moon = document.querySelector(".moon");

  if (nightMode) {
    body.dataset.mode = "night";
    card.dataset.mode = "night";
    sun.style.display = "none";
    moon.style.display = "block";
  } else {
    body.dataset.mode = "day";
    card.dataset.mode = "day";
    sun.style.display = "block";
    moon.style.display = "none";
  }

  const localDate = new Date(location.localtime.replace(" ", "T"));
  const formattedDate = localDate.toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  document.querySelector(".city").textContent = location.name;
  document.querySelector(".date").textContent = formattedDate;
  document.querySelector(".humidity").textContent = `💧 ${current.humidity}%`;
  document.querySelector(".wind").textContent = `💨 ${current.wind_kph} km/h`;
  document.querySelector(".temperature").textContent = `${current.temp_c} °C`;
  document.querySelector(".weather-icon").textContent = emoji;
  document.querySelector(".condition-text").textContent =
    current.condition.text;

  renderForecast(forecast.forecastday);
  saveRecentCity(location.name);
}

// 7. Fetch data melalui Vercel Serverless Function (/api/weather)
async function fetchWeatherByQuery(query) {
  setLoading(true);
  try {
    const response = await fetch(`/api/weather?q=${encodeURIComponent(query)}`);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Gagal mengambil data cuaca.");
    }

    renderWeather(data);
  } catch (err) {
    showError(err.message);
  } finally {
    setLoading(false);
  }
}

// 8. Event Listener Pencarian & GPS Geolocation
searchForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const query = cityInput.value.trim();
  if (!query) return;
  fetchWeatherByQuery(query);
  cityInput.value = "";
});

geoBtn.addEventListener("click", () => {
  if (!navigator.geolocation) {
    showError("Browser Anda tidak mendukung fitur deteksi lokasi.");
    return;
  }

  setLoading(true);
  navigator.geolocation.getCurrentPosition(
    (position) => {
      const { latitude, longitude } = position.coords;
      fetchWeatherByQuery(`${latitude}, ${longitude}`);
    },
    () => {
      setLoading(false);
      showError(
        "Izin akses lokasi ditolak. Silakan cari nama kota secara manual.",
      );
    },
  );
});

// Inisialisasi saat halaman pertama kali dibuka
window.addEventListener("DOMContentLoaded", () => {
  renderRecentCities();
  const savedCities = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  const initialCity = savedCities[0] || "Jakarta";
  fetchWeatherByQuery(initialCity);
});
