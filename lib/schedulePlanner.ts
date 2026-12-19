// The lesson schedule planner: data shapes, time helpers and the solver.
//
// Times are entered as rows (a day, a start and an end, in quarter-hours):
// the teacher's teaching hours and breaks, and each student's free times.
// For solving, a week is 7 days × 96 quarter-hours, and rows are turned into
// "cells", `day * 96 + quarter`.
//
// The solver places each private lesson and class at one weekly time. A
// placement must sit inside the teaching hours and can't overlap another one
// (there's one teacher). It counts how many students got a time they said
// they're free, and finds the placement with the most, then keeps the days
// as compact as it can without losing anyone.

export const SLOTS_PER_DAY = 96;
export const STEP = 15; // minutes per cell

/**
 * A day's name in the page's language, Monday first: "Monday", or "Mon" when
 * short. Capitalized for headings and labels; `inSentence` keeps the
 * language's own case ("le samedi", "el lunes").
 */
export function dayName(day: number, locale: string, style: "long" | "short" = "long", inSentence = false) {
  // 1 January 2024 was a Monday.
  const name = new Intl.DateTimeFormat(locale, { weekday: style, timeZone: "UTC" }).format(new Date(Date.UTC(2024, 0, 1 + day)));
  return inSentence ? name : name.charAt(0).toLocaleUpperCase(locale) + name.slice(1);
}
export const LENGTHS = [30, 45, 60, 75, 90, 120];

/** Every day the teacher teaches: only used for breaks. */
export const EVERY_DAY = -1;

/** One stretch of time in a week. start and end are quarter-hours from midnight, end exclusive. */
export type Slot = { id: string; day: number; start: number; end: number };

/** What a student comes for: a private lesson, a class, or both. */
export type Lessons = "private" | "class" | "both";

export type Student = {
  id: string;
  name: string;
  lessons: Lessons;
  /** Private lesson length in minutes (kept even while they only come to a class). */
  length: number;
  /** The times they're free, as many as they like. */
  avail: Slot[];
};

export type Group = {
  id: string;
  name: string;
  length: number;
  members: string[];
};

export type Plan = {
  clock24: boolean;
  teaching: Slot[];
  /** Time inside the teaching hours that stays free (a meal, a rest). No lesson goes there. */
  breaks: Slot[];
  students: Student[];
  groups: Group[];
};

/** Whether a language's own clock is the 24-hour one (da, de, …) rather than AM/PM (en). */
export const uses24h = (locale: string) =>
  !/^h1[12]$/.test(new Intl.DateTimeFormat(locale, { hour: "numeric" }).resolvedOptions().hourCycle ?? "");

export const EMPTY_PLAN: Plan = {
  clock24: false,
  teaching: [],
  breaks: [],
  students: [],
  groups: [],
};

export const cell = (day: number, slot: number) => day * SLOTS_PER_DAY + slot;

/** The cells a list of rows covers. A row for EVERY_DAY covers all seven days. */
export function cellsOf(slots: Slot[]) {
  const out = new Set<number>();
  for (const sl of slots) {
    const days = sl.day === EVERY_DAY ? [0, 1, 2, 3, 4, 5, 6] : [sl.day];
    for (const d of days) for (let q = sl.start; q < sl.end; q++) out.add(cell(d, q));
  }
  return out;
}

/** The teaching time lessons can use: teaching hours minus breaks. */
export function openCells(plan: Plan) {
  const breaks = cellsOf(plan.breaks);
  return new Set(Array.from(cellsOf(plan.teaching)).filter((c) => !breaks.has(c)));
}
export const dayOf = (c: number) => Math.floor(c / SLOTS_PER_DAY);
export const slotOf = (c: number) => c % SLOTS_PER_DAY;

export function newId() {
  return Math.random().toString(36).slice(2, 10);
}

export function formatTime(slot: number, clock24: boolean) {
  const mins = slot * STEP;
  const h = Math.floor(mins / 60) % 24;
  const m = mins % 60;
  if (clock24) return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
  const h12 = h % 12 || 12;
  return `${h12}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}`;
}

/** "3:00–3:45 PM", or "11:30 AM–12:15 PM" when it crosses noon. */
export function formatRange(start: number, end: number, clock24: boolean) {
  const a = formatTime(start, clock24);
  const b = formatTime(end, clock24);
  if (!clock24 && a.slice(-2) === b.slice(-2)) return `${a.slice(0, -3)}–${b}`;
  return `${a}–${b}`;
}

/** Runs of consecutive cells per day: [{ day, start, end }], end exclusive. */
export function toRanges(cells: Iterable<number>) {
  const sorted = Array.from(new Set(cells)).sort((a, b) => a - b);
  const out: { day: number; start: number; end: number }[] = [];
  for (const c of sorted) {
    const d = dayOf(c);
    const s = slotOf(c);
    const last = out[out.length - 1];
    if (last && last.day === d && last.end === s) last.end = s + 1;
    else out.push({ day: d, start: s, end: s + 1 });
  }
  return out;
}

/** "3–5 PM", "9–11:30 AM", "15–17": compact, for a table cell. */
export function shortRange(start: number, end: number, clock24: boolean) {
  return formatRange(start, end, clock24).replace(/:00/g, "");
}

/**
 * Reads what a teacher types into a day: "3-5pm", "15:00-17:00", "9am-12",
 * "3:30-5, 6-7pm". Separate several with commas. An hour from 1 to 6 with no
 * AM or PM means afternoon, since that's when most lessons are; the cell
 * then shows how it was read, so a wrong guess is easy to spot and fix.
 * Times round to the nearest quarter-hour. Returns null when it can't read it.
 */
export function parseTimeRanges(text: string): { start: number; end: number }[] | null {
  const parts = text
    .toLowerCase()
    // Commas, semicolons, new lines, or "and" in the site's languages.
    .split(/,|;|\n|\b(?:and|og|und|y|et|e)\b/)
    .map((x) => x.trim())
    .filter(Boolean);
  const re = /^(\d{1,2})(?:[:.h]?(\d{2}))?\s*(am|pm|a|p)?\.?\s*(?:-|–|—|to|until)\s*(\d{1,2})(?:[:.h]?(\d{2}))?\s*(am|pm|a|p)?\.?$/;
  const out: { start: number; end: number }[] = [];
  for (const part of parts) {
    const m = part.replace(/([ap])\.\s?m\.?/g, "$1m").replace(/\s+/g, " ").match(re);
    if (!m) return null;
    const [h1, m1, h2, m2] = [Number(m[1]), Number(m[2] ?? 0), Number(m[4]), Number(m[5] ?? 0)];
    if (m1 > 59 || m2 > 59) return null;
    let mer1 = m[3]?.[0];
    const mer2 = m[6]?.[0];
    const to24 = (h: number, mer: string) => (h % 12) + (mer === "p" ? 12 : 0);
    // "3-5pm": the start takes the end's AM or PM, unless that puts it after the end ("11-1pm").
    if (!mer1 && mer2) mer1 = to24(h1, mer2) * 60 + m1 <= to24(h2, mer2) * 60 + m2 ? mer2 : mer2 === "p" ? "a" : "p";
    const startH = mer1 ? to24(h1, mer1) : h1 >= 1 && h1 <= 6 ? h1 + 12 : h1;
    let endH = mer2 ? to24(h2, mer2) : h2;
    if (mer2 === "a" && endH === 0 && m2 === 0) endH = 24; // "11pm-12am"
    if (!mer2 && endH * 60 + m2 <= startH * 60 + m1 && endH < 12) endH += 12;
    const start = Math.round((startH * 60 + m1) / STEP);
    const end = Math.round((endH * 60 + m2) / STEP);
    if (startH > 23 || endH > 24 || start >= end || end > SLOTS_PER_DAY) return null;
    out.push({ start, end });
  }
  return out.sort((a, b) => a.start - b.start);
}

/** The breaks that sit inside the teaching hours, as runs per day. */
export function breakRanges(plan: Plan) {
  const teaching = cellsOf(plan.teaching);
  return toRanges(Array.from(cellsOf(plan.breaks)).filter((c) => teaching.has(c)));
}

/** "Mon 3:00–5:00 PM, Wed 4:00–6:30 PM" */
export function describeCells(cells: number[], clock24: boolean, locale: string) {
  const ranges = toRanges(cells);
  if (!ranges.length) return "";
  return ranges.map((r) => `${dayName(r.day, locale, "short")} ${formatRange(r.start, r.end, clock24)}`).join(", ");
}

// ---------------------------------------------------------------------------
// Solver

export type Item = {
  key: string;
  kind: "private" | "class";
  name: string;
  length: number; // minutes
  studentIds: string[];
};

export type Placement = { item: Item; day: number; start: number; end: number; present: string[]; absent: string[] };

/**
 * Why a lesson couldn't be placed, for the page to put into words:
 * noTimes (nobody in it has free times), noTeaching (no teaching hours yet),
 * tooShort (no free stretch as long as the lesson), taken (every time that
 * would work went to another lesson: `blockers`).
 */
export type Reason = { code: "noTimes" | "noTeaching" | "tooShort" | "taken"; blockers: Item[] };

export type Result = {
  placements: Placement[];
  unplaced: { item: Item; reason: Reason }[];
  /** Lessons wanted: one per private lesson, plus one per class member. A
   *  student with private lessons and a class counts twice. */
  wanted: number;
  /** Of those, how many got a time they're free. */
  got: number;
  /** True when the search proved no schedule places more students. */
  proven: boolean;
};

export type Cand = { day: number; start: number; len: number; gain: number; present: string[]; mask: Uint32Array };

const WORDS = 3; // 96 bits per day

function maskFor(day: number, start: number, len: number) {
  const m = new Uint32Array(7 * WORDS);
  for (let s = start; s < start + len; s++) m[day * WORDS + (s >> 5)] |= 1 << (s & 31);
  return m;
}

function overlaps(a: Uint32Array, b: Uint32Array, day: number) {
  const o = day * WORDS;
  return (a[o] & b[o]) !== 0 || (a[o + 1] & b[o + 1]) !== 0 || (a[o + 2] & b[o + 2]) !== 0;
}

function popcount(x: number) {
  x -= (x >>> 1) & 0x55555555;
  x = (x & 0x33333333) + ((x >>> 2) & 0x33333333);
  return (((x + (x >>> 4)) & 0x0f0f0f0f) * 0x01010101) >>> 24;
}

function isSet(occ: Uint32Array, day: number, slot: number) {
  if (slot < 0 || slot >= SLOTS_PER_DAY) return false;
  return (occ[day * WORDS + (slot >> 5)] & (1 << (slot & 31))) !== 0;
}

export function itemsFor(plan: Plan): Item[] {
  const items: Item[] = [];
  // A student set to private lessons only is never placed in a class, and one
  // set to class only never gets a private lesson, whatever else is saved.
  const inClasses = new Set(plan.students.filter((s) => s.lessons !== "private").map((s) => s.id));
  for (const g of plan.groups) {
    const ids = g.members.filter((id) => inClasses.has(id));
    // Names may be blank: the page shows its own word for an unnamed one.
    if (ids.length) items.push({ key: `g:${g.id}`, kind: "class", name: g.name, length: g.length, studentIds: ids });
  }
  for (const s of plan.students) {
    if (s.lessons !== "class" && s.length > 0) items.push({ key: `s:${s.id}`, kind: "private", name: s.name, length: s.length, studentIds: [s.id] });
  }
  return items;
}

export type Prepared = { items: Item[]; cands: Cand[][]; avail: Map<string, Set<number>>; teaching: Set<number> };

export function prepare(plan: Plan): Prepared {
  const items = itemsFor(plan);
  // Breaks come out of the teaching hours, splitting them into separate stretches.
  const teaching = openCells(plan);
  const avail = new Map(plan.students.map((s) => [s.id, cellsOf(s.avail)]));

  // Every start time where the lesson fits inside teaching hours, and who's free then.
  const cands: Cand[][] = items.map((it) => {
    const len = Math.max(1, Math.round(it.length / STEP));
    const list: Cand[] = [];
    for (let day = 0; day < 7; day++) {
      for (let start = 0; start + len <= SLOTS_PER_DAY; start++) {
        let fits = true;
        for (let s = start; s < start + len && fits; s++) fits = teaching.has(cell(day, s));
        if (!fits) continue;
        const present = it.studentIds.filter((id) => {
          const a = avail.get(id)!;
          for (let s = start; s < start + len; s++) if (!a.has(cell(day, s))) return false;
          return true;
        });
        if (present.length) list.push({ day, start, len, gain: present.length, present, mask: maskFor(day, start, len) });
      }
    }
    // Most students first, then earlier in the week, so ties settle predictably.
    list.sort((a, b) => b.gain - a.gain || a.day - b.day || a.start - b.start);
    return list;
  });
  return { items, cands, avail, teaching };
}

/**
 * The built-in search, used when the optimizer can't load (offline, very
 * old browser). Branch and bound: always fill the lesson with the fewest
 * options left, and stop exploring a branch once it can't beat the best
 * schedule found so far. Small studios are solved and proven in milliseconds;
 * a big, tangled one stops at `budgetMs` with the best schedule found by then.
 */
export function solve(plan: Plan, budgetMs = 1500): Result {
  const prep = prepare(plan);
  const { items, cands } = prep;
  const n = items.length;
  const occ = new Uint32Array(7 * WORDS);
  const choice: number[] = new Array(n).fill(-1);
  const done: boolean[] = new Array(n).fill(false);
  let best: number[] = new Array(n).fill(-1);
  let bestGain = -1;
  const ceiling = cands.reduce((sum, list) => sum + (list[0]?.gain ?? 0), 0);
  const deadline = Date.now() + budgetMs;
  let nodes = 0;
  let timedOut = false;

  const place = (c: Cand) => {
    for (let s = c.start; s < c.start + c.len; s++) occ[c.day * WORDS + (s >> 5)] |= 1 << (s & 31);
  };
  const unplace = (c: Cand) => {
    for (let s = c.start; s < c.start + c.len; s++) occ[c.day * WORDS + (s >> 5)] &= ~(1 << (s & 31));
  };
  const isPrivate = items.map((it) => it.kind === "private");
  const lenOf = cands.map((list, i) => list[0]?.len ?? Math.round(items[i].length / STEP));
  const reachOf = items.map(() => new Uint32Array(7 * WORDS));
  const overflow = (open: number[]) => {
    const parent = open.map((_, k) => k);
    const find = (k: number): number => (parent[k] === k ? k : (parent[k] = find(parent[k])));
    for (let a = 0; a < open.length; a++) {
      for (let b = a + 1; b < open.length; b++) {
        const ra = reachOf[open[a]];
        const rb = reachOf[open[b]];
        for (let w = 0; w < ra.length; w++) {
          if (ra[w] & rb[w]) {
            parent[find(a)] = find(b);
            break;
          }
        }
      }
    }
    const groups = new Map<number, number[]>();
    open.forEach((i, k) => {
      const r = find(k);
      if (!groups.has(r)) groups.set(r, []);
      groups.get(r)!.push(i);
    });
    let lost = 0;
    const union = new Uint32Array(7 * WORDS);
    groups.forEach((members) => {
      if (members.length < 2) return;
      union.fill(0);
      for (const i of members) for (let w = 0; w < union.length; w++) union[w] |= reachOf[i][w];
      let room = 0;
      for (let w = 0; w < union.length; w++) room += popcount(union[w]);
      const lens = members.map((i) => lenOf[i]).sort((a, b) => a - b);
      let fit = 0;
      for (const l of lens) {
        if (room < l) break;
        room -= l;
        fit++;
      }
      lost += members.length - fit;
    });
    return lost;
  };

  // Lessons that touch the one before or after: fewer gaps in the day.
  // Trying those first tends to leave room for the lessons still to come.
  const touches = (c: Cand) => (isSet(occ, c.day, c.start - 1) ? 1 : 0) + (isSet(occ, c.day, c.start + c.len) ? 1 : 0);

  const dfs = (gain: number, left: number) => {
    if (timedOut) return;
    if ((++nodes & 1023) === 0 && Date.now() > deadline) {
      timedOut = true;
      return;
    }

    // The open lesson with the fewest free times left goes next. Its best
    // remaining option (and everyone else's) bounds what this branch can reach.
    let pick = -1;
    let pickCount = Infinity;
    let bound = gain;
    const open: number[] = [];
    for (let i = 0; i < n; i++) {
      if (done[i]) continue;
      let count = 0;
      let top = 0;
      const reach = reachOf[i];
      if (isPrivate[i]) reach.fill(0);
      for (const c of cands[i]) {
        if (overlaps(occ, c.mask, c.day)) continue;
        if (count === 0) top = c.gain;
        count++;
        if (isPrivate[i]) {
          const o = c.day * WORDS;
          reach[o] |= c.mask[o];
          reach[o + 1] |= c.mask[o + 1];
          reach[o + 2] |= c.mask[o + 2];
        } else if (count > pickCount) break; // enough to know it isn't the tightest
      }
      bound += top;
      if (isPrivate[i] && count) open.push(i);
      if (count < pickCount) {
        pickCount = count;
        pick = i;
      }
    }
    // Private lessons competing for the same free times can't all fit when
    // their lengths add up to more than those times. Group the ones whose
    // times overlap, and count how many of each group fit at most.
    if (open.length > 1 && bound > bestGain) bound -= overflow(open);

    if (pick === -1 || left === 0) {
      if (gain > bestGain) {
        bestGain = gain;
        best = choice.slice();
      }
      return;
    }
    // Even giving every open lesson its best time can't beat what we have.
    if (bound <= bestGain) return;

    done[pick] = true;
    const options = cands[pick]
      .map((c, idx) => ({ c, idx }))
      .filter(({ c }) => !overlaps(occ, c.mask, c.day))
      .map((o) => ({ ...o, t: touches(o.c) }))
      .sort((a, b) => b.c.gain - a.c.gain || b.t - a.t);
    for (const { c, idx } of options) {
      choice[pick] = idx;
      place(c);
      dfs(gain + c.gain, left - 1);
      unplace(c);
      if (timedOut || bestGain === ceiling) break;
    }
    // Or leave this one out, so the others can have its time.
    choice[pick] = -1;
    if (!timedOut && bestGain < ceiling) dfs(gain, left - 1);
    done[pick] = false;
  };

  if (n) dfs(0, n);
  if (bestGain < 0) bestGain = 0;

  // Proven when the search finished, or when it already placed everyone it possibly could.
  return finish(plan, prep, best, !timedOut || bestGain === ceiling);
}

function finish(plan: Plan, { items, cands, avail, teaching }: Prepared, choice: number[], proven: boolean): Result {
  const best = compact(choice, cands);
  const wanted = items.reduce((n, it) => n + it.studentIds.length, 0);
  const placements: Placement[] = [];
  const unplaced: Result["unplaced"] = [];
  items.forEach((item, i) => {
    const c = best[i] >= 0 ? cands[i][best[i]] : null;
    if (c) {
      placements.push({
        item,
        day: c.day,
        start: c.start,
        end: c.start + c.len,
        present: c.present,
        absent: item.studentIds.filter((id) => !c.present.includes(id)),
      });
    } else {
      const anyAvail = item.studentIds.some((id) => (avail.get(id)?.size ?? 0) > 0);
      unplaced.push({ item, reason: whyUnplaced(cands[i], teaching.size > 0, anyAvail) });
    }
  });
  placements.sort((a, b) => a.day - b.day || a.start - b.start);

  // Name the lessons now sitting in each unplaced lesson's free times.
  for (const u of unplaced) {
    const i = items.indexOf(u.item);
    if (!cands[i].length) continue;
    const blockers = new Set<Item>();
    for (const c of cands[i]) {
      for (const p of placements) if (p.day === c.day && p.start < c.start + c.len && c.start < p.end) blockers.add(p.item);
    }
    u.reason.blockers = Array.from(blockers);
  }

  return { placements, unplaced, wanted, got: placements.reduce((s, p) => s + p.present.length, 0), proven };
}

// ---------------------------------------------------------------------------
// The optimizer: HiGHS, compiled to WebAssembly, run in a background worker
// (public/planner-worker.js) so the page stays responsive. It solves the same
// problem as `solve`, but proves the best answer for big studios too.

const WORKER_URL = "/planner-worker.js";

/**
 * The schedule as a CPLEX LP model, with one yes/no variable per possible
 * lesson time (x0, x1, …). Stage "students" finds the most students placed.
 * Stage "gaps" keeps at least that many and finds the fewest separate blocks
 * of teaching, i.e. the fewest gaps in your days (b<cell> is 1 where a block
 * starts). Among equally gap-free weeks it starts lessons as early in each
 * stretch of teaching time as it can, so free time is left at the end.
 */
export function lpModel({ cands, teaching }: Prepared, stage: "students" | "gaps", minGain = 0) {
  const vars: Cand[] = [];
  const perItem: number[][] = cands.map((list) => list.map((c) => vars.push(c) - 1));
  const covering = new Map<number, number[]>();
  vars.forEach((c, v) => {
    for (let s = c.start; s < c.start + c.len; s++) {
      const key = cell(c.day, s);
      if (!covering.has(key)) covering.set(key, []);
      covering.get(key)!.push(v);
    }
  });
  // Long expressions are split over lines; LP readers limit line length.
  const expr = (terms: string[]) => {
    const out: string[] = [];
    for (let i = 0; i < terms.length; i += 12) out.push(terms.slice(i, i + 12).join(" "));
    return out.join("\n   ").replace(/^\+ /, "");
  };
  const plus = (vs: number[], coef?: (v: number) => number) => vs.map((v) => `+ ${coef ? `${coef(v)} ` : ""}x${v}`);
  const gainTerms = plus(vars.map((_, v) => v), (v) => vars[v].gain);

  const lines: string[] = [];
  const cells = Array.from(covering.keys()).sort((a, b) => a - b);
  if (stage === "students") {
    lines.push("Maximize", ` obj: ${expr(gainTerms)}`);
  } else {
    // Quarter-hours between the start of the teaching stretch and the lesson.
    const late = (c: Cand) => {
      let n = 0;
      while (c.start - n - 1 >= 0 && teaching.has(cell(c.day, c.start - n - 1))) n++;
      return n;
    };
    const lateTerms = vars.map((c, v) => (late(c) ? `+ ${late(c)} x${v}` : "")).filter(Boolean);
    lines.push("Minimize", ` obj: ${expr([...cells.map((k) => `+ 10000 b${k}`), ...lateTerms])}`);
  }
  lines.push("Subject To");
  perItem.forEach((vs, i) => {
    if (vs.length > 1) lines.push(` i${i}: ${expr(plus(vs))} <= 1`);
  });
  for (const k of cells) {
    const vs = covering.get(k)!;
    if (vs.length > 1) lines.push(` c${k}: ${expr(plus(vs))} <= 1`);
  }
  if (stage === "gaps") {
    lines.push(` keep: ${expr(gainTerms)} >= ${minGain}`);
    for (const k of cells) {
      // b[k] >= (lesson at k) - (lesson at the quarter-hour before)
      const prev = slotOf(k) > 0 ? covering.get(k - 1) ?? [] : [];
      const terms = [`+ b${k}`, ...covering.get(k)!.map((v) => `- x${v}`), ...plus(prev)];
      lines.push(` s${k}: ${expr(terms)} >= 0`);
    }
  }
  lines.push("Binary", ...vars.map((_, v) => ` x${v}`), "End");
  return { text: lines.join("\n"), vars, perItem };
}

type LpAnswer = { status: string; chosen: number[] };

let worker: Worker | null = null;
let seq = 0;

function runLp(text: string, seconds: number): Promise<LpAnswer> {
  return new Promise((resolve, reject) => {
    const w = (worker ??= new Worker(WORKER_URL));
    const id = ++seq;
    const done = () => {
      clearTimeout(timer);
      w.removeEventListener("message", onMessage);
      w.removeEventListener("error", onError);
    };
    const fail = (err: Error) => {
      done();
      // A worker that failed or hung is replaced next time.
      w.terminate();
      if (worker === w) worker = null;
      reject(err);
    };
    const onMessage = (e: MessageEvent) => {
      if (e.data?.id !== id) return;
      done();
      if (e.data.ok) resolve({ status: e.data.status, chosen: e.data.chosen });
      else reject(new Error(e.data.error));
    };
    const onError = () => fail(new Error("The optimizer couldn't start."));
    // Generous: the first run also downloads the optimizer (about 1 MB).
    const timer = setTimeout(() => fail(new Error("The optimizer took too long.")), (seconds + 25) * 1000);
    w.addEventListener("message", onMessage);
    w.addEventListener("error", onError);
    w.postMessage({ id, lp: text, seconds });
  });
}

/**
 * Plans the week with the optimizer, falling back to the built-in search if
 * it can't run. Proven means no schedule places more students.
 */
export async function planSchedule(plan: Plan): Promise<Result> {
  const prep = prepare(plan);
  const anyOption = prep.cands.some((list) => list.length > 0);
  if (!anyOption || typeof Worker === "undefined") return solve(plan);

  const toChoice = (model: ReturnType<typeof lpModel>, chosen: number[]) => {
    const picked = new Set(chosen);
    return model.perItem.map((vs, i) => {
      const v = vs.find((x) => picked.has(x));
      return v === undefined ? -1 : prep.cands[i].indexOf(model.vars[v]);
    });
  };
  const gainOf = (choice: number[]) => choice.reduce((n, k, i) => n + (k >= 0 ? prep.cands[i][k].gain : 0), 0);

  try {
    const most = lpModel(prep, "students");
    const first = await runLp(most.text, 15);
    if (first.status !== "Optimal" && first.status !== "Time limit reached") throw new Error(first.status);
    let choice = toChoice(most, first.chosen);
    const proven = first.status === "Optimal";
    const gain = gainOf(choice);
    try {
      const tidy = lpModel(prep, "gaps", gain);
      const second = await runLp(tidy.text, 4);
      const better = toChoice(tidy, second.chosen);
      if (gainOf(better) >= gain) choice = better;
    } catch {
      // Keep the first answer; `finish` still closes the gaps it can.
    }
    const result = finish(plan, prep, choice, proven);
    if (!proven) {
      const quick = solve(plan, 1000);
      if (quick.got > result.got) return quick;
    }
    return result;
  } catch {
    return solve(plan);
  }
}

/**
 * Tidies the schedule without changing who gets a lesson: moves one lesson at
 * a time to another time with the same students present when that closes a
 * gap, until nothing more improves.
 */
function compact(choice: number[], cands: Cand[][]) {
  const pick = choice.slice();
  const at = (j: number) => cands[j][pick[j]];
  // Lessons right before or right after `c`, not counting lesson i itself.
  const touching = (i: number, c: Cand) => {
    let t = 0;
    for (let j = 0; j < pick.length; j++) {
      if (j === i || pick[j] < 0) continue;
      const b = at(j);
      if (b.day === c.day && (b.start + b.len === c.start || c.start + c.len === b.start)) t++;
    }
    return t;
  };
  const clash = (i: number, c: Cand) => {
    for (let j = 0; j < pick.length; j++) {
      if (j === i || pick[j] < 0) continue;
      const b = at(j);
      if (b.day === c.day && b.start < c.start + c.len && c.start < b.start + b.len) return true;
    }
    return false;
  };
  for (let round = 0; round < 25; round++) {
    let improved = false;
    for (let i = 0; i < pick.length; i++) {
      if (pick[i] < 0) continue;
      const now = at(i);
      let bestK = pick[i];
      let bestT = touching(i, now);
      for (let k = 0; k < cands[i].length; k++) {
        const c = cands[i][k];
        // Only moves that keep exactly the same students present.
        if (k === pick[i] || c.gain !== now.gain || c.present.join() !== now.present.join()) continue;
        const t = touching(i, c);
        if (t > bestT && !clash(i, c)) {
          bestT = t;
          bestK = k;
        }
      }
      if (bestK !== pick[i]) {
        pick[i] = bestK;
        improved = true;
      }
    }
    if (!improved) break;
  }
  return pick;
}

function whyUnplaced(cands: Cand[], hasTeaching: boolean, anyAvail: boolean): Reason {
  if (!anyAvail) return { code: "noTimes", blockers: [] };
  if (!hasTeaching) return { code: "noTeaching", blockers: [] };
  if (!cands.length) return { code: "tooShort", blockers: [] };
  return { code: "taken", blockers: [] };
}

// ---------------------------------------------------------------------------
// Sharing the result

/** The words the shared schedule needs, in the page's language. */
export type ExportText = {
  title: string;
  notScheduled: string;
  madeWith: string;
  breakLabel: string;
  /** "Beginner guitar group (class: Isla, Leo). Can't make it: Freya" */
  classLine: (name: string, present: string[], absent: string[]) => string;
  itemName: (item: Item) => string;
  studentName: (name: string) => string;
  reason: (item: Item, reason: Reason) => string;
};

export function resultToText(plan: Plan, result: Result, text: ExportText, locale: string) {
  const names = new Map(plan.students.map((s) => [s.id, text.studentName(s.name)]));
  const lines: string[] = [text.title, ""];
  for (let day = 0; day < 7; day++) {
    const today = result.placements.filter((p) => p.day === day);
    if (!today.length) continue;
    lines.push(dayName(day, locale));
    const entries = [
      ...today.map((p) => {
        const name = text.itemName(p.item);
        const what =
          p.item.kind === "class"
            ? text.classLine(name, p.present.map((id) => names.get(id) ?? ""), p.absent.map((id) => names.get(id) ?? ""))
            : name;
        return { start: p.start, line: `  ${formatRange(p.start, p.end, plan.clock24)}  ${what}` };
      }),
      ...breakRanges(plan)
        .filter((b) => b.day === day)
        .map((b) => ({ start: b.start, line: `  ${formatRange(b.start, b.end, plan.clock24)}  ${text.breakLabel}` })),
    ].sort((a, b) => a.start - b.start);
    for (const e of entries) lines.push(e.line);
    lines.push("");
  }
  if (result.unplaced.length) {
    lines.push(text.notScheduled);
    for (const u of result.unplaced) lines.push(`  ${text.itemName(u.item)}: ${text.reason(u.item, u.reason)}`);
    lines.push("");
  }
  lines.push(text.madeWith);
  return lines.join("\n");
}

// ---------------------------------------------------------------------------
// An example studio to try it with

const slot = (day: number, fromH: number, toH: number): Slot => ({ id: newId(), day, start: fromH * 4, end: toH * 4 });

/** The example's two class names, in the page's language. */
export function examplePlan(classNames: { beginners: string; band: string }): Plan {
  const s = (name: string, lessons: Lessons, length: number, ...avail: [number, number, number][]): Student => ({
    id: newId(),
    name,
    lessons,
    length,
    avail: avail.map(([d, a, b]) => slot(d, a, b)),
  });
  const students = [
    s("Emma", "private", 30, [0, 15, 17], [2, 15, 16]),
    s("Liam", "private", 45, [0, 16, 19], [3, 17, 19]),
    s("Olivia", "private", 30, [1, 15, 16]),
    s("Noah", "both", 60, [1, 17, 19], [5, 9, 11]),
    s("Ava", "private", 30, [1, 15, 16], [3, 15, 16]),
    s("Mia", "private", 45, [2, 16, 18]),
    s("Lucas", "private", 30, [0, 15, 16], [1, 15, 16]),
    s("Sofia", "both", 30, [5, 9, 12]),
    s("Ethan", "class", 45, [3, 16, 18], [0, 17, 19]),
    s("Isla", "class", 30, [1, 16, 18], [3, 16, 19]),
    s("Leo", "class", 30, [1, 16, 18], [3, 17, 19]),
    s("Freya", "class", 30, [1, 16, 17], [3, 16, 19]),
    s("Jack", "private", 30, [1, 15, 16]),
  ];
  const id = (name: string) => students.find((x) => x.name === name)!.id;
  return {
    ...EMPTY_PLAN,
    teaching: [slot(0, 15, 19), slot(1, 15, 19), slot(2, 15, 18), slot(3, 15, 19), slot(5, 9, 12)],
    breaks: [0, 1, 2, 3].map((d) => slot(d, 17, 17.25)),
    students,
    groups: [
      { id: newId(), name: classNames.beginners, length: 60, members: [id("Isla"), id("Leo"), id("Freya")] },
      { id: newId(), name: classNames.band, length: 60, members: [id("Noah"), id("Sofia"), id("Ethan")] },
    ],
  };
}

/**
 * Earlier versions saved times as cell numbers from a painted grid. Turn
 * those into rows, so a returning teacher keeps their plan.
 */
export function upgradePlan(saved: unknown): Plan {
  const p = (saved ?? {}) as Record<string, unknown>;
  const rows = (v: unknown): Slot[] => {
    if (!Array.isArray(v)) return [];
    if (v.every((x) => typeof x === "number")) return toRanges(v as number[]).map((r) => ({ id: newId(), ...r }));
    return (v as Slot[]).filter((x) => x && typeof x.day === "number" && typeof x.start === "number" && typeof x.end === "number");
  };
  const students = Array.isArray(p.students) ? (p.students as Student[]) : [];
  const groups = Array.isArray(p.groups) ? (p.groups as Group[]) : [];
  const teaching = rows(p.teaching);
  // A break for "every day you teach" becomes one per teaching day, since breaks are now entered per day.
  const taught = Array.from(new Set(teaching.map((t) => t.day)));
  const breaks = rows(p.breaks).flatMap((b) => (b.day === EVERY_DAY ? taught.map((day) => ({ ...b, id: newId(), day })) : [b]));
  return {
    clock24: p.clock24 === true,
    teaching,
    breaks,
    students: students.map((st) => {
      // Before the Private / Class / Both choice, a length of 0 meant class
      // only, and anyone with a length who was also in a class did both.
      const len = typeof st.length === "number" ? st.length : 30;
      const inAClass = groups.some((g) => g.members.includes(st.id));
      const lessons: Lessons =
        st.lessons === "private" || st.lessons === "class" || st.lessons === "both" ? st.lessons : len > 0 ? (inAClass ? "both" : "private") : "class";
      return { id: st.id, name: st.name ?? "", lessons, length: len > 0 ? len : 30, avail: rows(st.avail) };
    }),
    groups,
  };
}
