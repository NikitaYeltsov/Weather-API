// ============================================================
// SKYCAST — Weather Dashboard
// Uses: wttr.in API — NO registration, NO API key needed!
// Docs: https://wttr.in/:help
// ============================================================

const WTTR_URL = 'https://wttr.in';

// ---- DOM ELEMENTS ----
const cityInput   = document.getElementById('cityInput');
const searchBtn   = document.getElementById('searchBtn');
const errorMsg    = document.getElementById('errorMsg');
const errorText   = document.getElementById('errorText');
const loader      = document.getElementById('loader');
const weatherData = document.getElementById('weatherData');
const dateTimeEl  = document.getElementById('dateTime');

const cityNameEl   = document.getElementById('cityName');
const countryEl    = document.getElementById('country');
const tempEl       = document.getElementById('temp');
const feelsLikeEl  = document.getElementById('feelsLike');
const descEl       = document.getElementById('description');
const humidityEl   = document.getElementById('humidity');
const windEl       = document.getElementById('wind');
const visibilityEl = document.getElementById('visibility');
const pressureEl   = document.getElementById('pressure');
const sunriseEl    = document.getElementById('sunrise');
const sunsetEl     = document.getElementById('sunset');
const weatherIcon  = document.getElementById('weatherIcon');
const forecastList = document.getElementById('forecastList');

const btnC = document.getElementById('btnC');
const btnF = document.getElementById('btnF');

// ---- STATE ----
let currentTempC = null;
let feelsLikeC   = null;
let isCelsius    = true;

// ---- CLOCK ----
function updateClock() {
  const now  = new Date();
  const date = now.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
  const time = now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  dateTimeEl.innerHTML = `${date}<br>${time}`;
}
updateClock();
setInterval(updateClock, 1000);

// ---- WEATHER CODE → EMOJI ----
function getWeatherEmoji(code) {
  const c = parseInt(code);
  if (c === 113) return '☀️';
  if (c === 116) return '⛅';
  if (c === 119 || c === 122) return '☁️';
  if ([143, 248, 260].includes(c)) return '🌫';
  if ([176, 293, 296, 299, 302, 305, 308].includes(c)) return '🌧';
  if ([179, 323, 326, 329, 332, 335, 338, 368, 371, 374, 377].includes(c)) return '❄️';
  if ([200, 386, 389, 392, 395].includes(c)) return '⛈';
  if ([263, 266, 281, 284, 311, 314, 317, 320].includes(c)) return '🌦';
  return '🌡';
}

// ---- WEATHER CODE → DESCRIPTION ----
function getWeatherDesc(code) {
  const map = {
    113: 'Clear / Sunny', 116: 'Partly Cloudy', 119: 'Cloudy', 122: 'Overcast',
    143: 'Mist', 176: 'Patchy rain nearby', 179: 'Patchy snow nearby',
    200: 'Thundery outbreaks', 227: 'Blowing snow', 230: 'Blizzard',
    248: 'Fog', 260: 'Freezing fog', 263: 'Patchy light drizzle',
    266: 'Light drizzle', 281: 'Freezing drizzle', 284: 'Heavy freezing drizzle',
    293: 'Patchy light rain', 296: 'Light rain', 299: 'Moderate rain',
    302: 'Heavy rain', 305: 'Heavy rain at times', 308: 'Torrential rain',
    311: 'Light freezing rain', 314: 'Moderate freezing rain',
    317: 'Light sleet', 320: 'Moderate sleet', 323: 'Patchy light snow',
    326: 'Light snow', 329: 'Patchy moderate snow', 332: 'Moderate snow',
    335: 'Patchy heavy snow', 338: 'Heavy snow', 350: 'Ice pellets',
    353: 'Light rain shower', 356: 'Moderate rain shower', 359: 'Torrential rain shower',
    362: 'Light sleet showers', 365: 'Moderate sleet showers',
    368: 'Light snow showers', 371: 'Moderate snow showers',
    374: 'Light ice pellet showers', 377: 'Moderate ice pellet showers',
    386: 'Patchy light rain with thunder', 389: 'Heavy rain with thunder',
    392: 'Patchy light snow with thunder', 395: 'Heavy snow with thunder',
  };
  return map[parseInt(code)] || 'Unknown conditions';
}

// ---- TEMPERATURE ----
function cToF(c) { return Math.round(c * 9 / 5 + 32); }

function displayTemp() {
  if (currentTempC === null) return;
  if (isCelsius) {
    tempEl.textContent      = `${Math.round(currentTempC)}°C`;
    feelsLikeEl.textContent = `${Math.round(feelsLikeC)}°C`;
  } else {
    tempEl.textContent      = `${cToF(currentTempC)}°F`;
    feelsLikeEl.textContent = `${cToF(feelsLikeC)}°F`;
  }
}

btnC.addEventListener('click', () => {
  isCelsius = true;
  btnC.classList.add('active');
  btnF.classList.remove('active');
  displayTemp();
});

btnF.addEventListener('click', () => {
  isCelsius = false;
  btnF.classList.add('active');
  btnC.classList.remove('active');
  displayTemp();
});

// ---- UI HELPERS ----
function showLoader()  { loader.classList.remove('hidden'); }
function hideLoader()  { loader.classList.add('hidden'); }
function showWeather() { weatherData.classList.remove('hidden'); }
function hideWeather() { weatherData.classList.add('hidden'); }
function showError(msg) {
  errorText.textContent = msg;
  errorMsg.classList.remove('hidden');
}
function hideError() { errorMsg.classList.add('hidden'); }

// ---- RENDER FORECAST ----
function renderForecast(data) {
  forecastList.innerHTML = '';
  data.weather.forEach(day => {
    const date    = new Date(day.date + 'T12:00:00');
    const dayName = date.toLocaleDateString('en-GB', { weekday: 'short' });
    const code    = parseInt(day.hourly[4]?.weatherCode || day.hourly[0]?.weatherCode || 113);
    const icon    = getWeatherEmoji(code);
    const high    = Math.round(parseFloat(day.maxtempC));
    const low     = Math.round(parseFloat(day.mintempC));

    const el = document.createElement('div');
    el.className = 'forecast-item';
    el.innerHTML = `
      <div class="forecast-day">${dayName}</div>
      <div class="forecast-icon">${icon}</div>
      <div class="forecast-high">${high}°</div>
      <div class="forecast-low">${low}°</div>
    `;
    forecastList.appendChild(el);
  });
}

// ---- RENDER UV INDEX (replaces AQI panel) ----
function renderUV(uvIndex) {
  const uv  = parseInt(uvIndex) || 0;
  const pct = Math.min((uv / 11) * 100, 100);

  let color, label;
  if (uv <= 2)       { color = '#00e096'; label = 'Low'; }
  else if (uv <= 5)  { color = '#f7c948'; label = 'Moderate'; }
  else if (uv <= 7)  { color = '#ff6b35'; label = 'High'; }
  else if (uv <= 10) { color = '#ff3d3d'; label = 'Very High'; }
  else               { color = '#9b30ff'; label = 'Extreme'; }

  document.getElementById('aqiFill').style.width      = `${pct}%`;
  document.getElementById('aqiFill').style.background = color;
  document.getElementById('aqiNumber').textContent    = uv;
  document.getElementById('aqiNumber').style.color    = color;
  document.getElementById('aqiStatus').textContent    = label;
}

// ---- MAIN FETCH ----
async function fetchWeather(city) {
  hideError();
  hideWeather();
  showLoader();

  try {
    const res = await fetch(
      `${WTTR_URL}/${encodeURIComponent(city)}?format=j1`
    );

    if (!res.ok) throw new Error(`City "${city}" not found. Try another name.`);

    const data = await res.json();

    if (!data?.current_condition?.length) {
      throw new Error(`No weather data found for "${city}".`);
    }

    const current  = data.current_condition[0];
    const area     = data.nearest_area[0];
    const cityName = area.areaName[0]?.value || city;
    const country  = area.country[0]?.value  || '';

    currentTempC = parseFloat(current.temp_C);
    feelsLikeC   = parseFloat(current.FeelsLikeC);

    const code = parseInt(current.weatherCode);

    cityNameEl.textContent   = cityName;
    countryEl.textContent    = country;
    descEl.textContent       = getWeatherDesc(code);
    weatherIcon.textContent  = getWeatherEmoji(code);
    humidityEl.textContent   = `${current.humidity}%`;
    windEl.textContent       = `${current.windspeedKmph} km/h`;
    visibilityEl.textContent = `${current.visibility} km`;
    pressureEl.textContent   = `${current.pressure} hPa`;

    const astro = data.weather[0]?.astronomy[0];
    sunriseEl.textContent = astro?.sunrise || '—';
    sunsetEl.textContent  = astro?.sunset  || '—';

    const uvIndex = data.weather[0]?.uvIndex || 0;
    renderUV(uvIndex);

    isCelsius = true;
    btnC.classList.add('active');
    btnF.classList.remove('active');
    displayTemp();

    renderForecast(data);

    hideLoader();
    showWeather();

  } catch (err) {
    hideLoader();
    showError(err.message || 'Something went wrong. Check your connection and try again.');
  }
}

// ---- EVENTS ----
searchBtn.addEventListener('click', () => {
  const city = cityInput.value.trim();
  if (!city) return;
  fetchWeather(city);
});

cityInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    const city = cityInput.value.trim();
    if (!city) return;
    fetchWeather(city);
  }
});

// ---- AUTO-LOAD ----
window.addEventListener('load', () => {
  fetchWeather('London');
});