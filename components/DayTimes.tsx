"use client";

// One day's times in the planner's tables, and the picker that edits them.
//
// The cell shows each time as a pill ("1–3 PM", "5–7 PM"). Clicking it opens
// a picker with a time bar for that day: drag across the bar to add a time,
// click a time to remove it. Every drag adds another one, so several times on
// one day are just several drags. Typing still works for people who prefer
// it: start typing on a cell, or use the box in the picker.
//
// From the keyboard, arrow keys move between cells; typing opens the picker
// with what you typed; Enter saves and moves down, Tab saves and moves right.

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { MdClose } from "react-icons/md";
import { useLocale, useTranslations } from "next-intl";
import { dayName, formatTime, parseTimeRanges, shortRange } from "@/lib/schedulePlanner";

export type Range = { start: number; end: number };

/** Sorted, with overlapping or touching times joined into one. */
export function mergeRanges(ranges: Range[]): Range[] {
  const sorted = ranges.filter((r) => r.end > r.start).sort((a, b) => a.start - b.start);
  const out: Range[] = [];
  for (const r of sorted) {
    const last = out[out.length - 1];
    if (last && r.start <= last.end) last.end = Math.max(last.end, r.end);
    else out.push({ ...r });
  }
  return out;
}

const TONES = {
  teaching: { pill: "bg-indigo-50 text-indigo-800", bar: "bg-indigo-500", preview: "bg-indigo-400/60" },
  break: { pill: "bg-amber-50 text-amber-900", bar: "bg-amber-500", preview: "bg-amber-400/60" },
  student: { pill: "bg-brand-soft text-brand", bar: "bg-brand", preview: "bg-brand/50" },
} as const;

type Tone = keyof typeof TONES;

const moveFocus = (cell: string, dRow: number, dCol: number) => {
  const [g, r, c] = cell.split(":");
  document.querySelector<HTMLButtonElement>(`[data-cell="${g}:${Number(r) + dRow}:${Number(c) + dCol}"]`)?.focus();
};

export default function DayTimes({
  cell,
  label,
  title,
  day,
  ranges,
  clock24,
  tone,
  bounds,
  backdrop = [],
  fill,
  copyDays = [],
  onChange,
  onCopy,
}: {
  /** "group:row:column", for moving between cells with the keyboard. */
  cell: string;
  /** For screen readers, e.g. "Emma, free on Monday". */
  label: string;
  /** The picker's heading, e.g. "Emma · Monday". */
  title: string;
  day: number;
  ranges: Range[];
  clock24: boolean;
  tone: Tone;
  /** The stretch of the day the time bar shows, in quarter-hours. */
  bounds: Range;
  /** Shaded on the bar: the teaching hours, for a student's day. */
  backdrop?: Range[];
  /** A one-tap fill, e.g. "Whenever I teach". */
  fill?: { label: string; ranges: Range[] };
  /** Other days the same times can be copied to. */
  copyDays?: number[];
  onChange: (ranges: Range[]) => void;
  onCopy?: (day: number, ranges: Range[]) => void;
}) {
  const tr = useTranslations("DayTimes");
  const [open, setOpen] = useState<{ typed: string } | null>(null);
  const button = useRef<HTMLButtonElement>(null);
  const t = TONES[tone];
  const text = ranges.map((r) => shortRange(r.start, r.end, clock24)).join(", ");

  return (
    <>
      <button
        ref={button}
        type="button"
        data-cell={cell}
        aria-label={tr("cell", { label, times: text || tr("noTimes") })}
        aria-haspopup="dialog"
        aria-expanded={!!open}
        onClick={() => setOpen({ typed: "" })}
        onKeyDown={(e) => {
          const arrows: Record<string, [number, number]> = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };
          if (arrows[e.key]) {
            e.preventDefault();
            moveFocus(cell, ...arrows[e.key]);
          } else if (/^[0-9]$/.test(e.key) && !e.metaKey && !e.ctrlKey) {
            // Start typing on a cell and the picker opens with what you typed.
            e.preventDefault();
            setOpen({ typed: e.key });
          } else if (e.key === "Backspace" || e.key === "Delete") {
            e.preventDefault();
            onChange([]);
          }
        }}
        className={`flex min-h-[2.25rem] w-full flex-wrap content-center items-center gap-1 rounded-md border px-1.5 py-1 text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 ${
          open ? "border-brand bg-white" : "border-transparent hover:border-slate-200 hover:bg-white"
        }`}
      >
        {ranges.length ? (
          ranges.map((r) => (
            <span key={r.start} className={`whitespace-nowrap rounded px-1.5 py-0.5 text-[12px] font-medium tabular-nums ${t.pill}`}>
              {shortRange(r.start, r.end, clock24)}
            </span>
          ))
        ) : (
          <span className="px-1 text-sm text-slate-300" aria-hidden>
            +
          </span>
        )}
      </button>
      {open && (
        <Picker
          anchor={button}
          title={title}
          day={day}
          ranges={ranges}
          clock24={clock24}
          tone={tone}
          bounds={bounds}
          backdrop={backdrop}
          fill={fill}
          copyDays={copyDays}
          typed={open.typed}
          onChange={onChange}
          onCopy={onCopy}
          onClose={(then) => {
            setOpen(null);
            if (then) moveFocus(cell, then[0], then[1]);
            else button.current?.focus();
          }}
        />
      )}
    </>
  );
}

function Picker({
  anchor,
  title,
  day,
  ranges,
  clock24,
  tone,
  bounds: given,
  backdrop,
  fill,
  copyDays,
  typed,
  onChange,
  onCopy,
  onClose,
}: {
  anchor: React.RefObject<HTMLButtonElement>;
  title: string;
  day: number;
  ranges: Range[];
  clock24: boolean;
  tone: Tone;
  bounds: Range;
  backdrop: Range[];
  fill?: { label: string; ranges: Range[] };
  copyDays: number[];
  typed: string;
  onChange: (ranges: Range[]) => void;
  onCopy?: (day: number, ranges: Range[]) => void;
  /** Where focus goes next: [rows down, columns right], or back to the cell. */
  onClose: (then?: [number, number]) => void;
}) {
  const t = TONES[tone];
  const tr = useTranslations("DayTimes");
  const locale = useLocale();
  // Typing examples in the clock the planner is showing.
  const example = clock24 ? "13-15, 17-19" : "1-3pm, 5-7pm";
  const panel = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  // Placed from the very first render: a hidden picker couldn't take focus,
  // and the first keys typed on a cell would be lost.
  // On a phone it's a sheet along the bottom of the screen. Elsewhere it sits
  // under the cell, or above it, or (when neither fits) as low as it can
  // while staying on screen, scrolling inside if it must.
  const placeFor = (height: number) => {
    const vh = window.innerHeight;
    if (window.innerWidth < 640) return { sheet: true, top: 0, left: 0, width: 0, maxHeight: vh };
    const r = anchor.current?.getBoundingClientRect();
    const width = Math.min(380, window.innerWidth - 16);
    if (!r) return { sheet: false, top: 8, left: 8, width, maxHeight: vh - 16 };
    const h = Math.min(height, vh - 16);
    const top = r.bottom + 6 + h <= vh - 8 ? r.bottom + 6 : r.top - 6 - h >= 8 ? r.top - 6 - h : Math.max(8, vh - h - 8);
    return { sheet: false, top, left: Math.min(Math.max(8, r.left), window.innerWidth - width - 8), width, maxHeight: vh - 16 };
  };
  const [pos, setPos] = useState(() => placeFor(420));
  const [drag, setDrag] = useState<{ a: number; b: number; moved: boolean } | null>(null);
  const [draft, setDraft] = useState<string | null>(typed || null);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState("");

  // The bar always shows the whole of any time already chosen.
  const from = Math.min(given.start, ...ranges.map((r) => Math.floor(r.start / 4) * 4));
  const to = Math.max(given.end, ...ranges.map((r) => Math.ceil(r.end / 4) * 4));
  const span = to - from;

  // Sits under the cell (or above it when there's no room), and follows it as the page scrolls.
  useLayoutEffect(() => {
    const place = () => setPos(placeFor(panel.current?.offsetHeight ?? 420));
    place();
    window.addEventListener("scroll", place, true);
    window.addEventListener("resize", place);
    return () => {
      window.removeEventListener("scroll", place, true);
      window.removeEventListener("resize", place);
    };
  }, [anchor]); // eslint-disable-line react-hooks/exhaustive-deps

  // Opened by typing: carry on typing in the box. Opened by a click or tap:
  // focus the picker itself, so a phone doesn't pop up its keyboard.
  useLayoutEffect(() => {
    if (typed && input.current) {
      input.current.focus();
      input.current.setSelectionRange(typed.length, typed.length);
    } else {
      panel.current?.focus({ preventScroll: true });
    }
  }, [typed]);

  const shown = ranges.map((r) => shortRange(r.start, r.end, clock24)).join(", ");
  const commitText = () => {
    if (draft === null) return true;
    const parsed = parseTimeRanges(draft);
    if (!parsed) {
      setError(tr("parseError", { example }));
      return false;
    }
    onChange(mergeRanges(parsed));
    setDraft(null);
    setError("");
    return true;
  };

  // The click-outside listener is set up once, so it reads the latest text and handlers from here.
  const latest = useRef({ commitText, onClose });
  latest.current = { commitText, onClose };

  useEffect(() => {
    const away = (e: PointerEvent) => {
      const target = e.target as Node;
      // Anything half-typed is saved first; if it can't be read, the picker stays open to fix it.
      if (!panel.current?.contains(target) && !anchor.current?.contains(target) && latest.current.commitText()) latest.current.onClose();
    };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [anchor]);

  // The time bar
  const quarterAt = (clientX: number, mode: "floor" | "round") => {
    const r = bar.current!.getBoundingClientRect();
    const raw = ((clientX - r.left) / r.width) * span;
    const q = from + (mode === "floor" ? Math.floor(raw) : Math.round(raw));
    return Math.min(to, Math.max(from, q));
  };
  const finishDrag = () => {
    if (!drag) return;
    const a = Math.min(drag.a, drag.b);
    const b = Math.max(drag.a, drag.b);
    if (!drag.moved || b - a < 1) {
      // A click: on a time, it removes it; on an empty spot, it adds an hour from there.
      const hit = ranges.find((r) => drag.a >= r.start && drag.a < r.end);
      if (hit) onChange(ranges.filter((r) => r !== hit));
      else onChange(mergeRanges([...ranges, { start: drag.a, end: Math.min(to, drag.a + 4) }]));
    } else {
      onChange(mergeRanges([...ranges, { start: a, end: b }]));
    }
    setDraft(null);
    setDrag(null);
  };
  const pct = (q: number) => `${((q - from) / span) * 100}%`;
  const step = span > 32 ? 8 : 4; // hour labels every hour, or every two hours past 8 hours
  const hourLabel = (q: number) => (clock24 ? formatTime(q, true).replace(":00", "") : formatTime(q, false).replace(":00", "").replace(" ", ""));
  const preview = drag && drag.moved ? { start: Math.min(drag.a, drag.b), end: Math.max(drag.a, drag.b) } : null;

  return createPortal(
    <>
    {/* On a phone, the rest of the page dims behind the sheet; tapping it closes the sheet. */}
    {pos.sheet && <div aria-hidden className="fixed inset-0 z-40 bg-ink/30" />}
    <div
      ref={panel}
      role="dialog"
      aria-label={tr("dialog", { title })}
      tabIndex={-1}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.stopPropagation();
          onClose();
        }
      }}
      className={`fixed z-50 overflow-y-auto overscroll-contain border border-slate-200 bg-white p-4 outline-none shadow-[0_24px_60px_-20px_rgba(11,16,38,0.45)] ${
        pos.sheet ? "inset-x-0 bottom-0 max-h-[85vh] rounded-t-2xl pb-[max(1rem,env(safe-area-inset-bottom))]" : "rounded-2xl"
      }`}
      style={pos.sheet ? undefined : { top: pos.top, left: pos.left, width: pos.width, maxHeight: pos.maxHeight }}
    >
      {pos.sheet && <div aria-hidden className="mx-auto -mt-1 mb-3 h-1 w-10 rounded-full bg-slate-300" />}
      <div className="flex items-center justify-between gap-2">
        <p className="font-bold text-ink">{title}</p>
        <button type="button" onClick={() => commitText() && onClose()} className="rounded-lg px-2.5 py-1 text-sm font-semibold text-brand hover:bg-brand-soft">
          {tr("done")}
        </button>
      </div>

      {/* Drag to add, click to remove */}
      <div className="mt-3 select-none">
        <div
          ref={bar}
          aria-hidden
          className="relative h-11 cursor-crosshair touch-none overflow-hidden rounded-lg border border-slate-200 bg-slate-100"
          onPointerDown={(e) => {
            if (e.button !== 0) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            const q = quarterAt(e.clientX, "floor");
            setDrag({ a: q, b: q, moved: false });
          }}
          onPointerMove={(e) => {
            if (!drag) return;
            const q = quarterAt(e.clientX, "round");
            if (q !== drag.b) setDrag({ ...drag, b: q, moved: drag.moved || Math.abs(q - drag.a) >= 1 });
          }}
          onPointerUp={finishDrag}
          onPointerCancel={() => setDrag(null)}
        >
          {backdrop.map((r) => (
            <div key={`bd${r.start}`} className="absolute inset-y-0 bg-white" style={{ left: pct(r.start), width: `calc(${pct(r.end)} - ${pct(r.start)})` }} />
          ))}
          {Array.from({ length: Math.floor(span / 4) + 1 }, (_, i) => from + i * 4)
            .filter((q) => q > from && q < to)
            .map((q) => (
              <div key={`h${q}`} className="absolute inset-y-0 w-px bg-slate-300/70" style={{ left: pct(q) }} />
            ))}
          {ranges.map((r) => (
            <div
              key={`r${r.start}`}
              className={`absolute inset-y-1 flex items-center justify-center overflow-hidden rounded-md text-[11px] font-semibold text-white ${t.bar}`}
              style={{ left: pct(r.start), width: `calc(${pct(r.end)} - ${pct(r.start)})` }}
              title={tr("clickToRemove", { time: shortRange(r.start, r.end, clock24) })}
            >
              <span className="truncate px-1">{shortRange(r.start, r.end, clock24)}</span>
            </div>
          ))}
          {preview && (
            <div
              className={`absolute inset-y-1 rounded-md ring-2 ring-inset ring-white/70 ${t.preview}`}
              style={{ left: pct(preview.start), width: `calc(${pct(preview.end)} - ${pct(preview.start)})` }}
            />
          )}
        </div>
        <div className="relative mt-1 h-4 text-[10px] tabular-nums text-slate-500" aria-hidden>
          {Array.from({ length: Math.floor(span / step) + 1 }, (_, i) => from + i * step).map((q, i, all) => (
            <span
              key={q}
              className="absolute -translate-x-1/2 whitespace-nowrap"
              style={{ left: pct(q), transform: i === 0 ? "none" : i === all.length - 1 ? "translateX(-100%)" : undefined }}
            >
              {hourLabel(q)}
            </span>
          ))}
        </div>
        <p className="mt-1 text-xs text-slate-500">
          {preview ? (
            <span className="font-semibold text-ink">{shortRange(preview.start, preview.end, clock24)}</span>
          ) : (
            <>{tr("barHint", { teaching: backdrop.length > 0 ? "yes" : "no" })}</>
          )}
        </p>
      </div>

      {/* The same times as a list, for removing one exactly */}
      {ranges.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-1.5" aria-label={tr("chosen")}>
          {ranges.map((r) => (
            <li key={r.start} className={`inline-flex items-center gap-0.5 rounded-full py-0.5 pl-2.5 pr-1 text-sm font-medium tabular-nums ${t.pill}`}>
              {shortRange(r.start, r.end, clock24)}
              <button
                type="button"
                onClick={() => onChange(ranges.filter((x) => x !== r))}
                className="grid h-5 w-5 place-items-center rounded-full hover:bg-black/10"
                aria-label={tr("remove", { time: shortRange(r.start, r.end, clock24) })}
              >
                <MdClose className="h-3.5 w-3.5" aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-3 flex flex-wrap gap-2">
        {fill && fill.ranges.length > 0 && (
          <button
            type="button"
            onClick={() => {
              onChange(mergeRanges(fill.ranges));
              setDraft(null);
            }}
            className="rounded-lg border border-slate-300 px-2.5 py-1 text-sm font-medium text-ink hover:border-brand hover:text-brand"
          >
            {fill.label}
          </button>
        )}
        {ranges.length > 0 && (
          <button
            type="button"
            onClick={() => {
              onChange([]);
              setDraft(null);
            }}
            className="rounded-lg border border-slate-300 px-2.5 py-1 text-sm font-medium text-slate-600 hover:border-red-400 hover:text-red-600"
          >
            {tr("clear")}
          </button>
        )}
      </div>

      {onCopy && copyDays.length > 0 && (
        <div className="mt-3 border-t border-slate-100 pt-3">
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-slate-500">{tr("copyTo")}</p>
          <div className="mt-1.5 flex flex-wrap items-center gap-1">
            {copyDays
              .filter((d) => d !== day)
              .map((d) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => {
                    onCopy(d, ranges);
                    setCopied(tr("copiedTo", { day: dayName(d, locale, "long", true) }));
                  }}
                  className="rounded-md border border-slate-300 px-2 py-0.5 text-xs font-semibold text-slate-700 hover:border-brand hover:text-brand"
                >
                  {dayName(d, locale, "short")}
                </button>
              ))}
            <button
              type="button"
              onClick={() => {
                copyDays.filter((d) => d !== day).forEach((d) => onCopy(d, ranges));
                setCopied(tr("copiedAll"));
              }}
              className="rounded-md px-2 py-0.5 text-xs font-semibold text-brand hover:bg-brand-soft"
            >
              {tr("all")}
            </button>
            <span className="text-xs text-slate-500" aria-live="polite">
              {copied}
            </span>
          </div>
        </div>
      )}

      <label className="mt-3 block border-t border-slate-100 pt-3 text-xs font-semibold uppercase tracking-[0.08em] text-slate-500">
        {tr("orType")}
        <input
          ref={input}
          value={draft ?? shown}
          placeholder={tr("placeholder", { example })}
          autoComplete="off"
          spellCheck={false}
          onChange={(e) => {
            setDraft(e.target.value);
            setError("");
          }}
          onBlur={commitText}
          onKeyDown={(e) => {
            if (e.key === "Enter" && commitText()) {
              e.preventDefault();
              onClose([1, 0]);
            } else if (e.key === "Tab" && commitText()) {
              e.preventDefault();
              onClose([0, e.shiftKey ? -1 : 1]);
            }
          }}
          aria-invalid={!!error || undefined}
          className={`mt-1 w-full rounded-lg border px-2.5 py-1.5 text-sm font-normal normal-case tracking-normal text-ink placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
            error ? "border-red-400 bg-red-50 focus:ring-red-200" : "border-slate-300 focus:border-brand focus:ring-brand/20"
          }`}
        />
      </label>
      {error && (
        <p className="mt-1 text-xs text-red-600" role="alert">
          {error}
        </p>
      )}
      <p className="mt-1 hidden text-[11px] text-slate-500 sm:block">{tr("keys")}</p>
    </div>
    </>,
    document.body
  );
}
