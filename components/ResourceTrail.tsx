// "Free resources / This page", above a free tool's heading.
export default function ResourceTrail({ title }: { title: string }) {
  return (
    <nav aria-label="Breadcrumb" className="text-sm font-medium text-slate-500">
      <a href="/free-resources" className="text-brand underline-offset-4 hover:underline">
        Free resources
      </a>
      <span aria-hidden className="mx-2">
        /
      </span>
      <span aria-current="page">{title}</span>
    </nav>
  );
}
