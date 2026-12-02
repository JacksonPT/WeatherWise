const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const { URL, URLSearchParams } = require("node:url");
const vm = require("node:vm");

const root = path.join(__dirname, "..");
const appSource = fs.readFileSync(path.join(root, "app.js"), "utf8");

class MockElement {
  constructor(id = "") {
    this.id = id;
    this.hidden = false;
    this.disabled = false;
    this.checked = false;
    this.value = "";
    this._textContent = "";
    this.className = "";
    this.style = {};
    this.dataset = {};
    this.attributes = {};
    this.children = [];
    this.listeners = {};
  }

  get textContent() {
    return this._textContent;
  }

  set textContent(value) {
    this._textContent = value == null ? "" : String(value);
  }

  addEventListener(type, callback) {
    this.listeners[type] = callback;
  }

  dispatch(type, event = {}) {
    if (this.disabled) return;
    const handler = this.listeners[type];
    if (handler) return handler({ preventDefault() {}, ...event });
  }

  setAttribute(name, value) {
    this.attributes[name] = String(value);
  }

  getAttribute(name) {
    return this.attributes[name] ?? null;
  }

  appendChild(child) {
    this.children.push(child);
    return child;
  }

  replaceChildren(...children) {
    this.children = children;
  }

  querySelector(selector) {
    return selector === ".theme-icon" ? this.themeIcon : null;
  }

  focus() {
    this.focused = true;
  }

  select() {
    this.selected = true;
  }
}

const ids = [
  "searchForm", "cityInput", "searchBtn", "geoBtn", "loader", "loaderText",
  "error", "errorMsg", "errorClose", "currentCard", "forecastCard", "favoritesCard",
  "alertsCard", "alertsStatus", "alertsList", "dismissAlertsBtn", "checkCurrentAlerts",
  "mapCard", "weatherMap", "openMapLink", "connectionStatus", "installAppBtn",
  "loadMapBtn",
  "shareWeatherBtn", "copyWeatherLinkBtn", "shareWeatherUrl", "shareStatus",
  "cityName", "cityDate", "tempValue", "unitLabel", "weatherIcon", "weatherDesc",
  "feelsLike", "humidity", "wind", "unitToggle", "themeToggle", "forecastList",
  "forecastStatus", "favList", "clearFavs",
];

function createStorage(seed = {}, blocked = false) {
  const values = new Map(Object.entries(seed));
  return {
    values,
    getItem(key) {
      if (blocked) throw new Error("Storage unavailable");
      return values.has(key) ? values.get(key) : null;
    },
    setItem(key, value) {
      if (blocked) throw new Error("Storage unavailable");
      values.set(key, String(value));
    },
  };
}

function currentWeather() {
  return {
    name: "New York",
    sys: { country: "US" },
    coord: { lat: 40.7128, lon: -74.006 },
    dt: Date.UTC(2026, 10, 30, 12) / 1000,
    main: { temp: 10, feels_like: 8, humidity: 55 },
    weather: [{ description: "light rain", icon: "10d" }],
    wind: { speed: 5 },
  };
}

function entry(utcHour, high, low, description, icon) {
  return {
    dt: Date.UTC(2026, 10, 30, utcHour) / 1000,
    main: { temp_max: high, temp_min: low },
    weather: [{ description, icon }],
  };
}

function forecastWeather() {
  return {
    city: { name: "New York", country: "US", timezone: -18000, coord: { lat: 40.7, lon: -74 } },
    list: [
      entry(3, 10, 1, "light rain", "10d"),
      entry(17, 18, -2, "few clouds", "02d"),
      entry(20, 13, 0, "overcast clouds", "04d"),
      {
        dt: Date.UTC(2026, 11, 1, 10) / 1000,
        main: { temp_max: 7, temp_min: 2 },
        weather: [{ description: "mist", icon: "50d" }],
      },
    ],
  };
}

function createApp({
  fetchImpl,
  storage,
  online = true,
  search = "",
  geolocation,
  share,
  clipboard,
} = {}) {
  const elements = Object.fromEntries(ids.map((id) => [id, new MockElement(id)]));
  for (const id of [
    "loader", "error", "currentCard", "forecastCard", "favoritesCard", "alertsCard",
    "mapCard", "installAppBtn", "shareWeatherUrl", "copyWeatherLinkBtn",
    "connectionStatus", "forecastStatus",
  ]) elements[id].hidden = true;

  const themeIcon = new MockElement("theme-icon");
  elements.themeToggle.themeIcon = themeIcon;
  const attributes = {};
  const listeners = {};
  const document = {
    getElementById(id) { return elements[id]; },
    createElement() { return new MockElement(); },
    documentElement: {
      setAttribute(name, value) { attributes[name] = value; },
    },
  };
  const requests = [];
  const registrations = [];
  const localStorage = storage || createStorage();
  const navigator = {
    onLine: online,
    geolocation,
    share,
    clipboard,
    serviceWorker: {
      register(file) {
        registrations.push(file);
        return Promise.resolve({});
      },
    },
  };
  const window = {
    location: {
      href: `http://localhost:8000/${search}`,
      protocol: "http:",
      search,
    },
    addEventListener(type, callback) { listeners[type] = callback; },
  };
  const defaultFetch = async (url, options = {}) => {
    requests.push({ url, options });
    if (url.includes("api.weather.gov")) {
      return {
        ok: true,
        status: 200,
        json: async () => ({
          features: [{
            properties: {
              event: "Flood Warning",
              severity: "Severe",
              urgency: "Immediate",
              description: "Move to higher ground.",
            },
          }],
        }),
      };
    }
    if (url.includes("/forecast")) {
      return { ok: true, status: 200, json: async () => forecastWeather() };
    }
    const current = currentWeather();
    if (url.includes("q=Seattle")) current.name = "Seattle";
    return { ok: true, status: 200, json: async () => current };
  };
  const context = {
    AbortController,
    CONFIG: { BASE_URL: "https://weather.example/data/2.5", API_KEY: "mock-key" },
    URL,
    URLSearchParams,
    clearTimeout,
    document,
    fetch: fetchImpl
      ? async (url, options = {}) => {
        requests.push({ url, options });
        return fetchImpl(url, options);
      }
      : defaultFetch,
    localStorage,
    navigator,
    setTimeout,
    window,
  };
  vm.createContext(context);
  vm.runInContext(appSource, context, { filename: "app.js" });
  return { elements, context, requests, storage: localStorage, attributes, listeners, registrations };
}

async function settle() {
  await new Promise((resolve) => setTimeout(resolve, 0));
}

test("forecast aggregation, map, and unit changes use the original metric data", async () => {
  const app = createApp();
  app.elements.cityInput.value = "New York";
  app.elements.searchForm.dispatch("submit");
  assert.equal(app.elements.loader.hidden, false);
  await settle();

  assert.equal(app.elements.cityName.textContent, "New York, US");
  assert.equal(app.elements.tempValue.textContent, "10");
  assert.equal(app.elements.forecastList.children.length, 3);
  assert.match(app.elements.forecastList.children[1].children.at(-1).textContent, /High 18 °C \/ Low -2 °C/);
  assert.match(app.elements.forecastList.children[1].children[1].alt, /few clouds/);
  assert.equal(app.elements.mapCard.hidden, false);
  assert.equal(app.elements.weatherMap.hidden, true);
  assert.equal(app.elements.loadMapBtn.hidden, false);
  await app.elements.loadMapBtn.dispatch("click");
  assert.match(app.elements.weatherMap.src, /openstreetmap\.org\/export\/embed/);
  assert.equal(app.elements.weatherMap.hidden, false);
  assert.equal(app.elements.loadMapBtn.hidden, true);
  assert.match(app.elements.openMapLink.href, /mlat=40\.7128/);

  app.elements.unitToggle.checked = true;
  app.elements.unitToggle.dispatch("change");
  assert.equal(app.elements.tempValue.textContent, "50");
  assert.equal(app.elements.feelsLike.textContent, "46 °F");
  assert.equal(app.elements.wind.textContent, "11 mph");
  assert.match(app.elements.forecastList.children[1].children.at(-1).textContent, /High 64 °F \/ Low 28 °F/);
  assert.equal(app.requests.length, 2, JSON.stringify(app.requests.map(({ url }) => url)));
});

test("forecast errors do not discard successful current conditions", async () => {
  const app = createApp({
    fetchImpl: async (url) => {
      if (url.includes("/forecast")) throw new TypeError("Network unavailable");
      return { ok: true, status: 200, json: async () => currentWeather() };
    },
  });
  app.elements.cityInput.value = "New York";
  app.elements.searchForm.dispatch("submit");
  await settle();
  assert.equal(app.elements.currentCard.hidden, false);
  assert.equal(app.elements.cityName.textContent, "New York, US");
  assert.equal(app.elements.forecastCard.hidden, true);
  assert.match(app.elements.forecastStatus.textContent, /unavailable/i);
});

test("official alerts render safely for the current and saved locations", async () => {
  const app = createApp();
  app.elements.cityInput.value = "New York";
  app.elements.searchForm.dispatch("submit");
  await settle();

  await app.elements.checkCurrentAlerts.dispatch("click");
  await settle();
  assert.equal(app.elements.alertsCard.hidden, false);
  assert.match(app.elements.alertsStatus.textContent, /1 active alert/i);
  assert.equal(app.elements.alertsList.children[0].children[0].textContent, "Flood Warning");
  assert.equal(app.elements.alertsList.children[0].children[2].textContent, "Move to higher ground.");
  const alertRequest = app.requests.find((request) => request.url.includes("api.weather.gov"));
  assert.match(alertRequest.url, /point=40\.7128%2C-74\.006/);
  assert.equal(alertRequest.options.headers.Accept, "application/geo+json");

  const favoriteAlertsButton = app.elements.favList.children[0].children[1];
  await favoriteAlertsButton.dispatch("click");
  await settle();
  assert.match(app.elements.alertsStatus.textContent, /1 active alert/i);
});

test("offline startup restores coordinate-free last-known weather", async () => {
  const onlineApp = createApp();
  onlineApp.elements.cityInput.value = "New York";
  onlineApp.elements.searchForm.dispatch("submit");
  await settle();

  const cachedValue = onlineApp.storage.values.get("ww_last_weather_v1");
  assert.ok(cachedValue, `error=${onlineApp.elements.errorMsg.textContent}; requests=${JSON.stringify(onlineApp.requests.map(({ url }) => url))}`);
  assert.doesNotMatch(cachedValue, /40\.7128|-74\.006/);
  const offline = createApp({
    online: false,
    storage: createStorage({ ww_last_weather_v1: cachedValue }),
  });
  assert.equal(offline.requests.length, 0);
  assert.equal(offline.elements.currentCard.hidden, false);
  assert.equal(offline.elements.mapCard.hidden, true);
  assert.match(offline.elements.connectionStatus.textContent, /Offline.*New York/);
  assert.deepEqual(offline.registrations, ["./service-worker.js"]);
});

test("share uses Web Share or reveals a copyable city-and-unit URL", async () => {
  let sharedPayload;
  const native = createApp({
    share: async (payload) => { sharedPayload = payload; },
    search: "?units=imperial",
  });
  native.elements.cityInput.value = "New York";
  native.elements.searchForm.dispatch("submit");
  await settle();
  await native.elements.shareWeatherBtn.dispatch("click");
  assert.equal(sharedPayload.title, "Weather in New York");
  assert.match(sharedPayload.url, /city=New\+York%2C\+US/);
  assert.match(sharedPayload.url, /units=imperial/);
  assert.doesNotMatch(sharedPayload.url, /40\.7128|-74\.006|mock-key/);

  const fallback = createApp({ clipboard: undefined });
  fallback.elements.cityInput.value = "New York";
  fallback.elements.searchForm.dispatch("submit");
  await settle();
  await fallback.elements.shareWeatherBtn.dispatch("click");
  assert.equal(fallback.elements.shareWeatherUrl.hidden, false);
  assert.equal(fallback.elements.shareWeatherUrl.focused, true);
  assert.equal(fallback.elements.shareWeatherUrl.selected, true);
  assert.match(fallback.elements.shareWeatherUrl.value, /units=metric/);
  fallback.elements.cityInput.value = "Seattle";
  fallback.elements.searchForm.dispatch("submit");
  await settle();
  assert.match(fallback.elements.shareWeatherUrl.value, /city=Seattle/);
  await fallback.elements.copyWeatherLinkBtn.dispatch("click");
  assert.match(fallback.elements.shareWeatherUrl.value, /city=Seattle/);
});

test("share URL restores city and units and installs through the browser prompt", async () => {
  const app = createApp({ search: "?city=New%20York%2C%20US&units=imperial" });
  await settle();
  assert.equal(app.elements.unitToggle.checked, true);
  assert.equal(app.elements.tempValue.textContent, "50");
  assert.ok(app.requests.some((request) => request.url.includes("q=New+York%2C+US")));

  let promptCalled = false;
  const installEvent = {
    preventDefault() {},
    prompt() { promptCalled = true; },
    userChoice: Promise.resolve({ outcome: "accepted" }),
  };
  app.listeners.beforeinstallprompt(installEvent);
  assert.equal(app.elements.installAppBtn.hidden, false);
  await app.elements.installAppBtn.dispatch("click");
  assert.equal(promptCalled, true);
  assert.equal(app.elements.installAppBtn.hidden, true);
});

test("manifest and worker provide a private static shell cache", () => {
  const manifest = JSON.parse(fs.readFileSync(path.join(root, "manifest.webmanifest"), "utf8"));
  const worker = fs.readFileSync(path.join(root, "service-worker.js"), "utf8");
  assert.equal(manifest.display, "standalone");
  assert.equal(manifest.icons[0].src, "weatherwise-icon.svg");
  assert.match(worker, /index\.html/);
  assert.match(worker, /config\.js/);
  assert.match(worker, /self\.location\.origin/);
  assert.doesNotMatch(worker, /api\.openweathermap\.org|api\.weather\.gov/);
});

test("malformed storage falls back safely and accessibility markup is present", () => {
  const app = createApp({
    storage: createStorage({ ww_favorites: "bad-json", ww_isDark: "not-json" }),
  });
  assert.doesNotThrow(() => app.elements.themeToggle.dispatch("click"));
  assert.equal(app.attributes["data-theme"], "dark");
  assert.equal(app.elements.themeToggle.getAttribute("aria-pressed"), "true");

  const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
  const css = fs.readFileSync(path.join(root, "style.css"), "utf8");
  assert.match(html, /rel="manifest" href="manifest\.webmanifest"/);
  assert.match(html, /id="connectionStatus" role="status"/);
  assert.match(html, /id="weatherMap" title="Map of the selected weather location"/);
  assert.match(html, /id="shareStatus" class="sr-only" role="status"/);
  assert.match(css, /@media \(max-width: 480px\)/);
  assert.match(css, /\.sr-only\s*\{/);
  assert.match(css, /\*:focus-visible\s*\{/);
  assert.doesNotMatch(appSource, /innerHTML/);
});
