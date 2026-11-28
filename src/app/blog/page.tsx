import type { Metadata } from "next";
import Link from "next/link";
import { formatDate, getPosts, readingTime } from "@/lib/posts";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Blog — Abel Bekele",
  description: "Writing on AI engineering, automation, RLHF and Python.",
};

export default async function BlogPage() {
  const posts = await getPosts();
  return (
    <div className="mx-auto max-w-5xl py-20 md:py-28">
      <p className="label text-muted">Journal</p>
      <h1 className="display mt-6 text-5xl md:text-7xl">Writing</h1>
      <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">
        Notes on AI engineering, automation, model training and the things I build along the way.
      </p>

      <ul className="mt-16 border-t border-line">
        {posts.length === 0 && <li className="py-10 text-muted">No posts yet.</li>}
        {posts.map((p) => (
          <li key={p.slug} className="border-b border-line">
            <Link href={`/blog/${p.slug}`} className="group grid gap-4 py-10 md:grid-cols-[180px_1fr_auto] md:gap-10">
              <time className="label text-faint" dateTime={p.published_at}>{formatDate(p.published_at)}</time>
              <div>
                <h2 className="text-2xl font-medium tracking-tight transition-opacity group-hover:opacity-70 md:text-3xl">
                  {p.title}
                </h2>
                <p className="mt-3 max-w-2xl leading-relaxed text-muted">{p.excerpt}</p>
                <div className="mt-5 flex flex-wrap gap-2">
                  {p.tags.map((t) => (
                    <span key={t} className="label rounded-full border border-line-strong px-3 py-1 text-[11px] text-muted">{t}</span>
                  ))}
                </div>
              </div>
              <span className="label hidden text-faint transition-transform group-hover:translate-x-1 md:block">
                {readingTime(p.content)} min →
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
