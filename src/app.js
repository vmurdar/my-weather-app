import './style.css';

const API_KEY = import.meta.env.VITE_OPENWEATHER_API_KEY;
const BASE_URL = "https://api.openweathermap.org/data/2.5/weather";

const timeEl = document.getElementById("time");
const tempEl = document.getElementById("temp");
const feelsEl = document.getElementById("feels");
const humidityEl = document.getElementById("humidity");
const conditionEl = document.getElementById("condition");
const iconEl = document.getElementById("icon");

// 24-hour clock (HH:MM:SS)
setInterval(() => {
  const now = new Date();

  timeEl.textContent = now.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false
  });

}, 1000);

// Weather
async function fetchWeather() {
  try {
    const url = `${BASE_URL}?lat=42.4578&lon=-71.2612&appid=${API_KEY}&units=imperial`;

    const res = await fetch(url);
    const data = await res.json();

    tempEl.textContent = `${Math.round(data.main.temp)}°`;
    feelsEl.textContent = `${Math.round(data.main.feels_like)}°`;
    humidityEl.textContent = `${data.main.humidity}%`;
    conditionEl.textContent = data.weather[0].main;

    const iconCode = data.weather[0].icon;
    iconEl.src = `https://openweathermap.org/img/wn/${iconCode}@2x.png`;

  } catch (err) {
    console.error("Weather fetch failed:", err);
  }
}

fetchWeather();
setInterval(fetchWeather, 180000);