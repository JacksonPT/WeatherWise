# WeatherWise — Scrum Simulation Report (Sprints 3 & 4)

**Course:** SSW 555 C / C-U — Agile Methods for Software Development<br>
**Project:** WeatherWise — Weather Forecasting Web App<br>
**Report:** Second Report (Sprints 3 + 4)<br>
**Team:** Product Owner, Scrum Master, Development Team (simulation roles)<br>
**Sprint length:** 2 weeks / 10 working days

> **Evidence note:** This report documents the software increment and Scrum artifacts created for the simulation. No stakeholder meeting minutes, dated task history, or actual burndown telemetry were supplied. Sprint 3–4 reviews and retrospectives are therefore identified as simulated, and burndown actuals are reconstructed from task closeout order rather than presented as time-tracking evidence.

## 1. Scrum Process and Improvements

The team continued the two-week sprint cadence: planning selected prioritized backlog items and decomposed them into tasks; representative daily check-ins tracked progress and blockers; review demonstrated the increment; and retrospective actions informed the next sprint. The Sprint 3 goal prioritized trustworthy alerts and resilience. Sprint 4 focused on location context, shareability, and release confidence.

Improvements over the first two sprints:

- Kept weather data in canonical metric units and rerendered current conditions and daily forecast values from source data when units change.
- Added request timeouts and graceful partial failure, so a forecast failure does not discard a successful current-weather result.
- Added offline recovery while limiting persisted weather data to a coordinate-free snapshot.
- Added automated, dependency-free regression tests around the new flows and avoided interpolating external data into HTML.
- Made the location map user-initiated to avoid loading a third-party embed before the user asks for it.

### Backlog hygiene note

The first report labels the severe-alert story PBI-12, while `SPRINT_2.md` also uses PBI-12 for Sprint 2 bug-fix work. This report reserves PBI-12 for the product-backlog alert story and treats the Sprint 2 bug-fix/regression work as maintenance. The earlier total of 62 points is also corrected: its listed PBI estimates totaled 61. Refinement re-estimated alerts and added explicit reliability, map, sharing, and release-quality stories; the revised four-sprint backlog totals 90 points.

## 2. Updated Product Backlog

All listed items are complete at the end of Sprint 4. PBI-12 was re-estimated from 5 to 8 points during refinement.

| ID | User story (As a… I want… so that…) | Priority | Points | Sprint |
|---|---|---:|---:|---:|
| PBI-01 | As a developer, I want a clean repo and project structure so that the team can build consistently. | High | 3 | 1 |
| PBI-02 | As a user, I want to search a city and see its current weather so that I can plan my day. | High | 8 | 1 |
| PBI-03 | As a user, I want Celsius/Fahrenheit display so that I can use my preferred units. | High | 3 | 1 |
| PBI-04 | As a user, I want clear error messages so that I know when a search or service fails. | Medium | 3 | 1 |
| PBI-05 | As a user, I want a loading indicator so that I know a request is in progress. | Medium | 2 | 1 |
| PBI-06 | As a user, I want a responsive interface so that I can use the app on mobile and desktop. | High | 5 | 1 |
| PBI-07 | As a user, I want a five-day forecast so that I can plan the week ahead. | High | 8 | 2 |
| PBI-08 | As a user, I want weather for my current location so that I do not have to type a city. | High | 5 | 2 |
| PBI-09 | As a user, I want to save favorite cities so that I can check them quickly later. | Medium | 5 | 2 |
| PBI-10 | As a user, I want a dark/light theme so that the app is comfortable at night. | Medium | 3 | 2 |
| PBI-11 | As a user, I want an accessible interface so that keyboard and assistive-technology users can use it. | Medium | 3 | 2 |
| PBI-12 | As a user, I want official severe-weather alerts for the current or a saved U.S. location so that I can respond to hazards. | High | 8 | 3 |
| PBI-13 | As a user, I want an installable app and recent weather offline so that I can review the last successful result without a connection. | High | 8 | 3 |
| PBI-14 | As a user, I want current and forecast values to update correctly when I change units so that I can trust the display. | High | 5 | 3 |
| PBI-15 | As a user, I want a map for the selected city so that I can understand where its forecast applies. | Medium | 8 | 4 |
| PBI-16 | As a user, I want to share a city and unit-aware weather link so that someone else can open the same view. | Medium | 8 | 4 |
| PBI-17 | As a user, I want tested keyboard, mobile, and regression flows so that the full app is demo-ready. | High | 5 | 4 |

**Revised backlog total:** 90 story points. **Completed:** 90/90 points across four sprints.

## 3. Sprint Backlogs

### 3.1 Sprint 3 — Alerts, Offline Support & Reliability

**Sprint Goal:** Keep users informed about official severe-weather alerts and make recent weather usable when the network is unavailable.<br>
**Committed/delivered:** 21 story points — PBI-12, PBI-13, PBI-14.

| Task | PBI | Estimate | Status |
|---|---:|---:|---|
| T3.1 Add National Weather Service active-alert lookup with timeout and friendly failures. | 12 | 5 | Done |
| T3.2 Add alert controls for current and saved cities; show details, no-alert, and unsupported-area states. | 12 | 3 | Done |
| T3.3 Add install metadata, install prompt, app icon, and service-worker registration. | 13 | 3 | Done |
| T3.4 Cache the static app shell without caching generated API-key configuration or external weather APIs. | 13 | 3 | Done |
| T3.5 Save and restore a coordinate-free last-known weather snapshot; announce connection state. | 13 | 2 | Done |
| T3.6 Rerender current and forecast values from canonical metric data when units change. | 14 | 5 | Done |

**Review:** The increment provides U.S. active-alert checks, understandable empty/fallback states, install support, cached shell assets, and last-known weather recovery. Review feedback is simulated; no stakeholder notes were supplied.<br>
**Retrospective:** Coordinate-free storage and an explicit API/cache boundary improved privacy and reliability. Next action: verify install and offline behavior on real mobile browsers and preserve replaceable weather providers.

### 3.2 Sprint 4 — Location Map, Sharing & Release Confidence

**Sprint Goal:** Make a weather result easier to orient and share, then verify the four-sprint increment.<br>
**Committed/delivered:** 21 story points — PBI-15, PBI-16, PBI-17.

| Task | PBI | Estimate | Status |
|---|---:|---:|---|
| T4.1 Add a map using validated coordinates from the current weather response. | 15 | 5 | Done |
| T4.2 Add a titled, responsive map with an OpenStreetMap link and user-initiated embed loading. | 15 | 3 | Done |
| T4.3 Share the selected city and units using Web Share or a clipboard fallback. | 16 | 5 | Done |
| T4.4 Restore city and unit from shared URLs without coordinates or API credentials. | 16 | 3 | Done |
| T4.5 Expand dependency-free regression tests for alerts, offline, map, and sharing. | 17 | 3 | Done |
| T4.6 Run integration checks and prepare demo and browser-acceptance handoff notes. | 17 | 2 | Done |

**Review:** The increment adds the location map and share/deep-link flow. Review feedback is simulated.<br>
**Retrospective:** User-initiated map loading and city-only share links avoid unnecessary third-party requests and coordinate disclosure. Next action: complete hands-on browser/device acceptance with stakeholders before production release.

## 4. Burndown Charts

Actual lines below are reconstructed from the task closeout sequence recorded in `SPRINT_3.md` and `SPRINT_4.md`; they are simulation artifacts, not contemporaneous tracking data.

### Sprint 3 (21 points)

| Day | Ideal remaining | Reconstructed actual |
|---:|---:|---:|
| 0 | 21.0 | 21 |
| 1 | 18.9 | 21 |
| 2 | 16.8 | 16 |
| 3 | 14.7 | 16 |
| 4 | 12.6 | 13 |
| 5 | 10.5 | 10 |
| 6 | 8.4 | 10 |
| 7 | 6.3 | 7 |
| 8 | 4.2 | 5 |
| 9 | 2.1 | 0 |
| 10 | 0.0 | 0 |

```mermaid
xychart-beta
  title "Sprint 3 burndown — remaining story points"
  x-axis "Working day" [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
  y-axis "Points remaining" 0 --> 21
  line [21, 18.9, 16.8, 14.7, 12.6, 10.5, 8.4, 6.3, 4.2, 2.1, 0]
  line [21, 21, 16, 16, 13, 10, 10, 7, 5, 0, 0]
```

### Sprint 4 (21 points)

| Day | Ideal remaining | Reconstructed actual |
|---:|---:|---:|
| 0 | 21.0 | 21 |
| 1 | 18.9 | 21 |
| 2 | 16.8 | 16 |
| 3 | 14.7 | 16 |
| 4 | 12.6 | 13 |
| 5 | 10.5 | 8 |
| 6 | 8.4 | 8 |
| 7 | 6.3 | 5 |
| 8 | 4.2 | 2 |
| 9 | 2.1 | 2 |
| 10 | 0.0 | 0 |

```mermaid
xychart-beta
  title "Sprint 4 burndown — remaining story points"
  x-axis "Working day" [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
  y-axis "Points remaining" 0 --> 21
  line [21, 18.9, 16.8, 14.7, 12.6, 10.5, 8.4, 6.3, 4.2, 2.1, 0]
  line [21, 21, 16, 16, 13, 8, 8, 5, 2, 2, 0]
```

## 5. Kanban Board — End of Sprint 4

The simulated board snapshot has all committed work complete. WIP limit: 3.

| To Do | In Progress | Review | Done |
|---|---|---|---|
| — | — | — | T3.1 alerts lookup; T3.2 alert UI; T3.3 PWA setup; T3.4 shell cache; T3.5 offline snapshot; T3.6 unit rendering;<br>T4.1 map; T4.2 map accessibility/loading; T4.3 share fallback; T4.4 deep links; T4.5 regression tests; T4.6 integration/demo handoff |

## 6. Final Product, Demo & Technical Evidence

- **Local demo:** [http://127.0.0.1:8000/](http://127.0.0.1:8000/) (available while the local server is running; no public hosted URL or screenshot was supplied).
- **Automated checks:** `node --test` — 8 dependency-free tests cover forecast aggregation and unit rerendering, partial API failure, alerts, coordinate-free offline recovery, sharing/deep links, install prompt behavior, PWA shell privacy, and accessibility/storage resilience.
- **Technical documentation:** `README.md`, `ROADMAP.md`, `SPRINT_3.md`, and `SPRINT_4.md`.
- **Implementation:** `index.html`, `style.css`, `app.js`, `manifest.webmanifest`, `service-worker.js`, and `weatherwise-icon.svg`.
- **Manual browser acceptance still recommended:** Search with a valid OpenWeatherMap key; verify a U.S. alert lookup and an unsupported/non-U.S. location; load the map explicitly; test share and clipboard fallbacks; install on a secure context; then go offline after first load and restore the saved snapshot. Automated tests use mocked APIs and do not replace these browser/device checks.

### Assignment traceability

| Requirement | Location |
|---|---|
| Updated product backlog and sprint backlogs | Sections 2–3 |
| Sprint 3–4 burndown charts | Section 4 and individual sprint files |
| Kanban board | Section 5 |
| Sprint reviews and retrospectives | Section 3 |
| Demo, code, tests, and technical documentation | Section 6 |
