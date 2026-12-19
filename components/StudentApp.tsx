import { useTranslations } from "next-intl";
import { PhoneFrame } from "./Frames";
import Reveal from "./Reveal";
import Screen from "./Screen";
import SectionHeading from "./SectionHeading";

// Words in messages/<locale>.json under StudentApp.screens.<key>.
const SCREENS = [
  { key: "practice", name: "student-practice-tap" },
  { key: "files", name: "student-files-list" },
  { key: "pay", name: "student-pay-due" },
  { key: "policy", name: "student-policy-accept" },
];

const StudentApp = () => {
  const t = useTranslations("StudentApp");
  return (
  <section id="students" className="bg-ink py-24 text-white sm:py-28">
    <div className="mx-auto max-w-6xl px-5">
      <Reveal>
        <SectionHeading eyebrow={t("eyebrow")} title={t("title")} dark>
          {t("lead")}
        </SectionHeading>
      </Reveal>

      <div className="mt-16 grid gap-14 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
        {SCREENS.map((s, i) => (
          <Reveal key={s.key} delay={i * 0.08} className="flex flex-col items-center text-center">
            <PhoneFrame className="w-[220px] sm:w-[230px] lg:w-[210px]" onDark>
              <Screen name={s.name} label={t(`screens.${s.key}.label`)} alt={t(`screens.${s.key}.alt`)} sizes="230px" />
            </PhoneFrame>
            <h3 className="mt-8 text-xl font-bold">{t(`screens.${s.key}.title`)}</h3>
            <p className="mt-2 max-w-xs text-indigo-100/75">{t(`screens.${s.key}.body`)}</p>
          </Reveal>
        ))}
      </div>
    </div>
  </section>
  );
};

export default StudentApp;
