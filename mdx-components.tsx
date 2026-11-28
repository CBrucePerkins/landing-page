// How Markdown in a blog post turns into styled HTML. Required by @next/mdx at
// the project root. There's no Tailwind typography plugin here, so every
// element is styled explicitly, sized for long-form reading.
import type { MDXComponents } from "mdx/types";
import Link from "next/link";
import { Callout, PhoneShot, SignupBox } from "@/components/blog/PostComponents";

const components: MDXComponents = {
  // A post's title is the page's <h1>, so sections start at ##.
  h1: (props) => <h2 className="mt-14 scroll-mt-24 text-3xl font-extrabold tracking-tight text-ink [text-wrap:balance]" {...props} />,
  h2: (props) => <h2 className="mt-14 scroll-mt-24 text-[1.7rem] font-extrabold leading-tight tracking-tight text-ink [text-wrap:balance]" {...props} />,
  h3: (props) => <h3 className="mt-10 scroll-mt-24 text-xl font-bold text-ink [text-wrap:balance]" {...props} />,
  h4: (props) => <h4 className="mt-8 text-lg font-bold text-ink" {...props} />,
  p: (props) => <p className="mt-6 [text-wrap:pretty]" {...props} />,
  a: ({ href = "", ...props }) => {
    const cls = "font-medium text-brand underline decoration-brand/30 underline-offset-[3px] hover:decoration-brand";
    // Links within the site stay in the tab; links elsewhere open a new one.
    return href.startsWith("/") || href.startsWith("#") ? (
      <Link href={href} className={cls} {...props} />
    ) : (
      <a href={href} className={cls} target="_blank" rel="noopener noreferrer" {...props} />
    );
  },
  ul: (props) => <ul className="mt-6 list-disc space-y-2 pl-6 marker:text-brand/60" {...props} />,
  ol: (props) => <ol className="mt-6 list-decimal space-y-2 pl-6 marker:font-semibold marker:text-brand/70" {...props} />,
  li: (props) => <li className="pl-1.5 [&>p]:mt-2" {...props} />,
  strong: (props) => <strong className="font-semibold text-ink" {...props} />,
  blockquote: (props) => (
    <blockquote className="my-8 border-l-4 border-brand/30 pl-5 text-xl italic leading-relaxed text-slate-600 [&>p]:mt-0" {...props} />
  ),
  hr: () => <hr className="my-12 border-slate-200" />,
  // Markdown images: ![What it shows](/assets/blog/file.png). Put the files
  // in public/assets/blog/.
  img: ({ alt = "", ...props }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img alt={alt} loading="lazy" className="my-8 w-full rounded-2xl border border-slate-200" {...props} />
  ),
  code: (props) => <code className="rounded bg-slate-100 px-1.5 py-0.5 text-[0.9em] text-ink" {...props} />,
  pre: (props) => (
    <pre className="my-8 overflow-x-auto rounded-xl bg-ink p-5 text-sm leading-relaxed text-slate-100 [&>code]:bg-transparent [&>code]:p-0 [&>code]:text-inherit" {...props} />
  ),
  // Tables scroll sideways on their own on small screens, never the page.
  table: (props) => (
    <div className="my-8 overflow-x-auto rounded-xl border border-slate-200">
      <table className="w-full border-collapse text-left text-base tabular-nums" {...props} />
    </div>
  ),
  th: (props) => <th className="border-b border-slate-200 bg-slate-50 px-4 py-3 font-semibold text-ink" {...props} />,
  td: (props) => <td className="border-b border-slate-100 px-4 py-3 align-top" {...props} />,

  Callout,
  PhoneShot,
  SignupBox,
};

export function useMDXComponents(): MDXComponents {
  return components;
}
