import { MdCheck } from "react-icons/md";
import { twMerge } from "tailwind-merge";
import { useTranslations } from "next-intl";
import Reveal from "./Reveal";
import SectionHeading from "./SectionHeading";
import WaitlistButton from "./WaitlistButton";

// Prices stay "Coming soon" until launch. Keep these lists in line with what
// the app's plans actually enforce (backend tiers table).
// Words in messages/<locale>.json under Pricing.plans.<key>.
const PLANS = [
  { key: "trial", points: ["students", "features", "storage", "logins"], style: "light" },
  {
    key: "standard",
    points: ["students", "scheduling", "practice", "payments", "policy", "messages", "devices"],
    badge: true,
    style: "featured",
  },
  { key: "school", points: ["teachers", "billing", "overview"], style: "planned" },
] as const;

const Pricing = () => {
  const t = useTranslations("Pricing");
  return (
  <section id="pricing" className="bg-white py-24 sm:py-28">
    <div className="mx-auto max-w-6xl px-5">
      <Reveal>
        <SectionHeading eyebrow={t("eyebrow")} title={t("title")}>
          {t("lead")}
        </SectionHeading>
      </Reveal>

      <div className="mt-16 grid items-stretch gap-6 lg:grid-cols-3">
        {PLANS.map((plan, i) => {
          const featured = plan.style === "featured";
          const planned = plan.style === "planned";
          return (
            <Reveal key={plan.key} delay={i * 0.06} className="h-full">
              <div
                className={twMerge(
                  "flex h-full flex-col rounded-3xl border p-8",
                  featured && "border-ink bg-ink text-white shadow-2xl lg:-my-4 lg:py-12",
                  plan.style === "light" && "border-slate-200 bg-white shadow-sm",
                  planned && "border-dashed border-slate-300 bg-slate-50 text-slate-500"
                )}
              >
                <div className="flex items-center justify-between gap-3">
                  <h3 className={twMerge("text-lg font-bold", featured ? "text-white" : planned ? "text-slate-500" : "text-ink")}>{t(`plans.${plan.key}.name`)}</h3>
                  {"badge" in plan && (
                    <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-indigo-100">{t(`plans.${plan.key}.badge`)}</span>
                  )}
                </div>
                <p className={twMerge("mt-6 text-4xl font-extrabold tracking-tight", featured ? "text-white" : planned ? "text-slate-400" : "text-ink")}>
                  {t(`plans.${plan.key}.price`)}
                </p>
                <p className={twMerge("mt-1 text-sm", featured ? "text-indigo-100/80" : "text-slate-500")}>{t(`plans.${plan.key}.note`)}</p>

                <ul className="mt-8 flex-1 space-y-3">
                  {plan.points.map((p) => (
                    <li key={p} className="flex items-start gap-3">
                      <MdCheck className={twMerge("mt-0.5 h-5 w-5 shrink-0", featured ? "text-indigo-200" : planned ? "text-slate-400" : "text-brand")} aria-hidden />
                      <span className={featured ? "text-indigo-50" : planned ? "" : "text-slate-700"}>{t(`plans.${plan.key}.points.${p}`)}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-8">
                  {planned ? (
                    <button type="button" disabled className="w-full cursor-not-allowed rounded-xl border border-slate-300 py-2.5 font-semibold text-slate-400">
                      {t("planned")}
                    </button>
                  ) : (
                    <WaitlistButton from="pricing" className="w-full" variant={featured ? "light" : "primary"} />
                  )}
                </div>
              </div>
            </Reveal>
          );
        })}
      </div>
    </div>
  </section>
  );
};

export default Pricing;
