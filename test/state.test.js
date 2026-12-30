import { test } from 'node:test';
import assert from 'node:assert/strict';
import { applyFrame } from '../lib/state.js';
const f = (version, extra) => ({ type: 'provider-event', version, data: { orbistatsId: 'A', ...extra } });
test('ignores stale frames and keeps the last score', () => {
  const s = new Map();
  applyFrame(s, f(2, { score: { totalHomeScore: 1 } }));
  assert.equal(applyFrame(s, f(1)), null);
  assert.equal(applyFrame(s, f(3, { live: true })).score.totalHomeScore, 1);
  assert.equal(applyFrame(s, { type: 'keep-alive' }), null);
});
