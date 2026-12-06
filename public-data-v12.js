/* Public-data freshness and monotonic forecast merges. No personal inputs. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.SeaborniaPublicData = factory();
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";
  const stamp = (value) => Number.isFinite(Date.parse(value)) ? Date.parse(value) : 0;
  function mergeForecast(previous, incoming) {
    if (!previous?.areas || !incoming?.areas) return incoming;
    const areas = { ...previous.areas, ...incoming.areas };
    for (const [id, next] of Object.entries(incoming.areas)) {
      const old = previous.areas[id];
      if (!old) continue;
      areas[id] = { ...next };
      for (const kind of ["weather", "marine"]) {
        if (stamp(old[kind]?.fetchedAt) > stamp(next[kind]?.fetchedAt) ||
            (stamp(old[kind]?.fetchedAt) === stamp(next[kind]?.fetchedAt) &&
             stamp(old[kind]?.checkedAt || old[kind]?.fetchedAt) > stamp(next[kind]?.checkedAt || next[kind]?.fetchedAt))) {
          areas[id][kind] = { ...old[kind] };
          if (stamp(next[kind]?.checkedAt) > stamp(old[kind]?.checkedAt || old[kind]?.fetchedAt)) {
            Object.assign(areas[id][kind], { status: next[kind].status, checkedAt: next[kind].checkedAt, error: next[kind].error });
          }
        }
      }
    }
    return { ...incoming, checkedAt: stamp(previous.checkedAt) > stamp(incoming.checkedAt) ? previous.checkedAt : incoming.checkedAt, areas };
  }
  function catchState(data, now = Date.now(), offline = false) {
    const success = Math.max(stamp(data?.last_success), stamp(data?.last_checked), ...(data?.source_status || []).filter(s=>s.ok === true || s.result === "ok").map(s=>stamp(s.checkedAt)));
    const statuses = data?.source_status || [];
    const failed = statuses.filter((s) => s.ok === false || (s.result && s.result !== "ok"));
    const delayed = !success || now - success > 12 * 3600000;
    const state = offline ? "saved" : delayed ? "delayed" : failed.length ? "partial" : "current";
    return { state, failed: failed.length, total: statuses.length, label: { saved: "保存済み履歴", delayed: "収集の更新が遅れています", partial: "一部の収集元で取得できません", current: "収集済み履歴を確認" }[state] };
  }
  function mergeCatches(previous, incoming) {
    if (!previous) return incoming;
    const oldChecked = Math.max(stamp(previous.last_collected), stamp(previous.last_checked), stamp(previous.checkedAt), stamp(previous.last_success));
    const newChecked = Math.max(stamp(incoming.last_collected), stamp(incoming.last_checked), stamp(incoming.checkedAt), stamp(incoming.last_success));
    if (oldChecked > newChecked) return previous;
    return stamp(previous.last_success) > stamp(incoming.last_success) ? { ...incoming, reports: previous.reports, last_success: previous.last_success } : incoming;
  }
  function mergePublic(previous, incoming) {
    if (incoming?.areas && previous?.areas && !Array.isArray(incoming.areas)) return mergeForecast(previous, incoming);
    if (Array.isArray(incoming?.reports) && Array.isArray(previous?.reports)) return mergeCatches(previous, incoming);
    if (incoming?.days && previous?.days) {
      const days = { ...previous.days, ...incoming.days };
      for (const [date, day] of Object.entries(previous.days)) if (stamp(day.fetchedAt) > stamp(days[date]?.fetchedAt)) days[date] = day;
      const meta = stamp(previous.checkedAt) > stamp(incoming.checkedAt) ? previous : incoming;
      return { ...meta, days };
    }
    return incoming;
  }
  function validFeed(data, pathname) {
    const object = value => value && typeof value === "object" && !Array.isArray(value);
    if (!object(data)) return false;
    const match = pathname.match(/\/marinas\/(J\d{2}-\d{4})(-conditions)?\.json$/);
    if (match && data.marinaId !== match[1]) return false;
    if (pathname.endsWith("/conditions.json") || match?.[2]) return data.schema_version === 1 && object(data.areas);
    if (pathname.endsWith("/tides.json") || /\/tide-stations\//.test(pathname)) return data.schema_version === 1 && object(data.days);
    if (pathname.endsWith("/latest.json")) return data.schema_version === 2 && Array.isArray(data.reports) && Array.isArray(data.areas);
    if (match) return data.schema_version === 1 && Array.isArray(data.reports) && Array.isArray(data.areas);
    if (pathname.endsWith("/marinas.json")) return data.schema_version === 1 && Array.isArray(data.marinas);
    return true;
  }
  return { stamp, mergeForecast, catchState, mergeCatches, mergePublic, validFeed };
});
