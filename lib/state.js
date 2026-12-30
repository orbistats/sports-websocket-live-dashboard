// Merges provider-event frames into a Map. Returns the updated record, or null if ignored.
export function applyFrame(store, frame) {
  if (frame?.type !== 'provider-event' || !frame.data?.orbistatsId) return null;
  const id = frame.data.orbistatsId, old = store.get(id);
  if (old && frame.version <= old.version) return null;          // duplicate or stale
  const next = { ...old, ...frame.data, version: frame.version };
  if (!frame.data.score && old?.score) next.score = old.score;  // keep the last known score
  store.set(id, next);
  return next;
}
