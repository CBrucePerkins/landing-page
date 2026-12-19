// Components a blog post can use by name in its .mdx file, e.g.
//   <Callout title="Tip">Send the policy before the first lesson.</Callout>
//   <PhoneShot name="practice" caption="A student's practice list" />
//   <SignupBox />
// They're registered in mdx-components.tsx, so posts don't import them.
import { FaInfoCircle, FaLightbulb, FaExclamationTriangle } from "react-icons/fa";
import { twMerge } from "tailwind-merge";
import { PhoneFrame } from "../Frames";
import Screen from "../Screen";
import WaitlistButton from "../WaitlistButton";
import { betaStartIn } from "@/lib/beta";

const CALLOUTS = {
  tip: { icon: FaLightbulb, cls: "border-emerald-200 bg-emerald-50", iconCls: "text-emerald-600" },
  note: { icon: FaInfoCircle, cls: "border-indigo-200 bg-brand-soft", iconCls: "text-brand" },
  warning: { icon: FaExclamationTriangle, cls: "border-amber-200 bg-amber-50", iconCls: "text-amber-600" },
};

/** A highlighted aside. `type` is "tip", "note" (default) or "warning". */
export function Callout({
  type = "note",
  title,
  children,
}: {
  type?: keyof typeof CALLOUTS;
  title?: string;
  children: React.ReactNode;
}) {
  const c = CALLOUTS[type] ?? CALLOUTS.note;
  return (
    <aside className={twMerge("my-8 flex gap-4 rounded-2xl border p-5 sm:p-6", c.cls)}>
      <c.icon className={twMerge("mt-1 h-5 w-5 shrink-0", c.iconCls)} aria-hidden />
      <div className="min-w-0 text-[17px] leading-relaxed text-slate-700 [&>p:first-child]:mt-0 [&>p]:mt-3">
        {title && <p className="font-bold text-ink">{title}</p>}
        {children}
      </div>
    </aside>
  );
}

/**
 * An app screenshot in a phone frame. `name` is a file in
 * public/assets/landing/ (without the extension), the same captures the home
 * page uses: practice, schedule, payments, policy, messages, files-open, ...
 */
export function PhoneShot({ name, caption, alt }: { name: string; caption?: string; alt?: string }) {
  return (
    <figure className="my-10 flex flex-col items-center">
      <PhoneFrame className="w-[230px] sm:w-[250px]">
        <Screen name={name} alt={alt ?? caption ?? ""} label={name} sizes="250px" />
      </PhoneFrame>
      {caption && <figcaption className="mt-4 max-w-sm text-center text-sm text-slate-500">{caption}</figcaption>}
    </figure>
  );
}

/** The closed beta signup, as a box inside a post. Optional custom text. */
export function SignupBox({ title, children }: { title?: string; children?: React.ReactNode }) {
  return (
    <aside className="my-10 rounded-2xl bg-gradient-to-br from-brand-dark to-brand p-6 text-white sm:p-8">
      <p className="text-xl font-extrabold tracking-tight">{title ?? "Try MusiOS with your students"}</p>
      <div className="mt-2 text-indigo-100/85 [&>p]:mt-0">
        {children ?? (
          <p>
            Practice, scheduling, payments and your studio policy in one app for you and your students. Closed beta
            starts {betaStartIn("en")}.
          </p>
        )}
      </div>
      <WaitlistButton variant="light" className="mt-5" from="post-box" />
    </aside>
  );
}
