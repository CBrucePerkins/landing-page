import { useTranslations } from "next-intl";
import { BETA_START } from "@/lib/beta";
import WaitlistButton from "./WaitlistButton";

// A low-key closed beta invitation shown right after a free tool has done
// its job, when the visitor has just seen what it's worth. Not printed.
export default function SignupNudge({ title, children, from }: { title: string; children: React.ReactNode; from: string }) {
  const t = useTranslations("SignupNudge");
  return (
    <aside className="flex flex-col gap-4 rounded-2xl border border-indigo-100 bg-brand-soft p-5 sm:flex-row sm:items-center sm:justify-between sm:gap-6 sm:p-6 print:hidden">
      <div className="max-w-xl">
        <p className="text-lg font-bold text-ink [text-wrap:balance]">{title}</p>
        <p className="mt-1.5 text-[15px] leading-relaxed text-slate-600 [text-wrap:pretty]">
          {children} {t("starts", { start: BETA_START })}
        </p>
      </div>
      <WaitlistButton from={from} className="shrink-0 self-start sm:self-auto">
        {t("join")}
      </WaitlistButton>
    </aside>
  );
}
