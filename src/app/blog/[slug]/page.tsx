import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Cover } from "@/components/blog/Cover";
import { CopyButton, CopyLink, ReadingProgress } from "@/components/blog/PostTools";
import { formatDate, getPost, getPosts, readingTime } from "@/lib/posts";

export const revalidate = 60;

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const post = await getPost((await params).slug);
  if (!post) return {};
  return {
    title: `${post.title} — Abel Bekele`,
    description: post.excerpt,
    openGraph: { title: post.title, description: post.excerpt, type: "article", publishedTime: post.published_at },
  };
}

const anchor = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// `code` spans and bare URLs inside a paragraph
function inline(text: string) {
  return text.split(/(`[^`]+`|https?:\/\/\S+)/).map((part, i) =>
    part.startsWith("`") ? (
      <code key={i} className="rounded-md border border-line bg-raised px-1.5 py-0.5 font-mono text-[0.86em] text-fg">
        {part.slice(1, -1)}
      </code>
    ) : /^https?:\/\//.test(part) ? (
      <a
        key={i}
        href={part}
        target="_blank"
        rel="noopener noreferrer"
        className="break-all text-fg underline decoration-accent decoration-2 underline-offset-4 transition-colors hover:text-accent"
      >
        {part.replace(/^https?:\/\//, "")}
      </a>
    ) : (
      part
    ),
  );
}

const TIP = /^((?:cost-saving |pro )?tip|note|heads up):\s*/i;
const STEP = /^(\d+)\.\s+/;

export default async function PostPage({ params }: PageProps<"/blog/[slug]">) {
  const { slug } = await params;
  const [post, all] = await Promise.all([getPost(slug), getPosts()]);
  if (!post) notFound();

  const index = all.findIndex((p) => p.slug === slug);
  const next = all.length > 1 ? all[(index + 1) % all.length] : undefined;

  // shortcut: content is plain text with blank-line paragraphs, "## "/"### " headings, ``` code blocks (no blank lines inside), "1. " steps, "Tip:" callouts, `code` and bare URLs; swap in a markdown renderer if posts need more
  const blocks = post.content.split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean);
  const sections = blocks.filter((b) => b.startsWith("## ")).map((b) => b.slice(3));
  const firstPara = blocks.findIndex((b) => !/^(#|```)/.test(b) && !STEP.test(b) && !TIP.test(b));
  const url = `https://abelo.tech/blog/${slug}`;
  let h2 = 0;

  return (
    <>
      <ReadingProgress />

      <article className="pt-10 md:pt-16">
        {/* hero */}
        <header className="mx-auto max-w-5xl">
          <Link href="/blog" className="label link-line text-muted hover:text-fg">← All posts</Link>

          <div className="fade-up mt-12 flex flex-wrap gap-2">
            {post.tags.map((t, i) => (
              <span
                key={t}
                style={{ rotate: `${i % 2 ? 3 : -3}deg` }}
                className={`label rounded-full px-3 py-1 text-[10.5px] ${i === 0 ? "bg-accent text-accent-ink" : "border border-line-strong text-muted"}`}
              >
                {t}
              </span>
            ))}
          </div>

          <h1
            className="fade-up mt-8 text-[clamp(2.4rem,6vw,5.6rem)] font-semibold leading-[0.98] tracking-[-0.045em]"
            style={{ "--d": "0.08s" } as React.CSSProperties}
          >
            {post.title}
          </h1>
          <p className="fade-up mt-8 max-w-3xl text-xl leading-relaxed text-muted md:text-2xl" style={{ "--d": "0.16s" } as React.CSSProperties}>
            {post.excerpt}
          </p>

          <div
            className="fade-up mt-10 flex flex-wrap items-center justify-between gap-6 border-y border-line py-5"
            style={{ "--d": "0.24s" } as React.CSSProperties}
          >
            <div className="flex items-center gap-4">
              <span className="display grid size-12 place-items-center rounded-full bg-fg text-sm text-bg">AB</span>
              <div>
                <p className="font-medium">Abel Bekele</p>
                <p className="label text-faint">
                  {formatDate(post.published_at)} · {readingTime(post.content)} min read
                </p>
              </div>
            </div>
            <div className="flex gap-2">
              <CopyLink />
              <a
                href={`https://x.com/intent/post?text=${encodeURIComponent(post.title)}&url=${encodeURIComponent(url)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="label rounded-full border border-line-strong px-4 py-2 transition-colors hover:border-accent hover:text-accent"
              >
                Share on X
              </a>
            </div>
          </div>
        </header>

        <Cover
          slug={post.slug}
          index={index}
          className="fade-up mx-auto mt-12 aspect-[16/9] max-w-5xl rounded-[28px] md:aspect-[21/9]"
        />

        {/* body + contents */}
        <div className="mx-auto mt-16 grid max-w-5xl grid-cols-[minmax(0,1fr)] gap-16 lg:grid-cols-[minmax(0,1fr)_220px]">
          <div className="max-w-[680px] space-y-7 text-[18px] leading-[1.8] text-fg/85">
            {blocks.map((b, i) => {
              if (b.startsWith("```")) {
                const code = b.replace(/^```\w*\n?|\n?```$/g, "");
                return (
                  <div key={i} className="overflow-hidden rounded-2xl border border-line-strong bg-raised">
                    <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
                      <div className="flex gap-1.5" aria-hidden>
                        <span className="size-2.5 rounded-full bg-fg/15" />
                        <span className="size-2.5 rounded-full bg-fg/15" />
                        <span className="size-2.5 rounded-full bg-accent" />
                      </div>
                      <CopyButton text={code} />
                    </div>
                    <pre className="overflow-x-auto p-5 font-mono text-[14px] leading-relaxed text-fg">
                      <code>{code}</code>
                    </pre>
                  </div>
                );
              }
              if (b.startsWith("## ")) {
                h2++;
                return (
                  <h2 key={i} id={anchor(b.slice(3))} className="scroll-mt-28 pt-10 text-[clamp(1.7rem,3vw,2.4rem)] font-semibold leading-tight tracking-[-0.03em] text-fg">
                    <span className="display mb-3 block text-sm text-accent">§{String(h2).padStart(2, "0")}</span>
                    {b.slice(3)}
                  </h2>
                );
              }
              if (b.startsWith("### ")) {
                return (
                  <h3 key={i} className="pt-3 text-xl font-semibold tracking-[-0.015em] text-fg">
                    {inline(b.slice(4))}
                  </h3>
                );
              }
              const tip = b.match(TIP);
              if (tip) {
                return (
                  <aside key={i} className="relative rounded-2xl border border-accent/40 bg-accent/[0.07] p-6 pl-7">
                    <span className="label mb-2 block text-accent">✦ {tip[1]}</span>
                    {inline(b.slice(tip[0].length))}
                  </aside>
                );
              }
              const step = b.match(STEP);
              if (step) {
                return (
                  <div key={i} className="flex gap-5">
                    <span className="display grid size-9 shrink-0 place-items-center rounded-full bg-accent text-sm text-accent-ink">
                      {step[1]}
                    </span>
                    <p className="pt-0.5">{inline(b.slice(step[0].length))}</p>
                  </div>
                );
              }
              return (
                <p
                  key={i}
                  className={
                    i === firstPara
                      ? "text-[20px] text-fg first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:text-[4.6rem] first-letter:font-semibold first-letter:leading-[0.82] first-letter:text-accent"
                      : undefined
                  }
                >
                  {inline(b)}
                </p>
              );
            })}
          </div>

          {sections.length > 1 && (
            <nav aria-label="On this page" className="hidden lg:block">
              <div className="sticky top-28">
                <p className="label text-faint">On this page</p>
                <ol className="mt-5 space-y-3 border-l border-line">
                  {sections.map((s, i) => (
                    <li key={s}>
                      <a href={`#${anchor(s)}`} className="-ml-px block border-l border-transparent pl-4 text-[14px] leading-snug text-muted transition-colors hover:border-accent hover:text-fg">
                        <span className="display mr-2 text-[10px] text-faint">{String(i + 1).padStart(2, "0")}</span>
                        {s}
                      </a>
                    </li>
                  ))}
                </ol>
              </div>
            </nav>
          )}
        </div>

        {/* author */}
        <div className="mx-auto mt-20 max-w-5xl">
          <div className="max-w-[680px] rounded-3xl border border-line-strong p-8">
            <p className="label text-faint">Written by</p>
            <p className="mt-3 text-2xl font-semibold tracking-tight">Abel Bekele</p>
            <p className="mt-1 text-muted">AI Engineer · Automation · RLHF · Ethiopia</p>
            <Link href="/#contact" className="label link-line mt-6 inline-block text-accent">Work with me →</Link>
          </div>
        </div>

        {/* up next */}
        {next && (
          <Link href={`/blog/${next.slug}`} className="group mx-auto mt-20 block max-w-5xl border-t border-line pt-10">
            <p className="label text-faint">Up next ↓</p>
            <p className="mt-5 text-[clamp(2rem,5vw,4.4rem)] font-semibold leading-[1] tracking-[-0.04em] transition-colors duration-500 group-hover:text-accent">
              {next.title}
              <span className="ml-3 inline-block transition-transform duration-500 group-hover:translate-x-3">→</span>
            </p>
          </Link>
        )}
      </article>
    </>
  );
}
