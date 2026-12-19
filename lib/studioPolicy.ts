// The free studio policy template at /studio-policy-template.
// Adapted from the starting template inside the app (frontend/src/utils/policy.js
// in the musios repo), but tool-neutral, so a teacher can use it anywhere.
// Bodies use the app's plain-text format: a blank line starts a new
// paragraph, and lines starting "- " are bullet points. Anything still in
// [square brackets] is a blank the teacher has left to fill in.

export type PolicyOptions = {
  studioName: string;
  effectiveDate: string; // yyyy-mm-dd from <input type="date">, or ""
  billing: "monthly" | "term";
  dueDays: string;
  payBy: string;
  lateDays: string;
  noticeHours: string;
  makeups: string;
  replyDays: string;
  contactBy: string;
  phone: string;
  leaveNotice: "two-weeks" | "one-month" | "end-of-term";
  classes: boolean;
  minors: boolean;
  recording: boolean;
  signature: boolean;
};

/** A translator for the Policy messages (next-intl's t for "Policy"). */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Translate = (key: any, values?: any) => string;

/** The starting values, with the free-text ones in the page's language. */
export const defaultOptions = (t: Translate): PolicyOptions => ({
  studioName: "",
  effectiveDate: "",
  billing: "monthly",
  dueDays: "14",
  payBy: t("defaults.payBy"),
  lateDays: "30",
  noticeHours: "24",
  makeups: "2",
  replyDays: "2",
  contactBy: t("defaults.contactBy"),
  phone: "",
  leaveNotice: "one-month",
  classes: false,
  minors: true,
  recording: true,
  signature: true,
});

export type PolicySection = { heading: string; body: string };
export type Policy = {
  title: string;
  intro: string;
  sections: PolicySection[];
  /** The agreement at the end: a sentence, then labelled lines to sign on. */
  signature: { heading: string; agree: string; fields: string[] } | null;
};

/** A count typed into a field; -1 when it's blank, which messages show as "[number]". */
const count = (raw: string) => {
  const n = parseInt(raw, 10);
  return Number.isFinite(n) && n >= 0 ? n : -1;
};

// Message select keys can't have hyphens.
const LEAVE_NOTICE = { "two-weeks": "twoWeeks", "one-month": "oneMonth", "end-of-term": "endOfTerm" } as const;

// The words for "studio" a name may already end with, so the title reads
// "Riverside Guitar Studio policy", not "... Studio studio policy".
const ENDS_WITH_STUDIO = /(studio|estudio|estúdio)$/i;

export function buildPolicy(o: PolicyOptions, t: Translate, locale: string): Policy {
  const fill = (raw: string, blank: string) => raw.trim() || `[${t(`blanks.${blank}`)}]`;
  const studio = fill(o.studioName, "studioName");
  const due = count(o.dueDays);
  const late = count(o.lateDays);
  const hours = count(o.noticeHours);
  const makeups = count(o.makeups);
  const reply = count(o.replyDays);
  const offersMakeups = makeups !== 0;
  const date = (() => {
    const d = new Date(`${o.effectiveDate}T12:00:00`);
    if (!o.effectiveDate || Number.isNaN(d.getTime())) return `[${t("blanks.date")}]`;
    // English as in Britain: "1 September 2027".
    return d.toLocaleDateString(locale === "en" ? "en-GB" : locale, { day: "numeric", month: "long", year: "numeric" });
  })();
  const section = (key: string, values?: Record<string, string | number>) => ({ heading: t(`sections.${key}.heading`), body: t(`sections.${key}.body`, values) });

  const sections: PolicySection[] = [section("private")];
  if (o.classes) sections.push(section("classes"));
  sections.push(
    {
      heading: t("sections.fees.heading"),
      body: [
        t("sections.fees.billed", { billing: o.billing, due }),
        [
          `- ${t("sections.fees.payBy", { payBy: fill(o.payBy, "payBy") })}`,
          `- ${t("sections.fees.reserve")}`,
          `- ${t("sections.fees.late", { late })}`,
        ].join("\n"),
      ].join("\n\n"),
    },
    {
      heading: t("sections.cancel.heading"),
      body: [
        t("sections.cancel.notice", { hours }),
        [
          `- ${offersMakeups ? t("sections.cancel.madeUp", { hours }) : t("sections.cancel.notMadeUp")}`,
          `- ${t("sections.cancel.noShow")}`,
          `- ${t("sections.cancel.teacher")}`,
        ].join("\n"),
      ].join("\n\n"),
    }
  );
  if (offersMakeups) sections.push(section("makeups", { makeups }));
  sections.push(
    section("holidays"),
    section("contact", { contactBy: fill(o.contactBy, "contactBy"), reply, phone: fill(o.phone, "phone") })
  );
  if (o.minors) sections.push(section("minors"));
  if (o.recording) sections.push(section("recording"));
  sections.push(section("leaving", { notice: LEAVE_NOTICE[o.leaveNotice] }), section("changes"));

  return {
    title: t("title", { studio, endsWithStudio: ENDS_WITH_STUDIO.test(studio.trim()) ? "yes" : "no" }),
    intro: t("intro", { studio, date }),
    sections,
    signature: o.signature
      ? {
          heading: t("signature.heading"),
          agree: t("signature.agree"),
          fields: [t("signature.student"), t("signature.guardian"), t("signature.sign"), t("signature.date")],
        }
      : null,
  };
}

// Paragraphs and bullet lists from the plain-text body format.
export type Block = { kind: "p"; text: string } | { kind: "ul"; items: string[] };
export function blocks(body: string): Block[] {
  return body.split(/\n{2,}/).map((chunk) => {
    const lines = chunk.split("\n");
    return lines.every((l) => l.startsWith("- "))
      ? { kind: "ul", items: lines.map((l) => l.slice(2)) }
      : { kind: "p", text: chunk };
  });
}

// The signature fields as lines to write on: "Student name: ______".
const signatureLines = (sig: NonNullable<Policy["signature"]>) => [
  sig.agree,
  ...sig.fields.map((label, i) => `${label}: ${"_".repeat(i === sig.fields.length - 1 ? 14 : 30)}`),
];

export function policyToText(p: Policy): string {
  const parts = [p.title.toUpperCase(), p.intro];
  for (const s of p.sections) parts.push(`${s.heading.toUpperCase()}\n\n${s.body}`);
  if (p.signature) parts.push(`${p.signature.heading.toUpperCase()}\n\n${signatureLines(p.signature).join("\n\n")}`);
  return parts.join("\n\n") + "\n";
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// Rich text for the clipboard, so pasting into Word or Google Docs keeps
// the headings and bullet points.
export function policyToHtml(p: Policy): string {
  const out = [`<h1>${esc(p.title)}</h1>`, `<p>${esc(p.intro)}</p>`];
  for (const s of p.sections) {
    out.push(`<h2>${esc(s.heading)}</h2>`);
    for (const b of blocks(s.body)) {
      out.push(b.kind === "p" ? `<p>${esc(b.text)}</p>` : `<ul>${b.items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>`);
    }
  }
  if (p.signature) out.push(`<h2>${esc(p.signature.heading)}</h2>`, ...signatureLines(p.signature).map((l) => `<p>${esc(l)}</p>`));
  return out.join("\n");
}
