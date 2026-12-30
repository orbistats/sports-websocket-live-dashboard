import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { WebSocketServer } from 'ws';
import { applyFrame } from './lib/state.js';
import { connect } from './lib/upstream.js';

try { process.loadEnvFile(); } catch {}
const { ORBISTATS_BASE_URL: base, ORBISTATS_KEY: key, PORT = 3000 } = process.env;
const store = new Map();
let status = 'Connecting';

const server = http.createServer(async (req, res) => {
  if (req.url !== '/') return res.writeHead(404).end();
  res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
  res.end(await readFile(new URL('./public/index.html', import.meta.url)));
});
const wss = new WebSocketServer({ server, path: '/live' });
const broadcast = msg => wss.clients.forEach(c => c.readyState === 1 && c.send(JSON.stringify(msg)));
wss.on('connection', c => c.send(JSON.stringify({ status, events: [...store.values()] })));

const onStatus = s => broadcast({ status: (status = s) });
const onFrame = f => { const e = applyFrame(store, f); if (e) broadcast({ events: [e] }); };

if (base && key) connect({ base, key, onFrame, onStatus });
else {                                                            // synthetic demo events
  status = 'Demo mode: these matches are made up.';
  let version = 0, goals = 0;
  const tick = () => onFrame({ type: 'provider-event', version: ++version, data: {
    orbistatsId: 'DEMO-1', sport: 'football', live: true,
    homeParticipantName: 'Northbridge FC', awayParticipantName: 'Harbour United',
    score: { totalHomeScore: goals++ % 4, totalAwayScore: 1 } } });
  tick(); setInterval(tick, 4000);
}
server.listen(PORT, () => console.log(`http://localhost:${PORT}`));
