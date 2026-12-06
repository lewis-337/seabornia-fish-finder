/* Existing storage keys remain canonical; update all return-plan copies atomically. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.SeaborniaTripState = factory();
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";
  const BASE = "seabornia-trip-v1", ACTIVE = "seabornia-active-trip-v1", WORK = "seabornia-workspaces-v1", HOME = "J14-0170";
  const fields = { tripArea: "area", tripDate: "date", tripHour: "hour", cruiseSpeed: "speed", departureDate: "departureDate", departureTime: "departureTime", returnDate: "returnDate", returnTime: "returnTime" };
  const key = (id) => id === HOME ? BASE : BASE + ":" + id;
  function read(storage, name) { const value = storage.getItem(name); return value === null ? null : JSON.parse(value); }
  function defaults(now = Date.now()) {
    const value = new Date(now + 32400000).toISOString();
    return { speed: null, date: value.slice(0, 10), hour: value.slice(11, 16), area: "marina", departureDate: "", departureTime: "", returnDate: "", returnTime: "", savedPlan: false };
  }
  function updateWorkspace(work, id, prefs) {
    if (!work?.workspaces?.[id]) return work;
    const w = work.workspaces[id];
    const nextFields = { ...w.fields };
    for (const [field, prop] of Object.entries(fields)) nextFields[field] = prefs[prop] ?? "";
    return { ...work, workspaces: { ...work.workspaces, [id]: { ...w, trip: prefs, fields: nextFields } } };
  }
  function commit(storage, values) {
    const before = Object.fromEntries(Object.keys(values).map((k) => [k, storage.getItem(k)]));
    const applied = [];
    try {
      for (const [k, v] of Object.entries(values)) {
        const serialized = JSON.stringify(v);
        if (serialized === before[k]) continue;
        storage.setItem(k, serialized);
        applied.push(k);
      }
    }
    catch (error) {
      // Never delete untouched records to make room. Persistent write denial
      // would make restoring them impossible, including personal drafts.
      for (const k of applied.reverse()) {
        try { before[k] === null ? storage.removeItem(k) : storage.setItem(k, before[k]); }
        catch { error.rollbackIncomplete = true; }
      }
      throw error;
    }
  }
  function active(storage) {
    // An explicitly cleared null must not be interpreted as an un-migrated key.
    if (storage.getItem(ACTIVE) !== null) return read(storage, ACTIVE);
    const old = read(storage, BASE);
    const at = Date.parse(old?.returnDate + "T" + old?.returnTime + ":00+09:00");
    return Number.isFinite(at) ? { marinaId: HOME, name: "シーボニア", at } : null;
  }
  function save(storage, id, prefs, plan) {
    const next = { ...prefs, revision: Date.now().toString(36) + Math.random().toString(36).slice(2, 8) };
    let work = read(storage, WORK);
    work = updateWorkspace(work, id, next);
    const values = { [key(id)]: next, [ACTIVE]: plan };
    if (work) values[WORK] = work;
    commit(storage, values);
    return next;
  }
  function clearReturn(storage, currentId) {
    const plan = active(storage);
    const id = plan?.marinaId || currentId;
    const prefs = read(storage, key(id)) || defaults();
    return { id, prefs: save(storage, id, { ...prefs, returnDate: "", returnTime: "" }, null) };
  }
  function reset(storage, id, now = Date.now()) {
    const prefs = read(storage, key(id)) || {};
    const plan = active(storage);
    return save(storage, id, { ...defaults(now), speed: prefs.speed ?? null }, plan?.marinaId === id ? null : plan);
  }
  return { key, fields, defaults, read, active, save, clearReturn, reset };
});
