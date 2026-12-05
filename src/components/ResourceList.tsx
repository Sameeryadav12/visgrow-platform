type Item = {
  id?: string | null;
  title: string;
  url?: string | null;
  file?: unknown;
};

/**
 * "Downloads & links" for a lesson/module. A pasted link or an uploaded
 * document both work. Uploaded documents are private: they go through
 * /api/portal/course-file/[id], which checks the student owns the course.
 */
export default function ResourceList({
  resources,
  className = "mt-6",
}: {
  resources: Item[] | null | undefined;
  className?: string;
}) {
  const items = (resources ?? [])
    .map((r, i) => {
      const link = (r.url ?? "").trim();
      const f = r.file as { id?: number | string } | number | string | null | undefined;
      const fileId = f && typeof f === "object" ? f.id : f;
      const href = link || (fileId ? `/api/portal/course-file/${fileId}` : "");
      return href ? { key: r.id ?? `${i}-${href}`, title: r.title, href, isFile: !link } : null;
    })
    .filter((x): x is { key: string; title: string; href: string; isFile: boolean } => x !== null);

  if (!items.length) return null;

  return (
    <section className={`${className} rounded-[18px] bg-white p-7 lg:p-8`}>
      <h2 className="mb-1 text-[20px] text-[var(--color-ink)]">Downloads &amp; links</h2>
      <p className="mb-4 text-[13.5px] text-brand-sub">Resources for this module.</p>
      <ul className="flex flex-col gap-2.5">
        {items.map((r) => (
          <li key={r.key}>
            <a
              href={r.href}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 rounded-[10px] border-[1.5px] border-[var(--color-line)] px-4 py-3.5 text-[14px] font-semibold text-[var(--color-ink)] transition-colors hover:border-brand-purple hover:text-brand-purple"
            >
              <span aria-hidden="true">{r.isFile ? "📄" : "🔗"}</span>
              {r.title}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
