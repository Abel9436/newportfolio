"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Cover } from "./Cover";

export type IndexPost = {
  slug: string;
  title: string;
  excerpt: string;
  tags: string[];
  date: string;
  minutes: number;
};

function Tag({ children, tilt = 0 }: { children: React.ReactNode; tilt?: number }) {
  return (
    <span
      style={{ rotate: `${tilt}deg` }}
      className="label inline-block rounded-full border border-current px-3 py-1 text-[10.5px]"
    >
      {children}
    </span>
  );
}

export function PostIndex({ posts }: { posts: IndexPost[] }) {
  const [tag, setTag] = useState("All");
  const [q, setQ] = useState("");

  const tags = useMemo(() => {
    const count = new Map<string, number>();
    posts.forEach((p) => p.tags.forEach((t) => count.set(t, (count.get(t) ?? 0) + 1)));
    return [["All", posts.length] as const, ...[...count].sort((a, b) => b[1] - a[1]).slice(0, 6)];
  }, [posts]);

  const shown = posts.filter(
    (p) =>
      (tag === "All" || p.tags.includes(tag)) &&
      (p.title + " " + p.excerpt).toLowerCase().includes(q.trim().toLowerCase()),
  );
  const [featured, ...rest] = shown;
  const number = (slug: string) => posts.findIndex((p) => p.slug === slug);

  return (
    <div>
      {/* filters */}
      <div className="fade-up flex flex-col gap-5 border-y border-line py-6 md:flex-row md:items-center md:justify-between" style={{ "--d": "0.5s" } as React.CSSProperties}>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by topic">
          {tags.map(([t, n]) => (
            <button
              key={t}
              onClick={() => setTag(t)}
              aria-pressed={tag === t}
              className={`label rounded-full border px-4 py-2 transition-all duration-300 ${
                tag === t
                  ? "border-accent bg-accent text-accent-ink"
                  : "border-line-strong text-muted hover:-translate-y-0.5 hover:border-fg hover:text-fg"
              }`}
            >
              {t} <sup className="opacity-60">{n}</sup>
            </button>
          ))}
        </div>
        <label className="relative md:w-72">
          <span className="sr-only">Search posts</span>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search the archive…"
            className="w-full rounded-full border border-line-strong bg-transparent py-2.5 pl-5 pr-10 text-[15px] outline-none transition-colors placeholder:text-faint focus:border-accent"
          />
          <span aria-hidden className="label absolute right-4 top-1/2 -translate-y-1/2 text-faint">⌕</span>
        </label>
      </div>

      {!featured && (
        <p className="py-24 text-center text-xl text-muted">
          Nothing here yet. Try another word <span className="text-accent">✦</span>
        </p>
      )}

      {/* featured */}
      {featured && (
        <Link
          href={`/blog/${featured.slug}`}
          className="fade-up group mt-10 grid overflow-hidden rounded-[28px] border border-line-strong transition-colors hover:border-accent md:grid-cols-[1.1fr_1fr]"
          style={{ "--d": "0.65s" } as React.CSSProperties}
        >
          <Cover
            slug={featured.slug}
            index={number(featured.slug)}
            className="aspect-[4/3] transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03] md:aspect-auto md:min-h-[440px]"
          />
          <div className="flex flex-col justify-between gap-10 p-7 md:p-10">
            <div>
              <div className="flex items-center gap-3">
                <span className="label rounded-full bg-accent px-3 py-1 text-[10.5px] text-accent-ink">Latest drop</span>
                <span className="label text-faint">{featured.date}</span>
              </div>
              <h2 className="mt-6 text-[clamp(1.8rem,3.4vw,3rem)] font-semibold leading-[1.05] tracking-[-0.03em]">
                {featured.title}
              </h2>
              <p className="mt-5 max-w-lg text-[17px] leading-relaxed text-muted">{featured.excerpt}</p>
            </div>
            <div className="flex items-end justify-between gap-4">
              <div className="flex flex-wrap gap-2 text-muted">
                {featured.tags.map((t, i) => (
                  <Tag key={t} tilt={i % 2 ? 3 : -3}>{t}</Tag>
                ))}
              </div>
              <span className="grid size-16 shrink-0 place-items-center rounded-full bg-fg text-2xl text-bg transition-all duration-500 group-hover:rotate-[-45deg] group-hover:bg-accent group-hover:text-accent-ink">
                →
              </span>
            </div>
          </div>
        </Link>
      )}

      {/* the rest */}
      {rest.length > 0 && (
        <>
          <div className="mt-24 flex items-baseline justify-between">
            <p className="label text-muted">The archive</p>
            <p className="label text-faint">{rest.length} more</p>
          </div>
          <ul className="mt-6 border-t border-line">
            {rest.map((p, i) => (
              <li key={p.slug} className="fade-up border-b border-line" style={{ "--d": `${0.75 + i * 0.08}s` } as React.CSSProperties}>
                <Link
                  href={`/blog/${p.slug}`}
                  className="group relative grid gap-6 overflow-hidden px-2 py-9 md:grid-cols-[90px_1fr_220px] md:items-center md:px-5"
                >
                  {/* fill that wipes up from the bottom on hover */}
                  <span aria-hidden className="absolute inset-0 origin-bottom scale-y-0 bg-fg transition-transform duration-500 ease-[cubic-bezier(0.7,0,0.2,1)] group-hover:scale-y-100" />
                  <span className="display relative text-4xl text-transparent transition-colors duration-500 [-webkit-text-stroke:1px_var(--fg)] group-hover:[-webkit-text-stroke:1px_var(--bg)]">
                    {String(number(p.slug) + 1).padStart(2, "0")}
                  </span>
                  <div className="relative transition-colors duration-500 group-hover:text-bg">
                    <div className="label flex gap-3 text-faint transition-colors duration-500 group-hover:text-bg/60">
                      <span>{p.date}</span>
                      <span>·</span>
                      <span>{p.minutes} min</span>
                    </div>
                    <h3 className="mt-3 text-[clamp(1.4rem,2.4vw,2.2rem)] font-semibold leading-[1.1] tracking-[-0.025em] transition-transform duration-500 group-hover:translate-x-2">
                      {p.title}
                    </h3>
                    <p className="mt-3 max-w-2xl leading-relaxed text-muted transition-colors duration-500 group-hover:text-bg/70">{p.excerpt}</p>
                  </div>
                  <div className="relative flex items-center justify-between gap-4 md:justify-end">
                    <div className="flex flex-wrap gap-2 text-muted transition-colors duration-500 group-hover:text-bg md:justify-end">
                      {p.tags.slice(0, 2).map((t, j) => (
                        <Tag key={t} tilt={j % 2 ? 4 : -4}>{t}</Tag>
                      ))}
                    </div>
                    <span className="text-2xl transition-all duration-500 group-hover:translate-x-1 group-hover:text-accent">↗</span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
