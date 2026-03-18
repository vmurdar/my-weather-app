const timeEl = document.getElementById("time");
const tempEl = document.getElementById("temp");
const feelsEl = document.getElementById("feels");
const humidityEl = document.getElementById("humidity");
const conditionEl = document.getElementById("condition");

// Clock (HH:MM:SS)
setInterval(() => {
  const now = new Date();
  timeEl.textContent = now.toLocaleTimeString();
}, 1000);

// Weather fetch
async function fetchWeather() {
  try {
    const res = await fetch(
      "https://api.openweathermap.org/data/2.5/weather?lat=42.4578&lon=-71.2612&appid=f51d33d8a4c50f61ca2fa8844985e2e9&units=imperial"
    );

    const data = await res.json();

    tempEl.textContent = `${Math.round(data.main.temp)} °F`;
    feelsEl.textContent = `${Math.round(data.main.feels_like)} °F`;
    humidityEl.textContent = `${data.main.humidity}%`;
    conditionEl.textContent = data.weather[0].main;

  } catch (err) {
    console.error("Weather fetch failed:", err);
  }
}

// Initial + interval
fetchWeather();
setInterval(fetchWeather, 180000);