import { FaApple, FaAndroid, FaDesktop } from "react-icons/fa";
import { useTranslations } from "next-intl";
import { BrowserFrame } from "./Frames";
import Reveal from "./Reveal";
import Screen from "./Screen";
import SectionHeading from "./SectionHeading";

const PLATFORMS = [
  { icon: FaApple, key: "iphone" },
  { icon: FaAndroid, key: "android" },
  { icon: FaDesktop, key: "web" },
];

const Devices = () => {
  const t = useTranslations("Devices");
  return (
  <section id="devices" className="bg-gradient-to-b from-white to-brand-soft py-24 sm:py-28">
    <div className="mx-auto max-w-6xl px-5">
      <Reveal>
        <SectionHeading eyebrow={t("eyebrow")} title={t("title")}>
          {t("lead")}
        </SectionHeading>
        <ul className="mt-8 flex flex-wrap justify-center gap-3">
          {PLATFORMS.map((p) => (
            <li key={p.key} className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700">
              <p.icon className="h-4 w-4 text-brand" aria-hidden />
              {t(`platforms.${p.key}`)}
            </li>
          ))}
        </ul>
      </Reveal>

      <Reveal className="mx-auto mt-14 max-w-5xl">
        <BrowserFrame>
          <Screen name="desktop-today" label={t("shot.label")} alt={t("shot.alt")} sizes="(min-width: 1024px) 1024px, 100vw" />
        </BrowserFrame>
      </Reveal>
    </div>
  </section>
  );
};

export default Devices;
