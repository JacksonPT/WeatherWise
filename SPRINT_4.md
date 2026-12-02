# Sprint 4 — Location Map, Sharing & Release Confidence

**Sprint Goal:** Make a weather result easier to orient and share, then verify the complete four-sprint increment across resilient and accessible flows.

**Duration:** 2 weeks (10 working-day simulation)<br>
**Committed:** 21 story points<br>
**Planning note:** Day-by-day progress is reconstructed from task closeout order for the Scrum simulation; it is not a time-tracking record.

## Sprint Backlog

| ID | User Story | Priority | Story Points |
|---|---|---:|---:|
| PBI-15 | As a user, I want a map for the selected city so that I can understand where its forecast applies. | Medium | 8 |
| PBI-16 | As a user, I want to share a city and unit-aware weather link so that someone else can open the same view. | Medium | 8 |
| PBI-17 | As a user, I want reliable keyboard, mobile, and regression coverage for new features so that the full app remains demo-ready. | High | 5 |

## Task Breakdown

| Task | PBI | Estimate | Status |
|---|---|---:|---|
| T4.1 Add a location map using validated coordinates from the current weather response. | 15 | 5 | Done |
| T4.2 Make the map responsive, titled for assistive technology, lazy-loaded, and linkable to OpenStreetMap. | 15 | 3 | Done |
| T4.3 Share the selected city and units with the Web Share API and clipboard fallback. | 16 | 5 | Done |
| T4.4 Restore city and unit state from share URLs without sharing coordinates or API credentials. | 16 | 3 | Done |
| T4.5 Expand dependency-free regression tests for alerts, offline recovery, map, and share/deep-link flows. | 17 | 3 | Done |
| T4.6 Run integration checks, document browser acceptance, and prepare the final product demo link. | 17 | 2 | Done |

**Task estimate:** 21 points, aligned with the committed story-point estimate.

## Definition of Done

- Valid current-city coordinates display a titled map and an external OpenStreetMap link; invalid coordinates do not produce a broken embed.
- Share uses native sharing when available and a copyable URL fallback otherwise.
- A shared URL restores the city and temperature unit but contains no coordinates or API key.
- All automated tests pass and the full manual browser checklist is available for handoff.
- The static app serves locally; visual browser checks are clearly distinguished from mocked test results.

## Reconstructed Burndown

Remaining story points by simulation day; actual values are reconstructed from the task closeout sequence above.

| Day | Ideal | Actual |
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

## Review and Retrospective

- **Review outcome:** The increment adds a coordinate-aware map and share/deep-link flow. Review feedback is simulated because no stakeholder session notes were provided.
- **What improved:** The map uses coordinates only in memory; share links use a city name and unit preference. The existing mocked test suite now covers more of the user-visible workflows.
- **Next improvement:** Use real-device acceptance and a stakeholder review before calling browser layout and installability fully verified.
