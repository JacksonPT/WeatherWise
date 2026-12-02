# WeatherWise — Weather Forecasting App

A responsive single-page weather forecasting application built for the **CS 555 / SSW 555 Agile Methods Scrum Simulation Project**.

## Features (Sprints 1–4)
- Search weather by city name
- Current conditions: temperature, feels-like, humidity, wind, condition icon
- °C / °F unit toggle (persisted)
- 5-day forecast (high/low + icons)
- "Use my location" via browser geolocation
- Save up to 5 favorite cities (persisted in localStorage)
- Light / dark theme toggle (persisted)
- Official National Weather Service active alerts for U.S. locations
- Installable PWA and cached app shell with coordinate-free last-known weather
- User-initiated OpenStreetMap embed for the selected location
- Shareable city/unit links with native share and copy fallbacks
- Timeout handling and reliable unit rerendering for current and forecast values
- Loading spinner & friendly error states
- Mobile-first responsive design

## Tech Stack
- HTML5 (semantic, ARIA accessible)
- CSS3 (CSS variables, light/dark themes, responsive grid)
- Vanilla JavaScript (ES6+, no build step)
- OpenWeatherMap API (Current Weather + 5-Day / 3-Hour Forecast)

## Getting Started

1. Clone or download this folder.
2. Sign up for an OpenWeatherMap API key: https://home.openweathermap.org/api_keys
3. Configure the API key in `config.js` (do not commit real credentials).
4. Serve this folder from localhost or HTTPS, for example: `python3 -m http.server 8000 --bind 127.0.0.1`.
5. Open `http://127.0.0.1:8000/` in your browser.

No build step is required. The service worker and install flow require localhost or HTTPS; opening the HTML file directly does not enable PWA/offline-shell behavior. Live weather and alerts require network access and the relevant providers.

## Project Structure
```
WeatherWise/
├── index.html      # App shell (semantic, ARIA)
├── style.css       # Design system, light/dark themes, responsive
├── app.js          # App logic (API, geolocation, favorites, units, theme)
├── config.js       # API key & config (gitignored in real repos)
├── README.md       # This file
├── ROADMAP.md      # Product roadmap
├── SPRINT_1.md     # Sprint 1 backlog & tasks
├── SPRINT_2.md     # Sprint 2 backlog & tasks
├── SPRINT_3.md     # Sprint 3 backlog & tasks
├── SPRINT_4.md     # Sprint 4 backlog & tasks
├── REPORT.md       # First Scrum report (Sprints 1–2)
└── REPORT_2.md     # Second Scrum report (Sprints 3–4)
```

## Scrum Artifacts
See `REPORT.md` for Sprints 1–2 and `REPORT_2.md` for Sprints 3–4, including the updated Product Backlog, sprint backlogs, burndown charts, Kanban board, sprint reviews, retrospectives, and demo instructions. Run automated regression tests with `node --test`.

## License
Student project — educational use only.
