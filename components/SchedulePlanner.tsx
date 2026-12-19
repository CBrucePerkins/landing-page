"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import DayTimes, { mergeRanges } from "./DayTimes";
import SignupNudge from "./SignupNudge";
import { track } from "@/lib/track";
import { FaCheck, FaPrint, FaRegCopy } from "react-icons/fa";
import { MdAdd, MdAutoAwesome, MdClose, MdGroups, MdPerson, MdSchedule } from "react-icons/md";
import {
  EMPTY_PLAN,
  LENGTHS,
  breakRanges,
  cellsOf,
  dayName,
  dayOf,
  describeCells,
  examplePlan,
  formatRange,
  formatTime,
  newId,
  openCells,
  planSchedule,
  resultToText,
  slotOf,
  toRanges,
  upgradePlan,
  uses24h,
  type ExportText,
  type Group,
  type Item,
  type Lessons,
  type Plan,
  type Reason,
  type Result,
  type Slot,
  type Student,
} from "@/lib/schedulePlanner";

// The plan is kept in this browser only, so it's still there when the
// teacher comes back. If storage is blocked, the page simply starts empty.
const STORAGE_KEY = "musios-schedule-planner";

const fieldCls =
  "rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-ink focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20";
const nameCls =
  "w-full min-w-0 rounded-lg border border-transparent bg-transparent px-2 py-1 text-lg font-bold text-ink placeholder:font-medium placeholder:text-slate-400 hover:border-slate-200 focus:border-brand focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand/20";
const btn =
  "inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:cursor-not-allowed disabled:opacity-50";
const btnQuiet = `${btn} border border-slate-300 bg-white text-ink hover:border-brand hover:text-brand`;
const card = "rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_20px_40px_-32px_rgba(0,30,128,0.35)] sm:p-5";
const removeBtn = "grid h-9 w-9 shrink-0 place-items-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-red-600";
// relative: keeps screen-reader-only labels inside the scroll box, so they
// can't stretch the page sideways on a phone.
const tableWrap = "relative scroll-pl-32 overflow-x-auto rounded-2xl sm:scroll-pl-44 border border-slate-200 bg-white shadow-[0_20px_40px_-32px_rgba(0,30,128,0.35)]";
const headCell = "px-2 py-2 text-left text-xs font-semibold uppercase tracking-[0.08em] text-slate-500";
const cellInput =
  "w-full min-w-0 rounded-md border px-2 py-1.5 text-[13px] tabular-nums text-ink placeholder:text-slate-300 focus:outline-none focus:ring-2";

const BREAK_LOOK = {
  backgroundColor: "#FEF3C7",
  backgroundImage: "repeating-linear-gradient(135deg, rgba(217,119,6,0.4) 0 3px, transparent 3px 7px)",
};

// "45 min", "1 h", "1 h 15 min", in the page's language.
type Translate = (key: string, values?: Record<string, string | number>) => string;
const lengthLabel = (t: Translate, m: number) =>
  m < 60 ? t("length.minutes", { m }) : m % 60 ? t("length.hoursMinutes", { h: Math.floor(m / 60), m: m % 60 }) : t("length.hours", { h: m / 60 });

type Ranges = { start: number; end: number }[];

const LESSON_CHOICES: { value: Lessons; on: string }[] = [
  { value: "private", on: "bg-brand text-white" },
  { value: "class", on: "bg-violet-600 text-white" },
  { value: "both", on: "bg-gradient-to-r from-brand to-violet-600 text-white" },
];

// Private / Class / Both, as three small buttons.
function LessonsSwitch({ value, label, onChange }: { value: Lessons; label: string; onChange: (v: Lessons) => void }) {
  const t = useTranslations("Planner");
  return (
    <div role="group" aria-label={label} className="inline-flex rounded-md border border-slate-200 bg-slate-50 p-0.5">
      {LESSON_CHOICES.map((c) => (
        <button
          key={c.value}
          type="button"
          aria-pressed={value === c.value}
          onClick={() => onChange(c.value)}
          className={`rounded px-2 py-1 text-[12px] font-semibold transition-colors ${value === c.value ? c.on : "text-slate-500 hover:text-ink"}`}
        >
          {t(`lessons.${c.value}`)}
        </button>
      ))}
    </div>
  );
}

const smallSelect =
  "w-full rounded-md border py-1 pl-1.5 pr-6 text-[13px] text-ink focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20";

// Replace one day's times with what was typed.
const withDay = (slots: Slot[], day: number, ranges: Ranges): Slot[] => [
  ...slots.filter((s) => s.day !== day),
  ...ranges.map((r) => ({ id: newId(), day, ...r })),
];

// The planner's steps really are a sequence, so they're numbered.
function StepHeading({
  n,
  icon: Icon,
  id,
  title,
  children,
  action,
}: {
  n: number;
  icon: typeof MdPerson;
  id: string;
  title: string;
  children?: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div className="max-w-2xl">
        <p className="flex items-center gap-2 text-sm font-semibold text-brand">
          <span className="grid h-6 w-6 place-items-center rounded-full bg-brand text-xs font-bold text-white">{n}</span>
          <Icon className="h-4 w-4" aria-hidden />
        </p>
        <h3 id={id} className="mt-2 text-2xl font-extrabold tracking-tight text-ink">
          {title}
        </h3>
        {children && <p className="mt-1 text-[15px] text-slate-600 [text-wrap:pretty]">{children}</p>}
      </div>
      {action}
    </div>
  );
}

// ---------------------------------------------------------------------------
// The finished week as a calendar.

function ResultWeek({ plan, result }: { plan: Plan; result: Result }) {
  const t = useTranslations("Planner");
  const locale = useLocale();
  const names = new Map(plan.students.map((s) => [s.id, s.name || t("unnamedStudent")]));
  const itemName = (item: Item) => item.name || t(item.kind === "class" ? "untitledClass" : "unnamedStudent");
  const teachingAll = Array.from(cellsOf(plan.teaching));
  const open = openCells(plan);
  const breakRuns = breakRanges(plan);
  const shown = [0, 1, 2, 3, 4, 5, 6].filter((d) => teachingAll.some((c) => dayOf(c) === d) || result.placements.some((p) => p.day === d));
  // Only the hours you teach in, on any day. A long break (say, noon to 3 PM
  // when you teach Saturday mornings and weekday afternoons) folds into a
  // narrow striped band instead of a tall empty space.
  const busy = new Set<number>();
  for (const c of teachingAll) busy.add(Math.floor(slotOf(c) / 4));
  for (const p of result.placements) for (let s = p.start; s < p.end; s++) busy.add(Math.floor(s / 4));
  const segs: { from: number; to: number }[] = [];
  for (const h of Array.from(busy).sort((x, y) => x - y)) {
    const last = segs[segs.length - 1];
    if (last && last.to === h) last.to++;
    else segs.push({ from: h, to: h + 1 });
  }
  if (!segs.length || !shown.length) return null;
  const H = 16; // px per quarter-hour
  const GAP = 20;
  const y = (slot: number) => {
    let acc = 0;
    for (const sg of segs) {
      if (slot >= sg.from * 4 && slot <= sg.to * 4) return acc + (slot - sg.from * 4) * H;
      acc += (sg.to - sg.from) * 4 * H + GAP;
    }
    return acc;
  };
  const height = y(segs[segs.length - 1].to * 4);
  const label = (s: number) => (plan.clock24 ? formatTime(s, true) : formatTime(s, false).replace(":00", ""));
  const stripes = { backgroundImage: "repeating-linear-gradient(135deg, rgba(148,163,184,0.28) 0 4px, transparent 4px 9px)" };

  return (
    <div className="overflow-x-auto print:overflow-visible">
      {/* Bottom padding keeps the last hour label inside the scroll box. */}
      {/* About 5.5rem a day: most of a week fits on a phone before it scrolls. */}
      <div className="pb-2" style={{ minWidth: `${3.25 + shown.length * 5.5}rem` }}>
        <div className="grid gap-x-1.5" style={{ gridTemplateColumns: `3.25rem repeat(${shown.length}, minmax(0, 1fr))` }}>
          <div />
          {shown.map((d) => (
            <div key={d} className="pb-2 text-center text-sm font-semibold text-ink">
              {dayName(d, locale, "short")}
            </div>
          ))}
          <div className="relative" style={{ height }}>
            {segs.flatMap((sg, i) =>
              Array.from({ length: sg.to - sg.from + (i === segs.length - 1 ? 1 : 0) }, (_, k) => (sg.from + k) * 4).map((s) => (
                <span key={s} className="absolute right-2 -translate-y-1/2 text-[11px] tabular-nums text-slate-500" style={{ top: y(s) }}>
                  {label(s)}
                </span>
              ))
            )}
          </div>
          {shown.map((d) => (
            <div key={d} className="relative overflow-hidden rounded-lg border border-slate-200 bg-slate-50" style={{ height }}>
              {/* Free teaching time is white */}
              {segs.flatMap((sg) =>
                Array.from({ length: (sg.to - sg.from) * 4 }, (_, k) => sg.from * 4 + k)
                  .filter((s) => open.has(d * 96 + s))
                  .map((s) => <div key={s} className="absolute inset-x-0 bg-white" style={{ top: y(s), height: H }} />)
              )}
              {segs.flatMap((sg) =>
                Array.from({ length: sg.to - sg.from - 1 }, (_, k) => (sg.from + k + 1) * 4).map((s) => (
                  <div key={`l${s}`} className="absolute inset-x-0 border-t border-slate-200" style={{ top: y(s) }} />
                ))
              )}
              {segs.slice(1).map((sg) => (
                <div key={`g${sg.from}`} className="absolute inset-x-0 border-y border-slate-200" style={{ top: y(sg.from * 4) - GAP, height: GAP, ...stripes }} />
              ))}
              {breakRuns
                .filter((b) => b.day === d)
                .map((b) => (
                  <div
                    key={`b${b.start}`}
                    className="absolute inset-x-0 overflow-hidden px-2 text-[11px] font-semibold leading-4 text-amber-900"
                    style={{ top: y(b.start), height: y(b.end) - y(b.start), ...BREAK_LOOK }}
                    title={t("result.breakTitle", { time: formatRange(b.start, b.end, plan.clock24) })}
                  >
                    <span className="rounded bg-amber-50/90 px-1">{t("break")}</span>
                  </div>
                ))}
              {result.placements
                .filter((p) => p.day === d)
                .map((p) => {
                  const rows = p.end - p.start;
                  const isClass = p.item.kind === "class";
                  const who = p.present.map((id) => names.get(id)).join(", ");
                  const name = itemName(p.item);
                  return (
                    <div
                      key={p.item.key}
                      className={`absolute inset-x-1 overflow-hidden rounded-md px-1.5 py-1 text-white shadow-sm ${
                        isClass ? "bg-gradient-to-br from-violet-600 to-indigo-700" : "bg-gradient-to-br from-brand to-indigo-600"
                      }`}
                      style={{ top: y(p.start) + 1, height: y(p.end) - y(p.start) - 2 }}
                      title={`${name}, ${formatRange(p.start, p.end, plan.clock24)}${isClass ? `: ${who}` : ""}`}
                    >
                      <p className="flex items-center gap-1 text-xs font-semibold leading-tight">
                        {isClass && <MdGroups className="h-3.5 w-3.5 shrink-0" aria-hidden />}
                        <span className="truncate">{name}</span>
                      </p>
                      {rows >= 3 && <p className="truncate text-[11px] leading-tight text-white/80">{formatRange(p.start, p.end, plan.clock24)}</p>}
                      {isClass && rows >= 4 && <p className="mt-0.5 line-clamp-2 text-[11px] leading-tight text-white/90">{who}</p>}
                    </div>
                  );
                })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function SchedulePlanner() {
  const t = useTranslations("Planner");
  const locale = useLocale();
  // A new plan starts on the clock of the page's language: AM/PM in English, 24 hours elsewhere.
  const [plan, setPlan] = useState<Plan>(() => ({ ...EMPTY_PLAN, clock24: uses24h(locale) }));
  const [result, setResult] = useState<{ r: Result; for: string } | null>(null);
  const [working, setWorking] = useState(false);
  const [status, setStatus] = useState("");
  const [focusId, setFocusId] = useState<string | null>(null);
  // Bumped when the whole plan is replaced, so half-typed cells start fresh.
  const [version, setVersion] = useState(0);
  // Finding students in a long list
  const [query, setQuery] = useState("");
  // The students who had no free times when the filter was turned on. Fixed
  // then, so a row doesn't vanish the moment its first time is typed.
  const [missingOnly, setMissingOnly] = useState<Set<string> | null>(null);
  // Adding students
  const [newName, setNewName] = useState("");
  const newNameRef = useRef<HTMLInputElement>(null);
  const [bulkOpen, setBulkOpen] = useState(false);
  const [bulkText, setBulkText] = useState("");
  const [bulkLength, setBulkLength] = useState(30);
  const [bulkLessons, setBulkLessons] = useState<Lessons>("private");
  const [bulkClass, setBulkClass] = useState("");
  const [studentsNote, setStudentsNote] = useState("");
  const resultRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) setPlan(upgradePlan(JSON.parse(saved)));
    } catch {}
  }, []);

  const update = (fn: (p: Plan) => Plan) =>
    setPlan((prev) => {
      const next = fn(prev);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });

  const clock24 = plan.clock24;
  const example = clock24 ? "13-15, 17-19" : "1-3pm, 5-7pm";
  const day = (d: number) => dayName(d, locale);
  const dayInSentence = (d: number) => dayName(d, locale, "long", true);
  const dayShort = (d: number) => dayName(d, locale, "short");
  const list = (xs: string[]) => new Intl.ListFormat(locale, { type: "conjunction" }).format(xs);
  const studentName = (n: string) => n || t("unnamedStudent");
  const className = (n: string) => n || t("untitledClass");
  const itemName = (item: Item) => (item.kind === "class" ? className(item.name) : studentName(item.name));
  const length = (m: number) => lengthLabel(t, m);
  // Why a lesson didn't fit, and which lessons took its times.
  const reasonText = (item: Item, reason: Reason) => {
    const why = t(`reasons.${reason.code}`, { kind: item.kind, length: item.length });
    return reason.blockers.length ? `${why} ${t("reasons.blockers", { names: list(reason.blockers.map(itemName)) })}` : why;
  };
  const open = useMemo(() => openCells(plan), [plan]);
  const students = plan.students;
  const availOf = useMemo(() => new Map(students.map((s) => [s.id, cellsOf(s.avail)])), [students]);
  // Students' days are the days you teach; other days don't matter to the plan.
  const tableDays = useMemo(() => {
    const d = Array.from(new Set(plan.teaching.map((t) => t.day))).sort((a, b) => a - b);
    return d.length ? d : [0, 1, 2, 3, 4, 5, 6];
  }, [plan.teaching]);

  // What the time bars show: the teaching hours for students and breaks
  // (on the hour, 8 AM to 9 PM if none yet), most of the day for teaching.
  const teachBounds = useMemo(() => {
    if (!plan.teaching.length) return { start: 8 * 4, end: 21 * 4 };
    return {
      start: Math.floor(Math.min(...plan.teaching.map((t) => t.start)) / 4) * 4,
      end: Math.ceil(Math.max(...plan.teaching.map((t) => t.end)) / 4) * 4,
    };
  }, [plan.teaching]);
  const rangesOn = (slots: Slot[], day: number) => mergeRanges(slots.filter((x) => x.day === day).map(({ start, end }) => ({ start, end })));
  const openOn = useMemo(() => {
    const runs = toRanges(Array.from(open));
    return (day: number) => runs.filter((r) => r.day === day).map(({ start, end }) => ({ start, end }));
  }, [open]);

  // Students
  const setStudent = (id: string, patch: Partial<Student>) =>
    update((p) => ({ ...p, students: p.students.map((s) => (s.id === id ? { ...s, ...patch } : s)) }));
  // Works from the latest plan, so copying to several days in a row keeps every copy.
  const setStudentDay = (id: string, day: number, ranges: Ranges) =>
    update((p) => ({ ...p, students: p.students.map((s) => (s.id === id ? { ...s, avail: withDay(s.avail, day, ranges) } : s)) }));
  const clearFilters = () => {
    setQuery("");
    setMissingOnly(null);
  };
  // New students start with no free times, so a made-up time can't slip into the plan.
  const addNamed = (names: string[], lessons: Lessons, length: number, classId = "") => {
    const added = names.map((name): Student => ({ id: newId(), name, lessons, length, avail: [] }));
    const ids = added.map((a) => a.id);
    update((p) => ({
      ...p,
      students: [...p.students, ...added],
      groups:
        classId && lessons !== "private"
          ? p.groups.map((g) => (g.id === classId ? { ...g, members: [...g.members, ...ids] } : g))
          : p.groups,
    }));
    clearFilters();
    return added;
  };
  // A new row starts like the one above it: same kind of lessons, same length.
  const addFromNewRow = () => {
    const name = newName.trim();
    if (!name) return;
    const last = students[students.length - 1];
    addNamed([name], last?.lessons ?? "private", last?.length || 30);
    setNewName("");
  };
  // Private only takes a student out of their classes, so the table and the
  // class cards never disagree about who's in a class.
  const setLessons = (id: string, lessons: Lessons) =>
    update((p) => ({
      ...p,
      students: p.students.map((s) => (s.id === id ? { ...s, lessons } : s)),
      groups: lessons === "private" ? p.groups.map((g) => ({ ...g, members: g.members.filter((m) => m !== id) })) : p.groups,
    }));
  // Move a student from one class to another, or into a new class.
  const putInClass = (id: string, from: string | undefined, to: string) => {
    const fresh: Group | null = to === "new" ? { id: newId(), name: "", length: 60, members: [id] } : null;
    update((p) => {
      let groups = p.groups.map((g) => (g.id === from ? { ...g, members: g.members.filter((m) => m !== id) } : g));
      if (fresh) groups = [...groups, fresh];
      else if (to) groups = groups.map((g) => (g.id === to && !g.members.includes(id) ? { ...g, members: [...g.members, id] } : g));
      return { ...p, groups };
    });
    if (fresh) setFocusId(fresh.id);
  };
  // Adding someone to a class from its card: a private-only student now does both.
  const addToClass = (groupId: string, id: string) =>
    update((p) => ({
      ...p,
      students: p.students.map((s) => (s.id === id && s.lessons === "private" ? { ...s, lessons: "both" } : s)),
      groups: p.groups.map((g) => (g.id === groupId && !g.members.includes(id) ? { ...g, members: [...g.members, id] } : g)),
    }));
  const goToNewRow = () => {
    clearFilters();
    newNameRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    newNameRef.current?.focus({ preventScroll: true });
  };
  // One name per line. A row pasted from a spreadsheet keeps its first column.
  const bulkNames = bulkText
    .split(/\r?\n/)
    .map((line) => line.split("\t")[0].trim())
    .filter(Boolean);
  const addSeveral = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bulkNames.length) return;
    const added = addNamed(bulkNames, bulkLessons, bulkLength, bulkClass);
    setBulkText("");
    setBulkOpen(false);
    setStudentsNote(t("students.added", { count: added.length }));
  };
  const removeStudent = (id: string) =>
    update((p) => ({
      ...p,
      students: p.students.filter((s) => s.id !== id),
      groups: p.groups.map((g) => ({ ...g, members: g.members.filter((m) => m !== id) })),
    }));
  const missing = students.filter((s) => !s.avail.length);
  const q = query.trim().toLowerCase();
  const visibleStudents = students.filter((s) => (!q || s.name.toLowerCase().includes(q)) && (!missingOnly || missingOnly.has(s.id)));

  // Classes
  const setGroup = (id: string, patch: Partial<Group>) =>
    update((p) => ({ ...p, groups: p.groups.map((g) => (g.id === id ? { ...g, ...patch } : g)) }));
  const addGroup = () => {
    const g: Group = { id: newId(), name: "", length: 60, members: [] };
    update((p) => ({ ...p, groups: [...p.groups, g] }));
    setFocusId(g.id);
  };
  // When everyone in a class is free during the teaching hours.
  const commonTime = (g: Group) =>
    g.members.length ? Array.from(open).filter((c) => g.members.every((id) => availOf.get(id)?.has(c))) : null;

  // Readiness
  const inAClass = new Set(plan.groups.flatMap((g) => g.members));
  // Set to Class or Both, but no class has them yet.
  const noClass = students.filter((s) => s.lessons !== "private" && !inAClass.has(s.id));
  const lessonCount =
    students.filter((s) => s.lessons !== "class").length +
    plan.groups.filter((g) => g.members.some((id) => students.find((s) => s.id === id)?.lessons !== "private")).length;
  const noTimes = missing;
  const planKey = JSON.stringify(plan);
  const stale = !!result && result.for !== planKey;

  const make = async () => {
    setWorking(true);
    try {
      const r = await planSchedule(plan);
      setResult({ r, for: planKey });
      // Sizes only, never names or times: enough to see how big the studios
      // using it are, and how often everyone fits.
      track("planner-make", {
        students: students.length,
        classes: plan.groups.length,
        placed: r.got,
        wanted: r.wanted,
        everyone: r.got === r.wanted,
      });
      requestAnimationFrame(() => resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
    } finally {
      setWorking(false);
    }
  };

  const [copied, setCopied] = useState(false);
  const flash = (msg: string, ok = false) => {
    setStatus(msg);
    setCopied(ok);
    window.setTimeout(() => {
      setStatus("");
      setCopied(false);
    }, 2500);
  };
  const copy = async () => {
    if (!result) return;
    track("planner-copy");
    try {
      const text: ExportText = {
        title: t("export.title"),
        notScheduled: t("export.notScheduled"),
        madeWith: t("export.madeWith", { url: `https://musios.io${locale === "en" ? "" : `/${locale}`}/lesson-schedule-planner` }),
        breakLabel: t("break"),
        classLine: (name, present, absent) =>
          t("export.classLine", { name, present: present.join(", "), absent: absent.join(", "), hasAbsent: absent.length ? "yes" : "no" }),
        itemName,
        studentName,
        reason: reasonText,
      };
      await navigator.clipboard.writeText(resultToText(plan, result.r, text, locale));
      flash(t("result.copied"), true);
    } catch {
      flash(t("result.copyBlocked"));
    }
  };

  const hasData = plan.teaching.length > 0 || students.length > 0 || plan.groups.length > 0;
  const loadExample = () => {
    if (hasData && !window.confirm(t("tools.confirmExample"))) return;
    update(() => ({ ...examplePlan({ beginners: t("example.beginners"), band: t("example.band") }), clock24 }));
    track("planner-example");
    setResult(null);
    setVersion((v) => v + 1);
  };
  const startOver = () => {
    if (!window.confirm(t("tools.confirmStartOver"))) return;
    update(() => ({ ...EMPTY_PLAN, clock24 }));
    setResult(null);
    setVersion((v) => v + 1);
  };

  // Students counted twice in the result: private lessons and a class.
  const twoEach = students.filter((s) => s.lessons === "both" && plan.groups.some((g) => g.members.includes(s.id))).length;

  // Who didn't get a time they're free: lessons that couldn't be placed, and
  // class members who can't make the time their class got.
  const names = new Map(students.map((s) => [s.id, studentName(s.name)]));
  const misses = result
    ? [
        ...result.r.unplaced.map((u) => ({
          key: u.item.key,
          who: itemName(u.item),
          what: u.item.kind === "class" ? t("misses.classNotScheduled") : t("misses.noLesson", { length: length(u.item.length) }),
          why: reasonText(u.item, u.reason),
          free: u.item.kind === "private" ? describeCells(Array.from(availOf.get(u.item.studentIds[0]) ?? []), clock24, locale) : "",
        })),
        ...result.r.placements.flatMap((p) =>
          p.absent.map((id) => ({
            key: `${p.item.key}-${id}`,
            who: names.get(id) ?? t("unnamedStudent"),
            what: t("misses.cantMake", { name: itemName(p.item) }),
            why: t("misses.classMeets", { day: dayInSentence(p.day), time: formatRange(p.start, p.end, clock24) }),
            free: describeCells(Array.from(availOf.get(id) ?? []), clock24, locale),
          }))
        ),
        ...noClass.map((st) => ({
          key: `noclass-${st.id}`,
          who: studentName(st.name),
          what: t("misses.notInClass"),
          why: t("misses.noClassWhy", { choice: t(`lessons.${st.lessons}`) }),
          free: "",
        })),
      ]
    : [];

  return (
    <div>
      {/* Tools */}
      <div className="mb-10 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 print:hidden">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
          <button type="button" onClick={loadExample} className="font-semibold text-brand underline-offset-4 hover:underline">
            {t("tools.example")}
          </button>
          {hasData && (
            <button type="button" onClick={startOver} className="font-medium text-slate-500 underline-offset-4 hover:text-red-600 hover:underline">
              {t("tools.startOver")}
            </button>
          )}
        </div>
        <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-600">
          <input type="checkbox" className="h-4 w-4 accent-brand" checked={clock24} onChange={(e) => update((p) => ({ ...p, clock24: e.target.checked }))} />
          {t("tools.clock24")}
        </label>
      </div>

      <div key={version} className="space-y-14 print:hidden">
        {/* 1. Teaching hours */}
        <section aria-labelledby="hours-title">
          <StepHeading n={1} icon={MdSchedule} id="hours-title" title={t("hours.title")}>
            {t("hours.lead")}
          </StepHeading>
          <div className={`${tableWrap} mt-5`}>
            {/* Each day keeps about 7.5rem, so a time never gets cut off; the table scrolls instead. */}
            <table className="w-full border-collapse" style={{ minWidth: "61rem" }}>
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50">
                  <th scope="col" className={`${headCell} sticky left-0 z-10 w-32 bg-slate-50 pl-4 sm:w-36`}>
                    <span className="sr-only">{t("hours.row")}</span>
                  </th>
                  {[0, 1, 2, 3, 4, 5, 6].map((d) => (
                    <th key={d} scope="col" className={headCell}>
                      <abbr title={day(d)} className="no-underline">
                        {dayShort(d)}
                      </abbr>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(
                  [
                    ["teaching", t("hours.teaching")],
                    ["breaks", t("hours.breaks")],
                  ] as const
                ).map(([key, title], row) => (
                  <tr key={key}>
                    <th scope="row" className="sticky left-0 z-10 bg-white py-1.5 pl-4 pr-2 text-left text-sm font-semibold text-ink">
                      <span className="flex items-center gap-2">
                        {key === "breaks" ? (
                          <span className="h-3 w-3 shrink-0 rounded-sm" style={BREAK_LOOK} aria-hidden />
                        ) : (
                          <span className="h-3 w-3 shrink-0 rounded-sm bg-indigo-500" aria-hidden />
                        )}
                        {title}
                      </span>
                    </th>
                    {[0, 1, 2, 3, 4, 5, 6].map((d) => (
                      <td key={d} className="px-1 py-1.5">
                        <DayTimes
                          cell={`t:${row}:${d}`}
                          label={t("cellLabel", { row: title, day: day(d) })}
                          title={t("pickerTitle", { row: title, day: day(d) })}
                          day={d}
                          ranges={rangesOn(plan[key], d)}
                          clock24={clock24}
                          tone={key === "breaks" ? "break" : "teaching"}
                          bounds={key === "breaks" ? teachBounds : { start: 6 * 4, end: 22 * 4 }}
                          backdrop={key === "breaks" ? rangesOn(plan.teaching, d) : []}
                          copyDays={[0, 1, 2, 3, 4, 5, 6]}
                          onChange={(r) => update((p) => ({ ...p, [key]: withDay(p[key], d, r) }))}
                          onCopy={(d2, r) => update((p) => ({ ...p, [key]: withDay(p[key], d2, r) }))}
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {!plan.teaching.length && <p className="mt-2 text-sm text-amber-700">{t("hours.none")}</p>}
        </section>

        {/* 2. Students */}
        <section aria-labelledby="students-title">
          <StepHeading
            n={2}
            icon={MdPerson}
            id="students-title"
            title={t("students.title", { count: students.length })}
            action={
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => setBulkOpen((o) => !o)} className={btnQuiet} aria-expanded={bulkOpen} aria-controls="bulk-add">
                  {t("students.addSeveral")}
                </button>
                <button type="button" onClick={goToNewRow} className={`${btn} bg-brand text-white hover:bg-brand-dark`}>
                  <MdAdd className="h-5 w-5" aria-hidden /> {t("students.add")}
                </button>
              </div>
            }
          >
            {t("students.lead", { teaching: plan.teaching.length > 0 ? "yes" : "no" })}
          </StepHeading>

          {bulkOpen && (
            <form id="bulk-add" onSubmit={addSeveral} className="mt-5 rounded-2xl border border-brand/20 bg-brand-soft/60 p-4 sm:p-5">
              <label htmlFor="bulk-names" className="font-semibold text-ink">
                {t("bulk.label")}
              </label>
              <p className="mt-0.5 text-sm text-slate-600">{t("bulk.hint")}</p>
              <textarea
                id="bulk-names"
                rows={6}
                autoFocus
                value={bulkText}
                onChange={(e) => setBulkText(e.target.value)}
                placeholder={t("bulk.placeholder")}
                className="mt-3 w-full max-w-xl rounded-lg border border-slate-300 bg-white px-3 py-2 text-[15px] text-ink placeholder:text-slate-400 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
              />
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <LessonsSwitch value={bulkLessons} label={t("bulk.lessons")} onChange={setBulkLessons} />
                {bulkLessons !== "class" && (
                  <label className="flex items-center gap-2 text-sm text-slate-700">
                    {t("bulk.privateLesson")}
                    <select className={fieldCls} value={bulkLength} onChange={(e) => setBulkLength(Number(e.target.value))}>
                      {LENGTHS.map((m) => (
                        <option key={m} value={m}>
                          {length(m)}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
                {bulkLessons !== "private" && plan.groups.length > 0 && (
                  <label className="flex items-center gap-2 text-sm text-slate-700">
                    {t("bulk.class")}
                    <select className={fieldCls} value={bulkClass} onChange={(e) => setBulkClass(e.target.value)}>
                      <option value="">{t("bulk.chooseLater")}</option>
                      {plan.groups.map((g) => (
                        <option key={g.id} value={g.id}>
                          {className(g.name)}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
                <button type="submit" disabled={!bulkNames.length} className={`${btn} bg-brand py-2 text-white hover:bg-brand-dark`}>
                  {t("bulk.submit", { count: bulkNames.length })}
                </button>
                <button type="button" onClick={() => setBulkOpen(false)} className="text-sm font-medium text-slate-500 hover:text-ink">
                  {t("bulk.cancel")}
                </button>
              </div>
            </form>
          )}
          {studentsNote && (
            <p className="mt-4 text-sm text-slate-600" aria-live="polite">
              {studentsNote}
            </p>
          )}

          {students.length > 6 && (
            <div className="mt-5 flex flex-wrap items-center gap-2">
              <label htmlFor="find-student" className="sr-only">
                {t("find.label")}
              </label>
              <input
                id="find-student"
                type="search"
                placeholder={t("find.label")}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full max-w-xs rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-ink placeholder:text-slate-400 focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
              />
              {(missing.length > 0 || missingOnly) && (
                <button
                  type="button"
                  aria-pressed={!!missingOnly}
                  onClick={() => setMissingOnly((cur) => (cur ? null : new Set(missing.map((x) => x.id))))}
                  className={`rounded-full border px-3 py-1 text-sm font-medium transition-colors ${
                    missingOnly ? "border-amber-500 bg-amber-500 text-white" : "border-amber-300 bg-amber-50 text-amber-900 hover:border-amber-500"
                  }`}
                >
                  {missingOnly ? t("find.showingMissing") : t("find.missing", { count: missing.length })}
                </button>
              )}
              {(query || missingOnly) && (
                <span className="text-sm text-slate-500">
                  {t("find.showing", { shown: visibleStudents.length, total: students.length })}{" "}
                  <button type="button" onClick={clearFilters} className="font-medium text-brand hover:underline">
                    {t("find.showAll")}
                  </button>
                </span>
              )}
            </div>
          )}

          <div className={`${tableWrap} mt-4`}>
            <table className="w-full border-collapse" style={{ minWidth: `${32.5 + tableDays.length * 7.5}rem` }}>
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50">
                  <th scope="col" className={`${headCell} sticky left-0 z-10 w-32 bg-slate-50 pl-4 sm:w-40`}>
                    {t("table.student")}
                  </th>
                  <th scope="col" className={`${headCell} w-[9.5rem]`}>
                    {t("table.lessons")}
                  </th>
                  <th scope="col" className={`${headCell} w-[10.5rem]`}>
                    {t("table.lengthClass")}
                  </th>
                  {tableDays.map((d) => (
                    <th key={d} scope="col" className={headCell}>
                      <abbr title={day(d)} className="no-underline">
                        {dayShort(d)}
                      </abbr>
                    </th>
                  ))}
                  <th scope="col" className="w-10">
                    <span className="sr-only">{t("table.remove")}</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visibleStudents.map((s, row) => {
                  const label = s.name || t("table.newStudent");
                  const inClasses = plan.groups.filter((g) => g.members.includes(s.id));
                  const none = !s.avail.length;
                  return (
                    <tr key={s.id} className="group/row">
                      <th
                        scope="row"
                        className={`sticky left-0 z-10 bg-white py-1 pl-3 pr-1 text-left align-top font-normal group-hover/row:bg-slate-50/80 ${
                          none ? "border-l-4 border-amber-400" : "border-l-4 border-transparent"
                        }`}
                      >
                        <input
                          aria-label={t("table.name")}
                          value={s.name}
                          placeholder={t("table.namePlaceholder")}
                          onChange={(e) => setStudent(s.id, { name: e.target.value })}
                          className={`${cellInput} border-transparent bg-transparent font-semibold hover:border-slate-200 focus:border-brand focus:bg-white focus:ring-brand/20`}
                        />
                        {none && <span className="sr-only">{t("table.noTimes")}</span>}
                      </th>
                      <td className="px-1 py-1.5 align-top">
                        <LessonsSwitch value={s.lessons} label={t("table.lessonsFor", { name: label })} onChange={(v) => setLessons(s.id, v)} />
                      </td>
                      <td className="px-1 py-1.5 align-top">
                        <div className="flex flex-col gap-1">
                          {s.lessons !== "class" && (
                            <select
                              aria-label={t("table.lengthFor", { name: label })}
                              className={`${smallSelect} border-slate-200 bg-white`}
                              value={s.length}
                              onChange={(e) => setStudent(s.id, { length: Number(e.target.value) })}
                            >
                              {LENGTHS.map((m) => (
                                <option key={m} value={m}>
                                  {length(m)}
                                </option>
                              ))}
                            </select>
                          )}
                          {s.lessons !== "private" && (
                            <>
                              <select
                                aria-label={t("table.classFor", { name: label })}
                                className={`${smallSelect} ${
                                  inClasses.length ? "border-violet-300 bg-violet-50 font-medium text-violet-900" : "border-amber-400 bg-amber-50 text-amber-900"
                                }`}
                                value={inClasses[0]?.id ?? ""}
                                onChange={(e) => putInClass(s.id, inClasses[0]?.id, e.target.value)}
                              >
                                {!inClasses.length && <option value="">{t("table.chooseClass")}</option>}
                                {plan.groups.map((g) => (
                                  <option key={g.id} value={g.id}>
                                    {className(g.name)}
                                  </option>
                                ))}
                                <option value="new">{t("table.newClass")}</option>
                              </select>
                              {inClasses.length > 1 && (
                                <span className="px-1 text-[11px] text-violet-800">
                                  {t("table.alsoIn", { names: list(inClasses.slice(1).map((g) => className(g.name))) })}
                                </span>
                              )}
                            </>
                          )}
                        </div>
                      </td>
                      {tableDays.map((d, col) => (
                        <td key={d} className="px-1 py-1 align-top">
                          <DayTimes
                            cell={`s:${row}:${col}`}
                            label={t("table.freeOn", { name: label, day: dayInSentence(d) })}
                            title={t("pickerTitle", { row: label, day: day(d) })}
                            day={d}
                            ranges={rangesOn(s.avail, d)}
                            clock24={clock24}
                            tone="student"
                            bounds={teachBounds}
                            backdrop={openOn(d)}
                            fill={{ label: t("table.whenever"), ranges: openOn(d) }}
                            copyDays={tableDays}
                            onChange={(r) => setStudentDay(s.id, d, r)}
                            onCopy={(d2, r) => setStudentDay(s.id, d2, r)}
                          />
                        </td>
                      ))}
                      <td className="px-1 py-1 align-top">
                        <button
                          type="button"
                          onClick={() => removeStudent(s.id)}
                          className="grid h-8 w-8 place-items-center rounded-lg text-slate-300 hover:bg-slate-100 hover:text-red-600 group-hover/row:text-slate-400"
                          aria-label={t("table.removeStudent", { name: label })}
                        >
                          <MdClose className="h-4 w-4" aria-hidden />
                        </button>
                      </td>
                    </tr>
                  );
                })}
                <tr className="bg-slate-50/60">
                  <th scope="row" className="sticky left-0 z-10 bg-slate-50 py-1.5 pl-4 pr-1 text-left font-normal">
                    <input
                      ref={newNameRef}
                      aria-label={t("table.newName")}
                      placeholder={t("table.newStudent")}
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          addFromNewRow();
                        }
                      }}
                      onBlur={addFromNewRow}
                      className={`${cellInput} border-dashed border-slate-300 bg-white focus:border-brand focus:ring-brand/20`}
                    />
                  </th>
                  <td colSpan={tableDays.length + 3} className="px-2 py-1.5 text-xs text-slate-500">
                    {t("table.newHint")}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          {(query || missingOnly) && !visibleStudents.length && <p className="mt-3 text-sm text-slate-500">{t("find.none")}</p>}
          <p className="mt-2 text-xs text-slate-500">
            <span className="sm:hidden">{t("table.scroll")} </span>
            {t("table.keys", { example })}
          </p>
        </section>

        {/* 3. Classes */}
        <section aria-labelledby="classes-title">
          <StepHeading
            n={3}
            icon={MdGroups}
            id="classes-title"
            title={t("classes.title", { count: plan.groups.length })}
            action={
              <button type="button" onClick={addGroup} className={btnQuiet}>
                <MdAdd className="h-5 w-5" aria-hidden /> {t("classes.add")}
              </button>
            }
          >
            {t("classes.lead", { class: t("lessons.class"), both: t("lessons.both") })}
          </StepHeading>
          {plan.groups.length > 0 && (
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              {plan.groups.map((g) => {
                const common = commonTime(g);
                return (
                  <article key={g.id} className={`${card} border-violet-200`} aria-label={g.name || t("classes.new")}>
                    <div className="flex items-start gap-2">
                      <input
                        className={nameCls}
                        placeholder={t("classes.name")}
                        aria-label={t("classes.name")}
                        value={g.name}
                        autoFocus={focusId === g.id}
                        onChange={(e) => setGroup(g.id, { name: e.target.value })}
                      />
                      <button
                        type="button"
                        onClick={() => update((p) => ({ ...p, groups: p.groups.filter((x) => x.id !== g.id) }))}
                        className={removeBtn}
                        aria-label={t("classes.remove", { name: g.name, named: g.name ? "yes" : "no" })}
                      >
                        <MdClose className="h-5 w-5" aria-hidden />
                      </button>
                    </div>
                    <label className="mt-2 flex items-center gap-2 px-2 text-sm text-slate-600">
                      {t("classes.length")}
                      <select className={fieldCls} value={g.length} onChange={(e) => setGroup(g.id, { length: Number(e.target.value) })}>
                        {LENGTHS.map((m) => (
                          <option key={m} value={m}>
                            {length(m)}
                          </option>
                        ))}
                      </select>
                    </label>
                    <fieldset className="mt-4 border-t border-slate-100 px-2 pt-3">
                      <legend className="text-xs font-semibold uppercase tracking-[0.08em] text-slate-500">{t("classes.members")}</legend>
                      {g.members.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {g.members.map((id) => (
                            <span key={id} className="inline-flex items-center gap-1 rounded-full bg-violet-600 py-0.5 pl-2.5 pr-1 text-sm font-medium text-white">
                              {names.get(id) ?? t("unnamedStudent")}
                              <button
                                type="button"
                                onClick={() => setGroup(g.id, { members: g.members.filter((m) => m !== id) })}
                                className="grid h-5 w-5 place-items-center rounded-full hover:bg-white/20"
                                aria-label={t("classes.takeOut", { student: names.get(id) ?? t("unnamedStudent"), class: className(g.name) })}
                              >
                                <MdClose className="h-3.5 w-3.5" aria-hidden />
                              </button>
                            </span>
                          ))}
                        </div>
                      )}
                      {students.some((s) => !g.members.includes(s.id)) ? (
                        <select
                          aria-label={t("classes.addTo", { class: className(g.name) })}
                          className={`${fieldCls} mt-2 w-full max-w-xs`}
                          value=""
                          onChange={(e) => e.target.value && addToClass(g.id, e.target.value)}
                        >
                          <option value="">{t("classes.addStudent")}</option>
                          {students
                            .filter((s) => !g.members.includes(s.id))
                            .slice()
                            .sort((x, y) => (x.name || "~").localeCompare(y.name || "~", locale))
                            .map((s) => (
                              <option key={s.id} value={s.id}>
                                {studentName(s.name)}
                              </option>
                            ))}
                        </select>
                      ) : (
                        !students.length && <p className="mt-2 text-sm text-slate-500">{t("classes.addFirst")}</p>
                      )}
                    </fieldset>
                    {common && (
                      <p className={`mt-3 px-2 text-sm ${common.length ? "text-slate-600" : "text-amber-700"}`}>
                        {common.length
                          ? t("classes.everyoneFree", { times: describeCells(common, clock24, locale) })
                          : t("classes.noCommon")}
                      </p>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Make it */}
      <div className="mt-12 flex flex-col items-start gap-4 rounded-2xl bg-ink p-5 text-white sm:flex-row sm:items-center sm:justify-between sm:p-6 print:hidden">
        <div>
          <p className="text-lg font-bold">
            {lessonCount ? t("make.count", { count: lessonCount }) : t("make.empty")}
          </p>
          <p className="mt-1 text-sm text-indigo-100/80">
            {!open.size
              ? t("make.noHours")
              : noClass.length
                ? t("make.noClass", { count: noClass.length, names: list(noClass.map((s) => studentName(s.name))), class: t("lessons.class"), both: t("lessons.both") })
              : noTimes.length
                ? t("make.noTimes", { count: noTimes.length, names: list(noTimes.map((s) => studentName(s.name))) })
                : t("make.ready")}
          </p>
        </div>
        <button type="button" onClick={make} disabled={working || !open.size || !lessonCount} className={`${btn} shrink-0 bg-white px-5 py-3 text-base text-brand hover:bg-indigo-50`}>
          <MdAutoAwesome className="h-5 w-5" aria-hidden />
          {working ? t("make.working") : result ? t("make.again") : t("make.button")}
        </button>
      </div>

      {result && (
        <div ref={resultRef} className="mt-8 scroll-mt-24" aria-live="polite">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_30px_60px_-40px_rgba(0,30,128,0.35)] sm:p-8 print:border-0 print:p-0 print:shadow-none">
            {stale && (
              <p className="mb-5 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-900 print:hidden">
                {t("result.stale")}
              </p>
            )}
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h3 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">{t("result.title")}</h3>
                {/* It counts places, not people: a student who takes private
                    lessons and a class has two, so "students" would add up wrong. */}
                <p className="mt-2 text-lg text-ink">
                  {t.rich("result.score", {
                    got: result.r.got,
                    wanted: result.r.wanted,
                    b: (chunks) => <strong className="tabular-nums">{chunks}</strong>,
                  })}
                </p>
                <p className="mt-1 max-w-2xl text-[15px] text-slate-600 [text-wrap:pretty]">
                  {twoEach > 0 && `${t("result.twoEach")} `}
                  {result.r.got === result.r.wanted
                    ? t("result.everyone")
                    : result.r.proven
                      ? t("result.proven")
                      : t("result.notProven")}
                </p>
              </div>
              <div className="flex flex-wrap gap-2 print:hidden">
                <button type="button" onClick={copy} className={`${btn} bg-brand text-white hover:bg-brand-dark`}>
                  {copied ? <FaCheck aria-hidden /> : <FaRegCopy aria-hidden />} {t("result.copy")}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    track("planner-print");
                    window.print();
                  }}
                  className={btnQuiet}
                >
                  <FaPrint aria-hidden /> {t("result.print")}
                </button>
              </div>
            </div>
            {status && (
              <p className="mt-3 text-sm text-slate-500 print:hidden" aria-live="polite">
                {status}
              </p>
            )}

            {result.r.placements.length > 0 && (
              <div className="mt-8">
                <p className="mb-2 text-sm text-slate-500 sm:hidden print:hidden">{t("result.scroll")}</p>
                <ResultWeek plan={plan} result={result.r} />
                <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-slate-600">
                  <span className="inline-flex items-center gap-2">
                    <span className="h-3 w-3 rounded-sm bg-gradient-to-br from-brand to-indigo-600" /> {t("result.legend.private")}
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <span className="h-3 w-3 rounded-sm bg-gradient-to-br from-violet-600 to-indigo-700" /> {t("result.legend.class")}
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <span className="h-3 w-3 rounded-sm border border-slate-200 bg-white" /> {t("result.legend.free")}
                  </span>
                  {plan.breaks.length > 0 && (
                    <span className="inline-flex items-center gap-2">
                      <span className="h-3 w-3 rounded-sm" style={BREAK_LOOK} /> {t("break")}
                    </span>
                  )}
                </p>
              </div>
            )}

            <div className="mt-8 break-inside-avoid">
              <h4 className="text-lg font-bold text-ink">{t("result.missesTitle", { count: misses.length })}</h4>
              {misses.length ? (
                <ul className="mt-3 grid gap-3 md:grid-cols-2">
                  {misses.map((m) => (
                    <li key={m.key} className="rounded-xl border border-amber-200 bg-amber-50/60 p-4">
                      <p className="font-bold text-amber-950">{m.who}</p>
                      <p className="text-sm font-semibold text-amber-800">{m.what}</p>
                      <p className="mt-1.5 text-sm text-amber-950">{m.why}</p>
                      {m.free && <p className="mt-1.5 text-sm text-amber-900/80">{t("result.free", { times: m.free })}</p>}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-[15px] text-slate-600">{t("result.nobody")}</p>
              )}
            </div>

            <div className="mt-10">
              <SignupNudge title={t("nudge.title")} from="planner-result">
                {t("nudge.body")}
              </SignupNudge>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
