import type { Metadata } from "next";
import { PostIndex } from "@/components/blog/PostIndex";
import { formatDate, getPosts, readingTime } from "@/lib/posts";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Blog — Abel Bekele",
  description: "Writing on AI engineering, automation, RLHF and the tools worth your time.",
};

const TICKER = ["AI tools", "Automation", "Startups", "RLHF", "Open source", "Python", "Claude Code", "Agents"];

export default async function BlogPage() {
  const posts = await getPosts();
  const items = posts.map((p) => ({
    slug: p.slug,
    title: p.title,
    excerpt: p.excerpt,
    tags: p.tags,
    date: formatDate(p.published_at),
    minutes: readingTime(p.content),
  }));
  const words = posts.reduce((n, p) => n + p.content.split(/\s+/).length, 0);

  return (
    <div className="pb-10">
      {/* hero */}
      <section className="pt-16 md:pt-24">
        <div className="label flex flex-wrap items-center gap-x-6 gap-y-2 text-muted">
          <span className="flex items-center gap-2">
            <span className="size-2 rounded-full bg-accent [animation:pulse-dot_1.6s_ease-in-out_infinite]" />
            Fresh drops, no fluff
          </span>
          <span>{posts.length} posts</span>
          <span>{Math.round(words / 1000)}k words</span>
          {items[0] && <span>Updated {items[0].date}</span>}
        </div>

        <h1 className="display mt-8 text-[clamp(4rem,17vw,17rem)] leading-[0.82] tracking-[-0.05em]">
          <span className="block overflow-hidden pb-[0.06em]">
            <span className="rise">The</span>
          </span>
          <span className="block overflow-hidden pb-[0.06em]">
            <span className="rise text-transparent [-webkit-text-stroke:2px_var(--fg)]" style={{ "--d": "0.08s" } as React.CSSProperties}>
              Log
            </span>
            <span className="rise text-accent" style={{ "--d": "0.16s" } as React.CSSProperties}>.</span>
          </span>
        </h1>

        <div className="mt-10 grid gap-6 md:grid-cols-2 md:items-end">
          <p className="fade-up max-w-md text-xl leading-relaxed text-muted md:text-2xl" style={{ "--d": "0.3s" } as React.CSSProperties}>
            Notes on AI tools, automation and building things that ship. Written for people who&apos;d rather
            <span className="text-fg"> do </span>than scroll.
          </p>
          <a
            href="#newsletter"
            className="fade-up label justify-self-start rounded-full border border-line-strong px-5 py-3 transition-colors hover:border-accent hover:text-accent md:justify-self-end"
            style={{ "--d": "0.4s" } as React.CSSProperties}
          >
            ✦ Get new posts by email
          </a>
        </div>
      </section>

      {/* sticker-tape ticker */}
      <div className="-mx-[var(--gutter)] my-16 -rotate-2 overflow-hidden bg-accent py-3 text-accent-ink md:my-20" aria-hidden>
        <div className="flex w-max animate-[marquee_28s_linear_infinite]">
          {[0, 1].map((k) => (
            <div key={k} className="display flex shrink-0 items-center text-xl md:text-2xl">
              {[...TICKER, ...TICKER].map((t, i) => (
                <span key={i} className="flex items-center whitespace-nowrap px-5">
                  {t}
                  <span className="ml-10">✦</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      <PostIndex posts={items} />
    </div>
  );
}
