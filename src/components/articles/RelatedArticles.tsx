import Link from "next/link";
import type { RelatedArticle } from "@/lib/api/types";
import { CATEGORY_LABEL } from "@/lib/categories";
import { RelativeTime } from "@/components/ui/RelativeTime";
import { ArticleImage } from "@/components/articles/ArticleImage";
import { SpoilerBadge, SpoilerReveal } from "@/components/articles/SpoilerReveal";

/** Bloco "Leia também" da página da notícia (GET /articles/:id/related). */
export function RelatedArticles({
  items,
  categoryLabel,
}: {
  items: RelatedArticle[];
  categoryLabel: string;
}) {
  if (items.length === 0) return null;
  const hasTopic = items.some((i) => i.relatedBy === "topic");

  return (
    <section aria-labelledby="related-heading" className="mt-10">
      <h2
        id="related-heading"
        className="mb-1 text-lg font-bold tracking-tight"
      >
        Leia também
      </h2>
      <p className="mb-4 text-xs text-[var(--muted)]">
        {hasTopic
          ? "Notícias sobre o mesmo assunto em outras fontes"
          : `Mais recentes em ${categoryLabel}`}
      </p>
      <ul className="grid gap-3 sm:grid-cols-2">
        {items.map((item) => {
          const iso = item.publishedAt ?? item.collectedAt;
          const spoiler = Boolean(item.isSpoiler);
          return (
            <li
              key={item.id}
              className="group relative rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3 transition-shadow hover:shadow-md hover:shadow-black/5"
            >
              <div className="flex gap-3">
                <ArticleImage
                  src={item.imageUrl}
                  alt=""
                  reserve
                  spoiler={spoiler}
                  className="h-16 w-24 flex-shrink-0 rounded-md"
                />
                <div className="min-w-0 flex-1">
                  <div className="mb-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[var(--muted)]">
                    <span className="rounded-full bg-[var(--elevated)] px-2 py-0.5 font-medium">
                      {CATEGORY_LABEL[item.category] ?? item.category}
                    </span>
                    {spoiler ? <SpoilerBadge /> : null}
                    {item.sourceName ? (
                      <span className="line-clamp-1">{item.sourceName}</span>
                    ) : null}
                    <span aria-hidden>·</span>
                    <RelativeTime iso={iso} />
                  </div>
                  <h3 className="text-sm font-semibold leading-snug">
                    <SpoilerReveal enabled={spoiler}>
                      <Link
                        href={`/articles/${item.id}`}
                        className="line-clamp-3 text-[var(--foreground)] after:absolute after:inset-0 after:rounded-xl after:content-[''] hover:text-[var(--accent-soft)]"
                        data-related-by={item.relatedBy}
                      >
                        {item.title}
                      </Link>
                    </SpoilerReveal>
                  </h3>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
