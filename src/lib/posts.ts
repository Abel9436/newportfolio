import { neon } from "@neondatabase/serverless";

const sql = neon(process.env.DATABASE_URL!);

export type Post = {
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  tags: string[];
  published_at: string;
};

export async function getPosts() {
  return (await sql`SELECT slug, title, excerpt, content, tags, published_at FROM posts
    WHERE published ORDER BY published_at DESC`) as Post[];
}

export async function getPost(slug: string) {
  const rows = (await sql`SELECT slug, title, excerpt, content, tags, published_at FROM posts
    WHERE published AND slug = ${slug}`) as Post[];
  return rows[0];
}

export const formatDate = (d: string) =>
  new Date(d).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });

export const readingTime = (text: string) => Math.max(1, Math.round(text.split(/\s+/).length / 220));
