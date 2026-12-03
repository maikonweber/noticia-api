import Link from "next/link";
import { ArticleImage } from "@/components/articles/ArticleImage";
import { InlineBanner } from "@/components/banners/InlineBanner";
import { RelativeTime } from "@/components/ui/RelativeTime";
import type { TrendingStory } from "@/lib/api/types";
import { getArticlePreview } from "@/lib/articles";
import { CATEGORY_LABEL } from "@/lib/categories";
import { articlePath, categoryPath } from "@/lib/seo";

function searchHref(term: string) {
  return `${categoryPath("tecnologia")}?q=${encodeURIComponent(term)}`;
}

/** Lista das histórias em alta (cada uma com a matéria principal e a cobertura de outras fontes). */
export function TrendingStories({ stories }: { stories: TrendingStory[] }) {
  return (
    <ol className="space-y-4" aria-label="Histórias em alta">
      {stories.map((story, index) => {
        const lead = story.lead;
        const categoryLabel = CATEGORY_LABEL[story.category] ?? story.category;
        const preview = getArticlePreview(lead, 220);
        return (
          <li key={`${story.rank}-${lead.id}`} className="contents">
            <article className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5">
              <div className="flex items-start gap-3 sm:gap-4">
                <span
                  className="font-display flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-sm font-bold text-[var(--accent-fg)]"
                  aria-label={`Posição ${story.rank}`}
                >
                  {story.rank}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="mb-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[var(--muted)]">
                    <Link
                      href={categoryPath(story.category)}
                      className="rounded-full bg-[var(--elevated)] px-2 py-0.5 font-medium hover:text-[var(--foreground)]"
                    >
                      {categoryLabel}
                    </Link>
                    <span className="font-semibold text-[var(--accent-soft)]">
                      {story.sourceCount} fontes · {story.articleCount} notícias
                    </span>
                    <span aria-hidden>·</span>
                    <RelativeTime iso={story.newestAt} />
                  </div>

                  <div className="flex flex-col gap-3 sm:flex-row sm:gap-4">
                    <ArticleImage
                      src={lead.imageUrl}
                      alt=""
                      className="aspect-[16/9] w-full shrink-0 rounded-xl sm:aspect-[4/3] sm:w-44"
                    />
                    <div className="min-w-0 flex-1">
                      <h2 className="text-lg font-bold leading-snug tracking-tight sm:text-xl">
                        <Link
                          href={articlePath(lead.id)}
                          className="text-[var(--foreground)] hover:text-[var(--accent-soft)]"
                        >
                          {lead.title}
                        </Link>
                      </h2>
                      {lead.sourceName ? (
                        <p className="mt-1 text-xs text-[var(--muted)]">{lead.sourceName}</p>
                      ) : null}
                      {preview ? (
                        <p className="mt-2 line-clamp-3 text-sm text-[var(--muted)]">{preview}</p>
                      ) : null}
                    </div>
                  </div>

                  {story.items.length > 0 ? (
                    <div className="mt-4 border-t border-[var(--border)] pt-3">
                      <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">
                        Como outras fontes cobriram
                      </p>
                      <ul className="space-y-1.5 text-sm">
                        {story.items.map((item) => (
                          <li key={item.id} className="flex gap-2">
                            <span aria-hidden className="text-[var(--muted)]">
                              ›
                            </span>
                            <Link
                              href={articlePath(item.id)}
                              className="min-w-0 text-[var(--foreground)] hover:text-[var(--accent-soft)]"
                            >
                              <span className="line-clamp-2">{item.title}</span>
                              {item.sourceName ? (
                                <span className="text-xs text-[var(--muted)]"> — {item.sourceName}</span>
                              ) : null}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}

                  {story.keywords.length > 0 ? (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {story.keywords.slice(0, 4).map((kw) => (
                        <Link
                          key={kw}
                          href={searchHref(kw)}
                          className="inline-flex min-h-8 items-center rounded-full border border-[var(--border)] px-2.5 text-xs text-[var(--muted)] hover:border-[var(--accent)] hover:text-[var(--foreground)]"
                        >
                          #{kw}
                        </Link>
                      ))}
                    </div>
                  ) : null}
                </div>
              </div>
            </article>
            {index === 2 ? <InlineBanner page={3} variant="card" /> : null}
          </li>
        );
      })}
    </ol>
  );
}
