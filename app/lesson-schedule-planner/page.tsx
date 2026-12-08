import type { Metadata } from "next";
import Footer from "@/components/Footer";
import { PhoneFrame } from "@/components/Frames";
import Header from "@/components/Header";
import Reveal from "@/components/Reveal";
import ResourceTrail from "@/components/ResourceTrail";
import SchedulePlanner from "@/components/SchedulePlanner";
import Screen from "@/components/Screen";
import SectionHeading from "@/components/SectionHeading";
import WaitlistButton from "@/components/WaitlistButton";
import { BETA_START } from "@/lib/beta";

const TITLE = "Music Lesson Schedule Planner: Free | MusiOS";
const DESCRIPTION =
  "A free tool for music teachers: mark your teaching hours and when each student is free, and get a weekly schedule of private lessons and classes that fits as many students as possible.";

// openGraph replaces the root layout's block rather than merging with it,
// so the shared fields are repeated here. The share image comes from
// opengraph-image.png in this folder.
export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/lesson-schedule-planner" },
  openGraph: {
    title: "Free music lesson schedule planner",
    description:
      "Mark when you teach and when each student is free. Get a weekly schedule of private lessons and classes that fits as many students as possible. No sign-up.",
    url: "https://musios.io/lesson-schedule-planner",
    siteName: "MusiOS",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Free music lesson schedule planner",
    description: "Mark when you teach and when each student is free. Get a weekly schedule that fits as many students as possible. No sign-up.",
  },
};

// A real sequence, so it's numbered.
const STEPS = [
  {
    title: "Pick your teaching hours",
    body: "For each day, drag across a time bar to pick when you can teach, as many times as you need. Add breaks for a meal or a rest, and no lesson goes there.",
  },
  {
    title: "List your students",
    body: "One row per student. Choose private lessons, a class, or both, then pick every time they could come on each day. Copy times to other days in a click, or paste in a whole list of names.",
  },
  {
    title: "Make the schedule",
    body: "Each lesson and class gets one weekly time. The calendar shows who goes where, with as many students placed as possible, and a list of anyone who didn't fit.",
  },
];

const TIPS = [
  {
    title: "Ask for every time that works",
    body: "A student who gives you one time is hard to place. Ask families for every time they could come, not just their favorite. The planner only needs one.",
  },
  {
    title: "Leave some time free on purpose",
    body: "A few open slots in your week make room for make-up lessons and new students. Mark those as teaching hours only if you're happy to fill them.",
  },
  {
    title: "Group classes by level and age",
    body: "Put students of a similar level and age in a class, then check when they could meet. If one student can rarely make it, they may suit a different class.",
  },
  {
    title: "Siblings back to back",
    body: "Parents with two children in lessons will thank you for one trip instead of two. Give siblings the same free times, and the planner tends to put them together.",
  },
  {
    title: "Plan again when something changes",
    body: "A student moves to a new sports practice, or you take on a new class. Change their times and make the schedule again. Your plan stays in this browser.",
  },
  {
    title: "Send it with your studio policy",
    body: (
      <>
        When families get their lesson time, send your studio policy with it, so they know how cancellations and make-ups work
        from the first week. Start from the{" "}
        <a href="/studio-policy-template" className="font-semibold text-brand underline-offset-4 hover:underline">
          free studio policy template
        </a>
        .
      </>
    ),
  },
];

export default function LessonSchedulePlanner() {
  return (
    <>
      <Header onHome={false} current="/free-resources" />
      <main>
        <section className="relative overflow-hidden bg-gradient-to-b from-brand-soft via-white to-white print:hidden">
          <div aria-hidden className="pointer-events-none absolute -left-40 -top-40 h-[480px] w-[480px] rounded-full bg-indigo-300/30 blur-3xl" />
          <div className="relative mx-auto max-w-3xl px-5 pb-12 pt-10 text-center md:pt-14">
            <ResourceTrail title="Lesson schedule planner" />
            <p className="mt-6 inline-flex rounded-full border border-brand/15 bg-white px-3 py-1 text-sm font-medium text-brand shadow-sm">
              Free for music teachers · No sign-up
            </p>
            <h1 className="mt-5 text-4xl font-black tracking-tight text-ink [text-wrap:balance] sm:text-5xl lg:text-6xl">
              Music lesson schedule planner
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-lg text-slate-600 [text-wrap:pretty]">
              Planning a new term? Mark when you teach and when each student is free. The planner fits as many students as
              possible into your week, private lessons and group classes, each at a time they said works.
            </p>
          </div>
        </section>

        <section id="planner" aria-label="Lesson schedule planner" className="mx-auto max-w-6xl px-5 pb-20">
          <SchedulePlanner />
          <p className="mt-6 max-w-3xl text-sm text-slate-500 print:hidden">
            Your plan is saved in this browser only. Nothing you enter is sent to MusiOS or anyone else.
          </p>
        </section>

        <section className="bg-slate-50 px-5 py-20 sm:py-24 print:hidden">
          <Reveal>
            <SectionHeading eyebrow="How it works" title="Three steps to a full week">
              The planner never books a student at a time they didn&apos;t mark, and tells you who didn&apos;t fit and why.
            </SectionHeading>
          </Reveal>
          <ol className="mx-auto mt-14 grid max-w-6xl gap-5 md:grid-cols-3">
            {STEPS.map((s, i) => (
              <li key={s.title} className="list-none">
                <Reveal delay={i * 0.06} className="h-full rounded-2xl border border-slate-200 bg-white p-6">
                  <span className="grid h-9 w-9 place-items-center rounded-full bg-brand text-sm font-bold text-white">{i + 1}</span>
                  <h3 className="mt-4 text-lg font-bold text-ink [text-wrap:balance]">{s.title}</h3>
                  <p className="mt-2 leading-relaxed text-slate-600">{s.body}</p>
                </Reveal>
              </li>
            ))}
          </ol>
        </section>

        <section className="bg-white px-5 py-20 sm:py-24 print:hidden">
          <Reveal>
            <SectionHeading eyebrow="Planning a term" title="Tips for a schedule that works">
              The planner does the puzzle. These make the puzzle easier to solve.
            </SectionHeading>
          </Reveal>
          <div className="mx-auto mt-14 grid max-w-6xl gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {TIPS.map((t, i) => (
              <Reveal key={t.title} delay={(i % 3) * 0.06} className="rounded-2xl border border-slate-200 bg-white p-6">
                <h3 className="text-lg font-bold text-ink [text-wrap:balance]">{t.title}</h3>
                <p className="mt-2 leading-relaxed text-slate-600">{t.body}</p>
              </Reveal>
            ))}
          </div>
        </section>

        <section className="bg-ink px-5 py-20 text-white sm:py-24 print:hidden">
          <div className="mx-auto grid max-w-6xl items-center gap-14 lg:grid-cols-[1fr_auto]">
            <Reveal>
              <p className="text-sm font-semibold uppercase tracking-[0.12em] text-indigo-200">After the first week</p>
              <h2 className="mt-3 text-3xl font-extrabold tracking-tight [text-wrap:balance] sm:text-4xl">
                Then the cancellations and make-ups start
              </h2>
              <p className="mt-5 max-w-xl text-lg text-indigo-100/80 [text-wrap:pretty]">
                MusiOS keeps the term running. Your weekly lessons repeat on their own, and your free time shows between them.
                Cancel or move one lesson and let the family know in the same step.
              </p>
              <p className="mt-4 max-w-xl text-lg text-indigo-100/80 [text-wrap:pretty]">
                Students, or their parents, ask for an extra lesson or a make-up in one of your free times, without seeing
                anyone else&apos;s lessons. Nothing is booked until you approve.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
                <WaitlistButton size="lg" variant="light" from="closing-cta" />
                <span className="text-sm text-indigo-100/70">Closed beta starts {BETA_START}.</span>
              </div>
            </Reveal>
            <Reveal delay={0.1} className="mx-auto flex items-end gap-5">
              <PhoneFrame className="w-[150px] sm:w-[200px]" onDark>
                <Screen name="schedule" label="Teacher · Calendar day" alt="A day in the MusiOS calendar with lessons, free time and a requested lesson" sizes="200px" />
              </PhoneFrame>
              <PhoneFrame className="mb-10 w-[150px] sm:w-[200px]" onDark>
                <Screen name="request-student" label="Student · Ask for a lesson" alt="A student choosing one of the teacher's free times for an extra lesson" sizes="200px" />
              </PhoneFrame>
            </Reveal>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
