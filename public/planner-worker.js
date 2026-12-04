// Runs the lesson schedule planner's optimizer (HiGHS, compiled to
// WebAssembly) off the main thread. The files under /vendor/highs/ are copied
// from the `highs` package by scripts/copy-highs.mjs before dev and build.
// Message in: { id, lp, seconds }. Message out: { id, ok, status, chosen } or
// { id, ok: false, error }, where `chosen` lists the x variables set to 1.
importScripts("/vendor/highs/highs.js");

let ready = null;

self.onmessage = async (e) => {
  const { id, lp, seconds } = e.data;
  try {
    ready = ready || Module({ locateFile: (file) => "/vendor/highs/" + file });
    const highs = await ready;
    const result = highs.solve(lp, { output_flag: false, time_limit: seconds, mip_rel_gap: 0 });
    const chosen = [];
    for (const [name, col] of Object.entries(result.Columns || {})) {
      if (name[0] === "x" && col.Primal > 0.5) chosen.push(Number(name.slice(1)));
    }
    self.postMessage({ id, ok: true, status: result.Status, chosen });
  } catch (err) {
    ready = null;
    self.postMessage({ id, ok: false, error: String((err && err.message) || err) });
  }
};
