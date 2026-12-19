import { MdAttachFile, MdCalendarMonth, MdToday, MdEventAvailable, MdFamilyRestroom, MdQueueMusic, MdPayments, MdHandshake, MdForum, MdCheck } from "react-icons/md";
import { useTranslations } from "next-intl";
import { LandscapePhoneFrame, PhoneFrame } from "./Frames";
import Reveal from "./Reveal";
import Screen from "./Screen";
import SectionHeading from "./SectionHeading";
import { Link } from "@/i18n/navigation";

// Each claim here matches something the app does today. Keep it that way:
// a feature that's only planned belongs in the FAQ as "coming", not here.
// The words are in messages/<locale>.json under Features.items.<key>: a
// label, title, body, three points, and for each screenshot its label (what
// the placeholder asks for) and alt text, and a caption under a pair.
type Shot = { name: string; key: string };
const FEATURES: { key: string; icon: typeof MdToday; shot?: Shot; pair?: Shot[]; wide?: Shot; link?: string }[] = [
  { key: "today", icon: MdToday, shot: { name: "today", key: "shot" } },
  {
    key: "files",
    icon: MdAttachFile,
    pair: [
      { name: "files-attach-v2", key: "attach" },
      { name: "files-open-v2", key: "open" },
    ],
  },
  {
    key: "schedule",
    icon: MdCalendarMonth,
    shot: { name: "schedule-day", key: "shot" },
    link: "/lesson-schedule-planner",
    wide: { name: "week", key: "wide" },
  },
  {
    key: "requests",
    icon: MdEventAvailable,
    pair: [
      { name: "request-student", key: "ask" },
      { name: "request-teacher", key: "approve" },
    ],
  },
  { key: "family", icon: MdFamilyRestroom, shot: { name: "guardian", key: "shot" } },
  {
    key: "practice",
    icon: MdQueueMusic,
    pair: [
      { name: "practice-goal", key: "goal" },
      { name: "practice-week", key: "week" },
    ],
  },
  { key: "payments", icon: MdPayments, shot: { name: "payments", key: "shot" } },
  { key: "policy", icon: MdHandshake, shot: { name: "policy", key: "shot" }, link: "/studio-policy-template" },
  { key: "messages", icon: MdForum, shot: { name: "messages", key: "shot" } },
];

const POINTS = ["one", "two", "three"] as const;

const Features = () => {
  const t = useTranslations("Features");
  const shot = (key: string, s: Shot) => ({ name: s.name, label: t(`items.${key}.${s.key}.label`), alt: t(`items.${key}.${s.key}.alt`) });
  return (
  <section id="features" className="bg-white py-24 sm:py-28">
    <div className="mx-auto max-w-6xl px-5">
      <Reveal>
        <SectionHeading eyebrow={t("eyebrow")} title={t("title")}>
          {t("lead")}
        </SectionHeading>
      </Reveal>

      <div className="mt-20 space-y-24 sm:space-y-28">
        {FEATURES.map((f, i) => (
          <Reveal key={f.key}>
            <div className="grid items-center gap-12 md:grid-cols-2 md:gap-16">
              <div className={i % 2 ? "md:order-2" : undefined}>
                <p className="inline-flex items-center gap-2 text-sm font-semibold text-brand">
                  <f.icon className="h-5 w-5" aria-hidden />
                  {t(`items.${f.key}.label`)}
                </p>
                <h3 className="mt-3 text-3xl font-extrabold tracking-tight text-ink [text-wrap:balance] sm:text-4xl">{t(`items.${f.key}.title`)}</h3>
                <p className="mt-4 text-lg text-slate-600 [text-wrap:pretty]">{t(`items.${f.key}.body`)}</p>
                <ul className="mt-6 space-y-3">
                  {POINTS.map((p) => (
                    <li key={p} className="flex items-start gap-3 text-slate-700">
                      <MdCheck className="mt-0.5 h-5 w-5 shrink-0 text-brand" aria-hidden />
                      {t(`items.${f.key}.points.${p}`)}
                    </li>
                  ))}
                </ul>
                {f.link && (
                  <Link href={f.link} className="mt-6 inline-flex items-center gap-2 font-semibold text-brand underline-offset-4 hover:underline">
                    {t(`items.${f.key}.link`)} <span aria-hidden>→</span>
                  </Link>
                )}
              </div>
              <div className="flex flex-col items-center rounded-[2rem] bg-gradient-to-br from-brand-soft to-indigo-50 px-6 py-12">
                {f.shot && (
                  <PhoneFrame className="w-[230px] sm:w-[250px]">
                    <Screen {...shot(f.key, f.shot)} sizes="250px" />
                  </PhoneFrame>
                )}
                {/* Both sides of one thing: the teacher's screen and the student's.
                    Side by side only where each phone stays readable. */}
                {f.pair && (
                  <div className="grid w-full max-w-[470px] justify-items-center gap-10 sm:grid-cols-2 sm:gap-5 md:grid-cols-1 md:gap-10 lg:grid-cols-2 lg:gap-4">
                    {f.pair.map((s) => (
                      <div key={s.key}>
                        <PhoneFrame className="w-[230px] sm:w-[220px] md:w-[240px] lg:w-[190px] xl:w-[215px]">
                          <Screen {...shot(f.key, s)} sizes="240px" />
                        </PhoneFrame>
                        <p className="mt-4 text-center text-sm font-semibold text-ink">{t(`items.${f.key}.${s.key}.caption`)}</p>
                      </div>
                    ))}
                  </div>
                )}
                {/* Overlaps the empty end of the day above it. */}
                {f.wide && (
                  <LandscapePhoneFrame className="z-10 -mt-24 max-w-[440px] sm:-mt-28">
                    <Screen {...shot(f.key, f.wide)} sizes="440px" />
                  </LandscapePhoneFrame>
                )}
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </div>
  </section>
  );
};

export default Features;
