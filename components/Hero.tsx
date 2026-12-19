import { FaArrowRight } from "react-icons/fa";
import { PhoneFrame } from "./Frames";
import Screen from "./Screen";
import WaitlistButton from "./WaitlistButton";
import { useTranslations } from "next-intl";
import { BETA_START } from "@/lib/beta";

const Hero = () => {
  const t = useTranslations("Hero");
  return (
  <section id="top" className="relative overflow-hidden bg-gradient-to-b from-brand-soft via-white to-white">
    <div aria-hidden className="pointer-events-none absolute -right-40 -top-40 h-[520px] w-[520px] rounded-full bg-indigo-300/30 blur-3xl" />

    <div className="relative mx-auto grid max-w-6xl items-center gap-14 px-5 pb-20 pt-12 md:grid-cols-[1.1fr_1fr] md:pt-20 lg:pb-28">
      <div>
        <p className="inline-flex rounded-full border border-brand/15 bg-white px-3 py-1 text-sm font-medium text-brand shadow-sm">
          {t("eyebrow", { start: BETA_START })}
        </p>
        <h1 className="mt-5 text-5xl font-black tracking-tight text-ink [text-wrap:balance] sm:text-6xl lg:text-7xl">
          {t("title")}
        </h1>
        <p className="mt-5 max-w-xl text-lg text-slate-600 [text-wrap:pretty] sm:text-xl">
          {t("lead")}
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
          <WaitlistButton size="lg" from="hero" />
          <a href="#features" className="inline-flex items-center gap-2 font-semibold text-ink hover:text-brand">
            {t("seeHow")} <FaArrowRight className="h-3 w-3" aria-hidden />
          </a>
        </div>
        <p className="mt-4 text-sm text-slate-500">{t("trial")}</p>
      </div>

      {/* One app, two sign-ins: the teacher's view in front, a student's behind it. */}
      {/* Sized so the pair fits side by side on a 360px phone without clipping,
          and the front phone never covers the back phone's label. */}
      <div className="relative mx-auto h-[440px] w-full max-w-[350px] sm:h-[580px] sm:max-w-[470px]">
        <div className="absolute right-0 top-0 rotate-[5deg]">
          <PhoneFrame className="w-[155px] sm:w-[225px]">
            <Screen name="hero-student-week" label={t("studentShot.label")} alt={t("studentShot.alt")} sizes="225px" priority />
          </PhoneFrame>
          <span className="mt-3 block text-center text-xs font-semibold uppercase tracking-wider text-slate-400">{t("student")}</span>
        </div>
        <div className="absolute bottom-0 left-0 z-10">
          <PhoneFrame className="w-[180px] sm:w-[255px]">
            <Screen name="hero-today" label={t("teacherShot.label")} alt={t("teacherShot.alt")} sizes="255px" priority />
          </PhoneFrame>
          <span className="mt-3 block text-center text-xs font-semibold uppercase tracking-wider text-slate-400">{t("teacher")}</span>
        </div>
      </div>
    </div>
  </section>
  );
};

export default Hero;
