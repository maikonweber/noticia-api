import type { Metadata } from "next";
import Link from "next/link";
import { TrendingStories } from "@/components/trending/TrendingStories";
import { JsonLd } from "@/components/seo/JsonLd";
import { fetchTrending } from "@/lib/api/client";
import { categoryPath, SITE_NAME, absoluteUrl, articlePath, buildBreadcrumbJsonLd } from "@/lib/seo";

// Os IDs das notícias mudam com a ingestão; a página é regenerada a cada 5 min.
export const revalidate = 300;

const TITLE = "Em alta agora: as notícias mais comentadas do dia";
const DESCRIPTION =
  "As histórias que mais veículos estão cobrindo nas últimas 24 horas, reunidas por assunto, com os links de cada fonte, mais os termos que mais subiram hoje.";

export const metadata: Metadata = {
  title: "Em alta agora",
  description: DESCRIPTION,
  alternates: { canonical: "/em-alta" },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    title: `${TITLE} · ${SITE_NAME}`,
    description: DESCRIPTION,
    url: "/em-alta",
    locale: "pt_BR",
  },
  twitter: { card: "summary", title: `${TITLE} · ${SITE_NAME}`, description: DESCRIPTION },
};

export default async function TrendingPage() {
  const data = await fetchTrending({ limit: 12, hours: 24 });
  const stories = (data?.stories ?? []).filter((s) => !s.lead.isSpoiler);
  const topics = data?.topics ?? [];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: TITLE,
    description: DESCRIPTION,
    url: absoluteUrl("/em-alta"),
    inLanguage: "pt-BR",
    mainEntity: {
      "@type": "ItemList",
      itemListElement: stories.map((s, i) => ({
        "@type": "ListItem",
        position: i + 1,
        url: absoluteUrl(articlePath(s.lead.id)),
        name: s.lead.title,
      })),
    },
  };

  return (
    <div className="space-y-6">
      <JsonLd data={jsonLd} />
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: SITE_NAME, path: categoryPath("tecnologia") },
          { name: "Em alta", path: "/em-alta" },
        ])}
      />

      <header className="space-y-2">
        <h1 className="text-[1.6rem] font-bold leading-tight tracking-tight sm:text-3xl">
          Em alta agora
        </h1>
        <p className="text-sm text-[var(--muted)]">
          Histórias cobertas por várias fontes nas últimas 24 horas, agrupadas por assunto.
          Atualizado a cada poucos minutos.
        </p>
      </header>

      {topics.length > 0 ? (
        <section aria-labelledby="topics-heading" className="space-y-2">
          <h2 id="topics-heading" className="text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">
            Assuntos que subiram hoje
          </h2>
          <ul className="flex flex-wrap gap-2">
            {topics.slice(0, 12).map((t) => (
              <li key={t.term}>
                <Link
                  href={`${categoryPath("tecnologia")}?q=${encodeURIComponent(t.term)}`}
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 text-sm hover:border-[var(--accent)]"
                  title={`${t.count} notícias em ${t.sourceCount} fontes`}
                >
                  <span aria-hidden className="text-[var(--accent-soft)]">↗</span>
                  {t.term}
                  <span className="text-xs text-[var(--muted)]">{t.count}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {stories.length > 0 ? (
        <TrendingStories stories={stories} />
      ) : (
        <div className="rounded-2xl border border-dashed border-[var(--border)] p-8 text-center">
          <p className="font-semibold">
            {data ? "Nenhuma história em destaque neste momento." : "Não foi possível carregar as notícias em alta."}
          </p>
          <p className="mt-1 text-sm text-[var(--muted)]">
            Volte em alguns minutos ou veja as últimas notícias.
          </p>
          <Link
            href={categoryPath("tecnologia")}
            className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-[var(--accent)] px-4 text-sm font-semibold text-[var(--accent-fg)] hover:opacity-90"
          >
            Ver últimas notícias
          </Link>
        </div>
      )}

      <p className="text-xs text-[var(--muted)]">
        Como funciona: agrupamos notícias recentes cujos títulos tratam do mesmo assunto e
        ordenamos pelo número de fontes diferentes e pela atualidade. Os links levam às
        matérias do {SITE_NAME}, que apontam para a fonte original.
      </p>
    </div>
  );
}
