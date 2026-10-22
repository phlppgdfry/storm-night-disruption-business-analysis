// Functional execution reference. No external booking platform or messaging provider is called.
// A batch is atomic across connected source/target sailings. Approval permits execution; only booking commit confirms a unit.
export function executePlan({ lines, confirmed = new Map(), now = 0, failedSailings = new Set(), contacted = new Set() }) {
  const bookings = new Map([...confirmed].map(([id, b]) => [id, { ...b }]));
  const states = new Map();
  const messages = [];
  const batches = new Map();
  for (const line of lines) {
    if (!line.sailing) { states.set(line.unitId, line.status); continue; }
    const old = bookings.get(line.unitId);
    if (old?.sailing === line.sailing && !line.reasons.some(r => r.startsWith('R-16'))) {
      states.set(line.unitId, 'CONFIRMED'); continue;
    }
    if (!batches.has(line.sailing)) batches.set(line.sailing, []);
    batches.get(line.sailing).push(line);
  }
  // A move frees capacity on its source only if its target commits too. Join all
  // connected source/target batches (including new arrivals) before any commit.
  const parent = new Map();
  const root = x => { if (!parent.has(x)) parent.set(x,x); if (parent.get(x)!==x) parent.set(x,root(parent.get(x))); return parent.get(x); };
  for (const [target,batch] of batches) for (const line of batch) {
    const source = bookings.get(line.unitId)?.sailing;
    if (source) parent.set(root(source),root(target)); else root(target);
  }
  const groups = new Map();
  for (const [target,batch] of batches) {
    const key=root(target);
    if (!groups.has(key)) groups.set(key,[]);
    groups.get(key).push(...batch);
  }
  for (const batch of groups.values()) {
    const needsContact = batch.some(l => bookings.has(l.unitId) && !contacted.has(l.unitId));
    const blocked = batch.some(l => failedSailings.has(l.sailing) || failedSailings.has(bookings.get(l.unitId)?.sailing)) || needsContact;
    for (const line of batch) {
      if (blocked) { states.set(line.unitId, needsContact ? 'CONTACT_REQUIRED' : 'COMMIT_FAILED'); continue; }
      const old = bookings.get(line.unitId);
      const revision = (old?.revision ?? 0) + 1;
      const sailing = line.sailing;
      bookings.set(line.unitId, { sailing, revision, confirmedAt: now }); states.set(line.unitId, 'CONFIRMED');
      messages.push({ unitId: line.unitId, sailing, revision, kind: old ? 'CORRECTION' : 'CONFIRMATION', status: 'QUEUED' });
    }
  }
  return { bookings, states, messages };
}
