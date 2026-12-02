// ============================================================
// WeatherWise — Application Logic
// Sprint 1: current weather + unit toggle + errors + loading
// Sprint 2: 5-day forecast + geolocation + favorites + dark mode
// ============================================================

/* --- DOM elements --- */
const searchForm = document.getElementById("searchForm");
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const geoBtn = document.getElementById("geoBtn");

const loader = document.getElementById("loader");
const loaderText = document.getElementById("loaderText");
const errorEl = document.getElementById("error");
const errorMsg = document.getElementById("errorMsg");
const errorClose = document.getElementById("errorClose");

const currentCard = document.getElementById("currentCard");
const forecastCard = document.getElementById("forecastCard");
const forecastStatus = document.getElementById("forecastStatus");
const favoritesCard = document.getElementById("favoritesCard");
const alertsCard = document.getElementById("alertsCard");
const alertsStatus = document.getElementById("alertsStatus");
const alertsList = document.getElementById("alertsList");
const dismissAlertsBtn = document.getElementById("dismissAlertsBtn");
const checkCurrentAlertsBtn = document.getElementById("checkCurrentAlerts");
const mapCard = document.getElementById("mapCard");
const weatherMap = document.getElementById("weatherMap");
const loadMapBtn = document.getElementById("loadMapBtn");
const openMapLink = document.getElementById("openMapLink");
const connectionStatus = document.getElementById("connectionStatus");
const installAppBtn = document.getElementById("installAppBtn");
const shareWeatherBtn = document.getElementById("shareWeatherBtn");
const copyWeatherLinkBtn = document.getElementById("copyWeatherLinkBtn");
const shareWeatherUrl = document.getElementById("shareWeatherUrl");
const shareStatus = document.getElementById("shareStatus");

const cityNameEl = document.getElementById("cityName");
const cityDateEl = document.getElementById("cityDate");
const tempValueEl = document.getElementById("tempValue");
const unitLabelEl = document.getElementById("unitLabel");
const weatherIconEl = document.getElementById("weatherIcon");
const weatherDescEl = document.getElementById("weatherDesc");
const feelsLikeEl = document.getElementById("feelsLike");
const humidityEl = document.getElementById("humidity");
const windEl = document.getElementById("wind");

const unitToggle = document.getElementById("unitToggle");
const themeToggle = document.getElementById("themeToggle");
const themeIcon = themeToggle.querySelector(".theme-icon");

const forecastList = document.getElementById("forecastList");
const favList = document.getElementById("favList");
const clearFavs = document.getElementById("clearFavs");

/* --- State --- */
const LAST_WEATHER_KEY = "ww_last_weather_v1";
const WEATHER_REQUEST_TIMEOUT_MS = 15000;
const NWS_ALERTS_URL = "https://api.weather.gov/alerts/active";

function readStorage(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

function readStoredBoolean(key, fallback) {
  try {
    const value = JSON.parse(readStorage(key));
    return typeof value === "boolean" ? value : fallback;
  } catch {
    return fallback;
  }
}

function readStoredFavorites() {
  try {
    const stored = JSON.parse(readStorage("ww_favorites"));
    if (!Array.isArray(stored)) return [];
    const seen = new Set();
    return stored
      .filter((city) => typeof city === "string")
      .map((city) => city.trim())
      .filter((city) => {
        const normalized = city.toLocaleLowerCase();
        if (!city || seen.has(normalized)) return false;
        seen.add(normalized);
        return true;
      })
      .slice(0, 5);
  } catch {
    return [];
  }
}

let isMetric = readStoredBoolean("ww_isMetric", true);
let favorites = readStoredFavorites();
let isDark = readStoredBoolean("ww_isDark", false);
let currentWeatherData = null;
let forecastEntries = [];
let forecastTimezoneOffset = 0;
let deferredInstallPrompt = null;

/* --- Theme init --- */
function applyTheme() {
  document.documentElement.setAttribute("data-theme", isDark ? "dark" : "light");
  themeIcon.textContent = isDark ? "☀️" : "🌙";
  themeToggle.setAttribute("aria-pressed", String(isDark));
  unitToggle.checked = !isMetric; // UI shows °F when not metric
}

/* --- Unit helpers --- */
function formatTemp(celsius) {
  return isMetric ? Math.round(celsius) : Math.round(celsius * 1.8 + 32);
}
function formatUnitLabel() {
  return isMetric ? "°C" : "°F";
}

function formatWind(metersPerSecond) {
  const value = isMetric ? metersPerSecond : metersPerSecond * 2.23694;
  return `${Math.round(value)} ${isMetric ? "m/s" : "mph"}`;
}

/* --- Loading / Error UI --- */
function showLoading(msg = "Loading weather…") {
  loader.hidden = false;
  loader.style.display = "flex";
  loaderText.textContent = msg;
  hideError();
}
function hideLoading() {
  loader.hidden = true;
  loader.style.display = "none";
}
function showError(msg) {
  hideLoading();
  errorMsg.textContent = msg;
  errorEl.hidden = false;
  errorEl.style.display = "block";
}

function updateConnectionStatus() {
  const offline = navigator.onLine === false;
  if (offline) {
    connectionStatus.hidden = false;
    connectionStatus.dataset.offline = "true";
    connectionStatus.textContent = "You're offline. WeatherWise will show your last saved weather when available.";
    return;
  }
  if (connectionStatus.dataset.offline === "true") {
    connectionStatus.hidden = false;
    connectionStatus.dataset.offline = "false";
    connectionStatus.textContent = "You're back online. Weather updates are available.";
    setTimeout(() => {
      if (navigator.onLine !== false) connectionStatus.hidden = true;
    }, 5000);
    return;
  }
  connectionStatus.hidden = true;
}
function hideError() {
  errorEl.hidden = true;
  errorEl.style.display = "none";
}

/* --- Render current weather --- */
function renderCurrent(data) {
  currentWeatherData = data;
  const dt = new Date(data.dt * 1000);
  const options = { weekday: "long", year: "numeric", month: "long", day: "numeric" };
  cityNameEl.textContent = `${data.name}, ${data.sys.country}`;
  cityDateEl.textContent = dt.toLocaleDateString(undefined, options);
  tempValueEl.textContent = formatTemp(data.main.temp);
  unitLabelEl.textContent = formatUnitLabel();
  weatherDescEl.textContent = data.weather[0].description;
  feelsLikeEl.textContent = `${formatTemp(data.main.feels_like)} ${formatUnitLabel()}`;
  humidityEl.textContent = `${data.main.humidity}%`;
  windEl.textContent = formatWind(data.wind.speed);

  const iconCode = data.weather[0].icon;
  weatherIconEl.src = `https://openweathermap.org/img/wn/${encodeURIComponent(iconCode)}@2x.png`;
  weatherIconEl.alt = data.weather[0].description;

  currentCard.hidden = false;
  if (!shareWeatherUrl.hidden) shareWeatherUrl.value = createShareUrl();
  renderLocationMap(data);
}

/* --- Render 5-day forecast --- */
function renderForecast(list, timezoneOffset = 0) {
  forecastEntries = Array.isArray(list) ? list : [];
  forecastTimezoneOffset = Number(timezoneOffset) || 0;
  forecastList.replaceChildren();
  const grouped = new Map();

  for (const entry of forecastEntries) {
    if (!entry?.main || !Number.isFinite(entry.dt)) continue;
    const localDate = new Date((entry.dt + forecastTimezoneOffset) * 1000);
    const dateKey = localDate.toISOString().slice(0, 10);
    const localHour = localDate.getUTCHours();
    const group = grouped.get(dateKey);
    if (!group) {
      grouped.set(dateKey, {
        dateKey,
        high: entry.main.temp_max,
        low: entry.main.temp_min,
        representative: entry,
        middayDistance: Math.abs(localHour - 12),
      });
      continue;
    }
    group.high = Math.max(group.high, entry.main.temp_max);
    group.low = Math.min(group.low, entry.main.temp_min);
    const distance = Math.abs(localHour - 12);
    if (distance < group.middayDistance) {
      group.representative = entry;
      group.middayDistance = distance;
    }
  }

  const daily = [...grouped.values()].slice(0, 5);
  if (!daily.length) {
    forecastCard.hidden = true;
    return;
  }

  daily.forEach((day) => {
    const date = new Date(`${day.dateKey}T12:00:00Z`);
    const condition = day.representative.weather?.[0] || {};
    const card = document.createElement("article");
    card.className = "forecast-day";

    const dayLabel = document.createElement("div");
    dayLabel.className = "day";
    dayLabel.textContent = date.toLocaleDateString(undefined, {
      weekday: "short",
      month: "short",
      day: "numeric",
      timeZone: "UTC",
    });
    card.appendChild(dayLabel);

    if (condition.icon) {
      const icon = document.createElement("img");
      icon.className = "icon";
      icon.src = `https://openweathermap.org/img/wn/${encodeURIComponent(condition.icon)}@2x.png`;
      icon.alt = condition.description || "Weather condition";
      icon.width = 48;
      icon.height = 48;
      card.appendChild(icon);
    }

    const description = document.createElement("p");
    description.className = "forecast-description";
    description.textContent = condition.description || "Conditions unavailable";
    card.appendChild(description);

    const temps = document.createElement("p");
    temps.className = "temps";
    temps.textContent = `High ${formatTemp(day.high)} ${formatUnitLabel()} / Low ${formatTemp(day.low)} ${formatUnitLabel()}`;
    card.appendChild(temps);
    forecastList.appendChild(card);
  });
  forecastCard.hidden = false;
}

function renderLocationMap(data) {
  const latitude = Number(data.coord?.lat);
  const longitude = Number(data.coord?.lon);
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)
    || Math.abs(latitude) > 90 || Math.abs(longitude) > 180) {
    mapCard.hidden = true;
    weatherMap.src = "";
    loadMapBtn.hidden = true;
    return;
  }

  const label = `${data.name}, ${data.sys?.country || ""}`.trim();
  const margin = 0.025;
  const bounds = [
    longitude - margin,
    latitude - margin,
    longitude + margin,
    latitude + margin,
  ].map((coordinate) => coordinate.toFixed(5)).join(",");
  weatherMap.title = `OpenStreetMap showing ${label}`;
  weatherMap.dataset.mapUrl = `https://www.openstreetmap.org/export/embed.html?bbox=${encodeURIComponent(bounds)}&layer=mapnik&marker=${latitude}%2C${longitude}`;
  weatherMap.src = "";
  weatherMap.hidden = true;
  loadMapBtn.hidden = false;
  openMapLink.href = `https://www.openstreetmap.org/?mlat=${latitude}&mlon=${longitude}#map=12/${latitude}/${longitude}`;
  openMapLink.textContent = `Open ${label} in OpenStreetMap`;
  mapCard.hidden = false;
}

function createShareUrl() {
  const url = new URL(window.location.href);
  url.search = "";
  url.hash = "";
  url.searchParams.set("city", `${currentWeatherData.name}, ${currentWeatherData.sys.country}`);
  url.searchParams.set("units", isMetric ? "metric" : "imperial");
  return url.toString();
}

function revealShareUrl(url) {
  shareWeatherUrl.value = url;
  shareWeatherUrl.hidden = false;
  copyWeatherLinkBtn.hidden = false;
  shareStatus.textContent = "Share link ready. Copy it using the Copy link button or select the URL.";
  shareWeatherUrl.focus();
  shareWeatherUrl.select();
}

async function copyShareUrl() {
  const url = createShareUrl();
  shareWeatherUrl.value = url;
  shareWeatherUrl.hidden = false;
  copyWeatherLinkBtn.hidden = false;
  try {
    if (!navigator.clipboard?.writeText) throw new Error("Clipboard unavailable");
    await navigator.clipboard.writeText(url);
    shareStatus.textContent = "Weather link copied to the clipboard.";
  } catch {
    revealShareUrl(url);
  }
}

async function shareWeather() {
  if (!currentWeatherData) return;
  const url = createShareUrl();
  const title = `Weather in ${currentWeatherData.name}`;
  const text = `${currentWeatherData.weather[0].description}, ${formatTemp(currentWeatherData.main.temp)} ${formatUnitLabel()}`;
  if (navigator.share) {
    try {
      await navigator.share({ title, text, url });
      shareStatus.textContent = "Weather shared.";
      return;
    } catch (error) {
      if (error.name === "AbortError") return;
    }
  }
  await copyShareUrl();
}

function getSharedCity() {
  try {
    const params = new URLSearchParams(window.location.search);
    const unit = params.get("units");
    if (unit === "metric" || unit === "imperial") {
      isMetric = unit === "metric";
      writeStorage("ww_isMetric", JSON.stringify(isMetric));
      unitToggle.checked = !isMetric;
    }
    return params.get("city")?.trim() || "";
  } catch {
    return "";
  }
}

function registerPwa() {
  if (!navigator.serviceWorker || !window.location || window.location.protocol === "file:") return;
  navigator.serviceWorker.register("./service-worker.js").catch(() => {
    connectionStatus.hidden = false;
    connectionStatus.textContent = "Offline support could not be initialized in this browser.";
  });
}

function setupInstallPrompt() {
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    deferredInstallPrompt = event;
    installAppBtn.hidden = false;
  });
  window.addEventListener("appinstalled", () => {
    deferredInstallPrompt = null;
    installAppBtn.hidden = true;
    connectionStatus.hidden = false;
    connectionStatus.textContent = "WeatherWise was installed.";
  });
}

async function requestCurrentCity(city) {
  const url = `${CONFIG.BASE_URL}/weather?q=${encodeURIComponent(city)}&appid=${CONFIG.API_KEY}&units=metric`;
  return fetchWeatherData([url], async ([response]) => {
    if (!response.ok) throw new Error("Unable to find coordinates for this saved location.");
    return response.json();
  });
}

function validCoordinates(coordinates) {
  const latitude = Number(coordinates?.lat);
  const longitude = Number(coordinates?.lon);
  return Number.isFinite(latitude) && Number.isFinite(longitude)
    && Math.abs(latitude) <= 90 && Math.abs(longitude) <= 180;
}

async function checkAlertsForCoordinates(city, coordinates) {
  alertsCard.hidden = false;
  alertsStatus.textContent = `Checking official alerts for ${city}…`;
  alertsList.replaceChildren();
  if (!validCoordinates(coordinates)) {
    alertsStatus.textContent = "Location coordinates are not available for this city.";
    return;
  }

  const point = `${Number(coordinates.lat)},${Number(coordinates.lon)}`;
  const url = `${NWS_ALERTS_URL}?point=${encodeURIComponent(point)}`;
  try {
    const data = await fetchWeatherData(
      [{ url, options: { headers: { Accept: "application/geo+json" } } }],
      async ([response]) => {
        if (!response.ok) throw new Error("Official alerts are not available for this point.");
        return response.json();
      }
    );
    const alerts = Array.isArray(data.features) ? data.features : [];
    if (!alerts.length) {
      alertsStatus.textContent = `No active National Weather Service alerts for ${city}.`;
      return;
    }

    alertsStatus.textContent = `${alerts.length} active alert${alerts.length === 1 ? "" : "s"} for ${city}.`;
    alerts.forEach((feature) => {
      const properties = feature.properties || {};
      const item = document.createElement("li");
      item.className = "weather-alert";
      const heading = document.createElement("h3");
      heading.textContent = properties.event || properties.headline || "Weather alert";
      const severity = document.createElement("p");
      severity.className = "alert-severity";
      severity.textContent = `${properties.severity || "Severity not reported"} · ${properties.urgency || "Urgency not reported"}`;
      item.appendChild(heading);
      item.appendChild(severity);

      const details = properties.description || properties.instruction;
      if (details) {
        const description = document.createElement("p");
        description.textContent = details;
        item.appendChild(description);
      }
      alertsList.appendChild(item);
    });
  } catch {
    alertsStatus.textContent = "Official U.S. alerts are unavailable for this area or the alert service could not be reached.";
  }
}

async function checkAlertsForCity(city) {
  alertsCard.hidden = false;
  alertsStatus.textContent = `Checking official alerts for ${city}…`;
  try {
    const current = currentWeatherData
      && currentWeatherData.name.toLocaleLowerCase() === city.toLocaleLowerCase()
      ? currentWeatherData
      : await requestCurrentCity(city);
    await checkAlertsForCoordinates(city, current.coord);
  } catch {
    alertsStatus.textContent = `Could not locate ${city} for an alert check.`;
  }
}

/* --- Render favorites --- */
function renderFavorites() {
  favList.replaceChildren();
  if (favorites.length === 0) {
    favoritesCard.hidden = true;
    return;
  }
  favorites.forEach((city) => {
    const item = document.createElement("li");
    item.className = "favorite-item";

    const viewButton = document.createElement("button");
    viewButton.type = "button";
    viewButton.className = "fav-chip";
    viewButton.textContent = city;
    viewButton.setAttribute("aria-label", `View weather for ${city}`);
    viewButton.addEventListener("click", () => fetchWeather(city));

    const alertsButton = document.createElement("button");
    alertsButton.type = "button";
    alertsButton.className = "secondary-btn";
    alertsButton.textContent = "Alerts";
    alertsButton.setAttribute("aria-label", `Check severe weather alerts for ${city}`);
    alertsButton.addEventListener("click", () => checkAlertsForCity(city));

    const removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.className = "remove-favorite";
    removeButton.textContent = "Remove";
    removeButton.setAttribute("aria-label", `Remove ${city} from saved locations`);
    removeButton.addEventListener("click", () => removeFavorite(city));

    item.appendChild(viewButton);
    item.appendChild(alertsButton);
    item.appendChild(removeButton);
    favList.appendChild(item);
  });
  favoritesCard.hidden = false;
}

function addFavorite(city) {
  if (!favorites.includes(city) && favorites.length < 5) {
    favorites.push(city);
    saveFavorites();
  }
}

function removeFavorite(city) {
  favorites = favorites.filter((c) => c !== city);
  saveFavorites();
}

function saveFavorites() {
  writeStorage("ww_favorites", JSON.stringify(favorites));
  renderFavorites();
}

/* --- API fetch --- */
async function fetchWeatherData(urls, readResponses) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), WEATHER_REQUEST_TIMEOUT_MS);

  try {
    const responses = await Promise.all(
      urls.map((request) => {
        const url = typeof request === "string" ? request : request.url;
        const options = typeof request === "string" ? {} : request.options;
        return fetch(url, { ...options, signal: controller.signal });
      })
    );
    return await readResponses(responses);
  } catch (err) {
    controller.abort();
    if (err?.name === "AbortError") {
      throw new Error("Weather request timed out. Please check your connection and try again.");
    }
    throw err;
  } finally {
    clearTimeout(timeoutId);
  }
}

function requestCurrentWeather(url, cityLabel) {
  return fetchWeatherData([url], async ([response]) => {
    if (!response.ok) {
      if (response.status === 404) throw new Error(`"${cityLabel}" not found. Try another city.`);
      throw new Error("Weather service error. Please try again later.");
    }
    return response.json();
  });
}

function requestForecast(url) {
  return fetchWeatherData([url], async ([response]) => {
    if (!response.ok) return null;
    try {
      return await response.json();
    } catch {
      return null;
    }
  });
}

function storeLastWeather(currentData, forecastData) {
  const safeCurrent = {
    name: currentData.name,
    sys: { country: currentData.sys?.country || "" },
    dt: currentData.dt,
    main: {
      temp: currentData.main.temp,
      feels_like: currentData.main.feels_like,
      humidity: currentData.main.humidity,
    },
    weather: currentData.weather.map(({ description, icon }) => ({ description, icon })),
    wind: { speed: currentData.wind.speed },
  };
  const safeForecast = {
    city: {
      name: forecastData?.city?.name || currentData.name,
      country: forecastData?.city?.country || currentData.sys?.country || "",
      timezone: forecastData?.city?.timezone || 0,
    },
    list: (forecastData?.list || []).map((entry) => ({
      dt: entry.dt,
      main: { temp_max: entry.main.temp_max, temp_min: entry.main.temp_min },
      weather: (entry.weather || []).map(({ description, icon }) => ({ description, icon })),
    })),
  };
  writeStorage(LAST_WEATHER_KEY, JSON.stringify({
    currentData: safeCurrent,
    forecastData: safeForecast,
    savedAt: Date.now(),
  }));
}

function renderWeatherResults(currentData, forecastData, { fromCache = false } = {}) {
  hideError();
  renderCurrent(currentData);
  const entries = forecastData?.list || [];
  renderForecast(entries, forecastData?.city?.timezone || 0);
  forecastStatus.hidden = entries.length > 0;
  forecastStatus.textContent = entries.length
    ? ""
    : "Forecast data is currently unavailable. Search again to retry.";
  if (!fromCache) storeLastWeather(currentData, forecastData);
}

function restoreLastWeather(message = "") {
  try {
    const cached = JSON.parse(readStorage(LAST_WEATHER_KEY));
    if (!cached?.currentData?.main || !cached?.forecastData?.list) return false;
    renderWeatherResults(cached.currentData, cached.forecastData, { fromCache: true });
    connectionStatus.hidden = false;
    connectionStatus.dataset.offline = "true";
    connectionStatus.textContent = message || `Offline: showing the last saved weather for ${cached.currentData.name}.`;
    return true;
  } catch {
    return false;
  }
}

function canUseCachedWeather(error) {
  return navigator.onLine === false || error?.name === "TypeError" || /timed out|network/i.test(error?.message || "");
}

async function fetchWeatherForQuery(query, cityLabel) {
  showLoading(`Fetching weather for ${cityLabel}…`);
  try {
    const queryString = new URLSearchParams(query).toString();
    const currentUrl = `${CONFIG.BASE_URL}/weather?${queryString}&appid=${CONFIG.API_KEY}&units=metric`;
    const forecastUrl = `${CONFIG.BASE_URL}/forecast?${queryString}&appid=${CONFIG.API_KEY}&units=metric`;
    const [currentResult, forecastResult] = await Promise.allSettled([
      requestCurrentWeather(currentUrl, cityLabel),
      requestForecast(forecastUrl),
    ]);
    if (currentResult.status === "rejected") throw currentResult.reason;

    renderWeatherResults(
      currentResult.value,
      forecastResult.status === "fulfilled" ? forecastResult.value : null
    );
    const currentData = currentResult.value;
    addFavorite(currentData.name);
    updateConnectionStatus();
  } catch (err) {
    if (canUseCachedWeather(err) && restoreLastWeather("Network unavailable. Showing the last successful weather result.")) {
      return;
    }
    showError(err.message || "Something went wrong. Please try again.");
  } finally {
    hideLoading();
  }
}

function fetchWeather(city) {
  return fetchWeatherForQuery({ q: city }, city);
}

/* --- Geolocation --- */
function useGeolocation() {
  if (!navigator.geolocation) {
    showError("Geolocation is not supported by your browser.");
    return;
  }
  showLoading("Locating you…");
  navigator.geolocation.getCurrentPosition(
    async (pos) => {
      const { latitude, longitude } = pos.coords;
      try {
        const query = `lat=${encodeURIComponent(latitude)}&lon=${encodeURIComponent(longitude)}`;
        const [currentResult, forecastResult] = await Promise.allSettled([
          requestCurrentWeather(`${CONFIG.BASE_URL}/weather?${query}&appid=${CONFIG.API_KEY}&units=metric`, "your location"),
          requestForecast(`${CONFIG.BASE_URL}/forecast?${query}&appid=${CONFIG.API_KEY}&units=metric`),
        ]);
        if (currentResult.status === "rejected") throw currentResult.reason;
        const currentData = currentResult.value;
        renderWeatherResults(currentData, forecastResult.status === "fulfilled" ? forecastResult.value : null);
        addFavorite(currentData.name);
        updateConnectionStatus();
      } catch (err) {
        if (canUseCachedWeather(err)) {
          restoreLastWeather("Network unavailable. Showing the last successful weather result.");
        } else {
          showError(err.message);
        }
      } finally {
        hideLoading();
      }
    },
    (err) => {
      hideLoading();
      let msg = "Location access denied.";
      if (err.code === err.POSITION_UNAVAILABLE) msg = "Location information is unavailable.";
      else if (err.code === err.TIMEOUT) msg = "Location request timed out.";
      showError(msg + " You can still search by city name.");
    },
    { enableHighAccuracy: true, timeout: 10000 }
  );
}

/* --- Event listeners --- */
searchForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const city = cityInput.value.trim();
  if (!city) return;
  fetchWeather(city);
  cityInput.value = "";
});

geoBtn.addEventListener("click", useGeolocation);
checkCurrentAlertsBtn.addEventListener("click", () => {
  if (currentWeatherData) {
    checkAlertsForCoordinates(
      `${currentWeatherData.name}, ${currentWeatherData.sys?.country || ""}`.trim(),
      currentWeatherData.coord
    );
  }
});

shareWeatherBtn.addEventListener("click", shareWeather);
copyWeatherLinkBtn.addEventListener("click", copyShareUrl);
dismissAlertsBtn.addEventListener("click", () => {
  alertsCard.hidden = true;
  alertsList.replaceChildren();
  alertsStatus.textContent = "";
});
loadMapBtn.addEventListener("click", () => {
  if (!weatherMap.dataset.mapUrl) return;
  weatherMap.src = weatherMap.dataset.mapUrl;
  weatherMap.hidden = false;
  loadMapBtn.hidden = true;
});

unitToggle.addEventListener("change", () => {
  isMetric = !unitToggle.checked;
  writeStorage("ww_isMetric", JSON.stringify(isMetric));
  if (currentWeatherData) renderCurrent(currentWeatherData);
  if (forecastEntries.length) renderForecast(forecastEntries, forecastTimezoneOffset);
});

themeToggle.addEventListener("click", () => {
  isDark = !isDark;
  writeStorage("ww_isDark", JSON.stringify(isDark));
  applyTheme();
});

clearFavs.addEventListener("click", () => {
  favorites = [];
  saveFavorites();
});

installAppBtn.addEventListener("click", async () => {
  if (!deferredInstallPrompt) return;
  deferredInstallPrompt.prompt();
  await deferredInstallPrompt.userChoice;
  deferredInstallPrompt = null;
  installAppBtn.hidden = true;
});

errorClose.addEventListener("click", hideError);

/* --- Boot --- */
applyTheme();
renderFavorites();
setupInstallPrompt();
registerPwa();
window.addEventListener("online", updateConnectionStatus);
window.addEventListener("offline", updateConnectionStatus);
updateConnectionStatus();

const sharedCity = getSharedCity();
if (navigator.onLine === false) {
  restoreLastWeather();
} else if (sharedCity) {
  fetchWeather(sharedCity);
}
