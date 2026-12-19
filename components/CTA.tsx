import Reveal from "./Reveal";
import WaitlistButton from "./WaitlistButton";
import { useTranslations } from "next-intl";
import { BETA_START } from "@/lib/beta";

const CTA = () => {
  const t = useTranslations("CTA");
  return (
  <section id="join" className="bg-white px-5 pb-24 sm:pb-28">
    <Reveal className="mx-auto max-w-5xl">
      <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-brand-dark to-brand px-8 py-16 text-center text-white sm:px-16 sm:py-20">
        <div aria-hidden className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
        <h2 className="relative text-3xl font-extrabold tracking-tight [text-wrap:balance] sm:text-5xl">
          {t("title")}
        </h2>
        <p className="relative mx-auto mt-4 max-w-xl text-lg text-indigo-100/85">
          {t("body", { start: BETA_START })}
        </p>
        <WaitlistButton size="lg" variant="light" className="relative mt-8" from="closing-cta" />
        <p className="relative mt-4 text-sm text-indigo-100/70">{t("trial")}</p>
      </div>
    </Reveal>
  </section>
  );
};

export default CTA;
