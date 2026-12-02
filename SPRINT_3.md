# Sprint 3 — Alerts, Offline Support & Reliability

**Sprint Goal:** Keep users informed about official severe-weather alerts and make recent weather usable when a network connection is unavailable.

**Duration:** 2 weeks (10 working-day simulation)<br>
**Committed:** 21 story points<br>
**Planning note:** Day-by-day progress is reconstructed from task closeout order for the Scrum simulation; it is not a time-tracking record.

## Sprint Backlog

| ID | User Story | Priority | Story Points |
|---|---|---:|---:|
| PBI-12 | As a user, I want official severe-weather alerts for the current or a saved U.S. location so that I can respond to hazardous conditions. | High | 8 |
| PBI-13 | As a user, I want WeatherWise to be installable and retain recent weather offline so that I can review the last successful result without a connection. | High | 8 |
| PBI-14 | As a user, I want unit changes to update every current and forecast value correctly so that I can trust the displayed temperatures. | High | 5 |

## Task Breakdown

| Task | PBI | Estimate | Status |
|---|---|---:|---|
| T3.1 Add National Weather Service active-alert lookup for coordinate-based locations with timeout and friendly failures. | 12 | 5 | Done |
| T3.2 Add current-city and per-favorite alert controls, severity/details, no-alert state, and non-U.S. fallback. | 12 | 3 | Done |
| T3.3 Add PWA manifest, install prompt, app icon, and service-worker registration. | 13 | 3 | Done |
| T3.4 Cache the static app shell while excluding weather APIs and generated API-key configuration. | 13 | 3 | Done |
| T3.5 Save a coordinate-free last-known weather snapshot, restore it offline, and announce connection state. | 13 | 2 | Done |
| T3.6 Keep fetched metric data canonical and rerender current and forecast values on unit changes. | 14 | 5 | Done |

**Task estimate:** 21 points, aligned with the committed story-point estimate.

## Definition of Done

- Active U.S. alerts can be checked for the current city and saved cities; no-alert, unsupported-area, and network states are understandable.
- The app shell is installable from a secure context and is available offline after first load.
- Last-known conditions can be restored offline without persisting precise coordinates or API credentials.
- Current and forecast values convert from canonical metric data and unit preference survives reload.
- Regression tests pass; keyboard and mobile checks are documented.

## Reconstructed Burndown

Remaining story points by simulation day; actual values are reconstructed from the task closeout sequence above.

| Day | Ideal | Actual |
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

## Review and Retrospective

- **Review outcome:** The increment adds official U.S. alert lookup, a no-alert and unsupported-area state, install metadata, static-shell caching, and last-known weather recovery. Review feedback is simulated because no stakeholder session notes were provided.
- **What improved:** Timeout handling and coordinate-free cached data make network and privacy boundaries explicit; canonical data avoids repeated unit-conversion drift.
- **Next improvement:** Keep external providers replaceable and exercise install/offline flows on a real mobile browser before release.
