import { useTranslations } from "next-intl";
import { PhoneFrame } from "./Frames";
import Reveal from "./Reveal";
import Screen from "./Screen";
import SectionHeading from "./SectionHeading";

// Moving in, in the order a new teacher actually does it. Numbered because
// it is a sequence. Keep each step true to the app: invitations go by email,
// and students without one get a link or QR code from the teacher.
const STEPS = ["paste", "invite", "checklist"] as const;

const SHOTS = [
  { key: "paste", name: "add-several" },
  { key: "next", name: "setup-checklist" },
];

const GetStarted = () => {
  const t = useTranslations("GetStarted");
  return (
  <section id="get-started" className="bg-white py-24 sm:py-28">
    <div className="mx-auto max-w-6xl px-5">
      <Reveal>
        <SectionHeading eyebrow={t("eyebrow")} title={t("title")}>
          {t("lead")}
        </SectionHeading>
      </Reveal>

      <div className="mt-16 grid items-center gap-12 md:grid-cols-2 md:gap-16">
        <Reveal>
          <ol className="space-y-8">
            {STEPS.map((key, i) => (
              <li key={key} className="flex gap-5">
                <span
                  aria-hidden
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand text-lg font-bold text-white tabular-nums"
                >
                  {i + 1}
                </span>
                <div>
                  <h3 className="text-xl font-bold text-ink">{t(`steps.${key}.title`)}</h3>
                  <p className="mt-2 text-lg text-slate-600 [text-wrap:pretty]">{t(`steps.${key}.body`)}</p>
                </div>
              </li>
            ))}
          </ol>
        </Reveal>

        <Reveal>
          <div className="flex flex-col items-center rounded-[2rem] bg-gradient-to-br from-brand-soft to-indigo-50 px-6 py-12">
            <div className="grid w-full max-w-[470px] justify-items-center gap-10 sm:grid-cols-2 sm:gap-5 md:grid-cols-1 md:gap-10 lg:grid-cols-2 lg:gap-4">
              {SHOTS.map((s) => (
                <div key={s.key}>
                  <PhoneFrame className="w-[230px] sm:w-[220px] md:w-[240px] lg:w-[190px] xl:w-[215px]">
                    <Screen name={s.name} label={t(`shots.${s.key}.label`)} alt={t(`shots.${s.key}.alt`)} sizes="240px" />
                  </PhoneFrame>
                  <p className="mt-4 text-center text-sm font-semibold text-ink">{t(`shots.${s.key}.caption`)}</p>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </div>
  </section>
  );
};

export default GetStarted;
