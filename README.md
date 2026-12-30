![Sports WebSocket Live Dashboard, Orbistats developer examples](assets/banner.svg)

# Sports WebSocket Live Dashboard

[Features](#features) · [Quickstart](#quickstart) · [Architecture](#architecture) · [Protocol](#protocol) · [Resources](#resources)

A small Node.js dashboard that streams live events from the [Orbistats WebSocket API](https://orbistats.com/api/websocket-api.html) to the browser. Educational example, not an official SDK.

## Features
- Server-side relay, so the customer key never reaches the browser
- Resume from the last processed `version`
- Backoff with jitter and a silent-connection watchdog
- Duplicate and stale frame protection
- Demo mode with synthetic data

## Quickstart
```bash
git clone https://github.com/orbistats/sports-websocket-live-dashboard.git
cd sports-websocket-live-dashboard
npm install
npm start        # http://localhost:3000, demo mode
npm test
```
For live data, [request access](https://orbistats.com/request-access.html), copy `.env.example` to `.env` and set both Orbistats values. Node 20.12+ loads `.env`; otherwise export the variables.

## Architecture
```mermaid
flowchart LR
  A[Orbistats WebSocket] -->|x-customer-key| B[lib/upstream.js]
  B --> C[lib/state.js: order and merge]
  C -->|/live WebSocket| D[Browser]
```

## Protocol
| Item | Behaviour |
| --- | --- |
| Endpoint | `/api/customer/ws?dataTypes=Livescore,InPlay&snapshot=true` |
| Frames used | `provider-event` |
| Resume | `since=<last version>` |
| Close 4401 / 4403 | Stop and fix access |

Snapshot frame shape and score fields in stream events should be checked against your own feed. State is held in memory, and `since` restarts at 0 when the server restarts. The local dashboard has no login, so do not expose it publicly.

## Resources
- [Sports Data API](https://orbistats.com/api/sports-data-api.html)
- [Live Sports Scores API](https://orbistats.com/api/live-scores-api.html)
- [Sports Odds API](https://orbistats.com/api/odds-api.html)
- [Orbistats API Documentation](https://docs.orbistats.com/)
- [Pricing](https://orbistats.com/pricing.html)

## License
Code: MIT. Feed data follows [Orbistats data licensing](https://orbistats.com/data-licensing.html).
