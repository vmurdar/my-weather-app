import './style.css';

const API_KEY = import.meta.env.VITE_OPENWEATHER_API_KEY;
const BASE_URL = "https://api.openweathermap.org/data/2.5/forecast";

// =============================
// DOM CACHE
// =============================
const timeEl = document.getElementById("time");
const tempEl = document.getElementById("temp");
const feelsEl = document.getElementById("feels");
const humidityEl = document.getElementById("humidity");
const conditionEl = document.getElementById("condition");
const iconEl = document.getElementById("icon");

// =============================
// VISIBILITY STATE
// =============================
let isVisible = true;
document.addEventListener("visibilitychange", () => {
  isVisible = !document.hidden;
});

// =============================
// TIME (optimized)
// =============================
const timeFormatter = new Intl.DateTimeFormat([], {
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: false
});

let lastTime = "";

function updateTime() {
  if (!isVisible) return;

  const now = new Date();
  const newTime = timeFormatter.format(now);

  if (newTime !== lastTime) {
    timeEl.textContent = newTime;
    lastTime = newTime;
  }
}

function tick() {
  updateTime();
  const now = new Date();
  const delay = 1000 - now.getMilliseconds();
  setTimeout(tick, delay);
}

// =============================
// FORECAST PROCESSING (unchanged logic, cleaned)
// =============================
function processForecast(list) {
  const days = {};

  list.forEach(item => {
    const localDate = new Date(item.dt * 1000);

    const dateKey =
      localDate.getFullYear() + "-" +
      String(localDate.getMonth() + 1).padStart(2, "0") + "-" +
      String(localDate.getDate()).padStart(2, "0");

    const hour = localDate.getHours();

    if (!days[dateKey]) {
      days[dateKey] = {
        min: Infinity,
        max: -Infinity,
        candidates: []
      };
    }

    days[dateKey].min = Math.min(days[dateKey].min, item.main.temp_min);
    days[dateKey].max = Math.max(days[dateKey].max, item.main.temp_max);

    if (hour >= 10 && hour <= 18) {
      days[dateKey].candidates.push({
        hour,
        weather: item.weather[0]
      });
    }
  });

  const sortedDates = Object.keys(days).sort();

  return sortedDates
    .slice(1, 4)
    .map(date => {
      const day = days[date];

      let condition = null;

      if (day.candidates.length > 0) {
        condition = day.candidates.reduce((best, curr) =>
          Math.abs(curr.hour - 14) < Math.abs(best.hour - 14) ? curr : best
        ).weather;
      }

      return {
        date,
        min: Math.round(day.min),
        max: Math.round(day.max),
        condition
      };
    });
}

// =============================
// LABELS
// =============================
function getDayLabel(dateStr) {
  const [y, m, d] = dateStr.split("-");
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString([], { weekday: "short" });
}

// =============================
// RENDER FORECAST (minimized DOM writes)
// =============================
let lastForecastHTML = "";

function renderForecast(forecast) {
  const daysEl = document.getElementById("days");
  const minEl = document.getElementById("min-row");
  const maxEl = document.getElementById("max-row");

  const daysHTML = forecast.map(d => `<span>${getDayLabel(d.date)}</span>`).join("");
  const minHTML = forecast.map(d => `<span>${d.min}</span>`).join("");
  const maxHTML = forecast.map(d => `<span>${d.max}</span>`).join("");

  const combined = daysHTML + minHTML + maxHTML;

  if (combined === lastForecastHTML) return;
  lastForecastHTML = combined;

  daysEl.innerHTML = daysHTML;
  minEl.innerHTML = minHTML;
  maxEl.innerHTML = maxHTML;
}

// =============================
// SVG ICONS (unchanged)
// =============================
function getWeatherSVG(main) {
  switch (main.toLowerCase()) {
    case "clear":
      return `<svg viewBox="0 0 24 24" fill="white"><circle cx="12" cy="12" r="5"/></svg>`;
    case "clouds":
      return `<svg viewBox="0 0 24 24" fill="white"><ellipse cx="12" cy="14" rx="7" ry="4"/></svg>`;
    case "rain":
      return `<svg viewBox="0 0 24 24" fill="white">
        <ellipse cx="12" cy="10" rx="6" ry="3"/>
        <line x1="9" y1="14" x2="9" y2="18" stroke="white" stroke-width="2"/>
        <line x1="12" y1="14" x2="12" y2="18" stroke="white" stroke-width="2"/>
        <line x1="15" y1="14" x2="15" y2="18" stroke="white" stroke-width="2"/>
      </svg>`;
    case "snow":
      return `<svg viewBox="0 0 24 24" fill="white">
        <text x="6" y="18" font-size="14">*</text>
      </svg>`;
    default:
      return `<svg viewBox="0 0 24 24" fill="white"><circle cx="12" cy="12" r="4"/></svg>`;
  }
}

// =============================
// WEATHER FETCH (optimized)
// =============================
let lastWeatherHash = "";

async function fetchWeather() {
  if (!isVisible) return;

  try {
    const url = `${BASE_URL}?lat=42.4578&lon=-71.2612&appid=${API_KEY}&units=imperial`;
    const res = await fetch(url);
    const data = await res.json();

    const hash = JSON.stringify(data.list.slice(0, 8));
    if (hash === lastWeatherHash) return;
    lastWeatherHash = hash;

    const current = data.list[0];

    const newTemp = `${Math.round(current.main.temp)} F`;
    const newFeels = `${Math.round(current.main.feels_like)} F`;
    const newHumidity = `${current.main.humidity}%`;
    const newCondition = current.weather[0].main;
    const newIcon = getWeatherSVG(newCondition);

    if (tempEl.textContent !== newTemp) tempEl.textContent = newTemp;
    if (feelsEl.textContent !== newFeels) feelsEl.textContent = newFeels;
    if (humidityEl.textContent !== newHumidity) humidityEl.textContent = newHumidity;
    if (conditionEl.textContent !== newCondition) conditionEl.textContent = newCondition;
    if (iconEl.innerHTML !== newIcon) iconEl.innerHTML = newIcon;

    const forecast = processForecast(data.list);
    renderForecast(forecast);

  } catch (err) {
    console.error(err);
  }
}

// =============================
// WEATHER SCHEDULER (aligned)
// =============================
function scheduleWeather() {
  fetchWeather();

  const now = new Date();
  const minutes = now.getMinutes();
  const delay = (30 - (minutes % 30)) * 60 * 1000;

  setTimeout(scheduleWeather, delay);
}

// =============================
// INIT
// =============================
tick();
scheduleWeather();