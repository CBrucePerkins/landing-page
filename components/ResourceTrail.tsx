import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

// "Free resources / This page", above a free tool's heading.
export default function ResourceTrail({ title }: { title: string }) {
  const t = useTranslations("ResourceTrail");
  return (
    <nav aria-label={t("label")} className="text-sm font-medium text-slate-500">
      <Link href="/free-resources" className="text-brand underline-offset-4 hover:underline">
        {t("resources")}
      </Link>
      <span aria-hidden className="mx-2">
        /
      </span>
      <span aria-current="page">{title}</span>
    </nav>
  );
}
