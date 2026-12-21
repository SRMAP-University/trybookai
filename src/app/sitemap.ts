import type { MetadataRoute } from "next";
import { db } from "@/lib/db";
import { BLOG_POSTS } from "@/lib/blogs";
import { genreToSlug, getAppUrl } from "@/lib/book-public";
import { isListableBook } from "@/lib/showcase-quality";

const STATIC_UPDATED = new Date("2026-09-13");

// Regenerate hourly so newly published books show up without a redeploy.
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = getAppUrl();

  let books: Array<{
    slug: string;
    updatedAt: Date;
    title: string;
    description: string | null;
    genre: string | null;
  }> = [];
  let genreRows: Array<{ genre: string | null }> = [];
  try {
    [books, genreRows] = await Promise.all([
      db.book.findMany({
        // Skip placeholder pages for books with no finished chapters (they're noindex).
        where: { isPublic: true, chapters: { some: { status: "COMPLETED" } } },
        select: {
          slug: true,
          updatedAt: true,
          title: true,
          description: true,
          genre: true,
        },
        orderBy: { updatedAt: "desc" },
        take: 5000,
      }),
      db.book.groupBy({
        by: ["genre"],
        where: { isPublic: true, genre: { not: null } },
      }),
    ]);
  } catch (error) {
    // Builds without a database (Vercel previews) still get the static pages;
    // the next revalidation fills in the books.
    console.warn(
      "[sitemap] database unavailable; listing static pages only:",
      error instanceof Error ? error.message : error
    );
  }

  // Placeholder titles and adult books are noindex on their own page; keep
  // them out of the sitemap too.
  books = books.filter(isListableBook);

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: base, lastModified: STATIC_UPDATED, changeFrequency: "weekly", priority: 1 },
    {
      url: `${base}/books`,
      lastModified: books[0]?.updatedAt ?? STATIC_UPDATED,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${base}/features`,
      lastModified: STATIC_UPDATED,
      changeFrequency: "monthly",
      priority: 0.85,
    },
    {
      url: `${base}/faq`,
      lastModified: STATIC_UPDATED,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${base}/blog`,
      lastModified: STATIC_UPDATED,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: `${base}/about`,
      lastModified: STATIC_UPDATED,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${base}/download`,
      lastModified: STATIC_UPDATED,
      changeFrequency: "monthly",
      priority: 0.75,
    },
    {
      url: `${base}/privacy`,
      lastModified: STATIC_UPDATED,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${base}/terms`,
      lastModified: STATIC_UPDATED,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${base}/refund`,
      lastModified: STATIC_UPDATED,
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];

  const genreRoutes: MetadataRoute.Sitemap = genreRows
    .filter((row): row is { genre: string } => Boolean(row.genre))
    .map((row) => ({
      url: `${base}/books/genre/${genreToSlug(row.genre)}`,
      lastModified: STATIC_UPDATED,
      changeFrequency: "weekly" as const,
      priority: 0.75,
    }));

  const bookRoutes: MetadataRoute.Sitemap = books.map((book) => ({
    url: `${base}/books/${book.slug}`,
    lastModified: book.updatedAt,
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  const blogRoutes: MetadataRoute.Sitemap = BLOG_POSTS.map((post) => ({
    url: `${base}/blog/${post.slug}`,
    lastModified: new Date(post.updatedAt ?? post.publishedAt),
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));

  return [...staticRoutes, ...genreRoutes, ...bookRoutes, ...blogRoutes];
}
