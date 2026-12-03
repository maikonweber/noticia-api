import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FeedView } from "@/components/feed/FeedView";
import { fetchArticles } from "@/lib/api/client";
import type { ArticlesResponse, Category } from "@/lib/api/types";
import { CATEGORIES } from "@/lib/categories";
import { buildCategoryMetadata } from "@/lib/seo";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ topic?: string; q?: string }>;
};

const VALID = new Set(CATEGORIES.map((c) => c.id));

function cleanQuery(q: string | undefined): string | undefined {
  const v = (q ?? "").trim().slice(0, 80);
  return v || undefined;
}

export function generateStaticParams() {
  return CATEGORIES.map((c) => ({ slug: c.id }));
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { slug } = await params;
  if (!VALID.has(slug as Category)) {
    return { title: "Categoria não encontrada" };
  }
  const sp = await searchParams;
  if (cleanQuery(sp.q)) {
    // Resultado de busca: não indexar; canonical = categoria
    return {
      ...buildCategoryMetadata(slug),
      robots: { index: false, follow: true },
    };
  }
  if (slug === "animes" && sp.topic === "one-piece") {
    const base = buildCategoryMetadata(slug);
    return {
      ...base,
      title: "One Piece — notícias e spoilers",
      description:
        "Notícias, capítulos e spoilers de One Piece. Títulos com spoiler ficam ocultos até você revelar.",
    };
  }
  return buildCategoryMetadata(slug);
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { slug } = await params;
  if (!VALID.has(slug as Category)) notFound();

  const category = slug as Category;
  const sp = await searchParams;
  const topic = category === "animes" && sp.topic === "one-piece" ? "one-piece" as const : undefined;
  const initialQuery = cleanQuery(sp.q);
  let initialArticles: ArticlesResponse | undefined;
  try {
    if (initialQuery) throw new Error("busca: carregada no cliente");
    initialArticles = await fetchArticles({
      category,
      topic,
      onePiece: topic === "one-piece" || undefined,
      page: 1,
      limit: 20,
    });
  } catch {
    initialArticles = undefined;
  }

  return (
    <FeedView
      key={`${category}:${topic ?? "all"}:${initialQuery ?? ""}`}
      initialQuery={initialQuery}
      category={category}
      topic={topic}
      initialArticles={initialArticles}
    />
  );
}
