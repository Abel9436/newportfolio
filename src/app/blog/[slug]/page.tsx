import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { formatDate, getPost, readingTime } from "@/lib/posts";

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

// `code` spans and bare URLs inside a paragraph
function inline(text: string) {
  return text.split(/(`[^`]+`|https?:\/\/\S+)/).map((part, i) =>
    part.startsWith("`") ? (
      <code key={i} className="rounded bg-raised px-1.5 py-0.5 font-mono text-[0.88em] text-fg">{part.slice(1, -1)}</code>
    ) : /^https?:\/\//.test(part) ? (
      <a key={i} href={part} target="_blank" rel="noopener noreferrer" className="break-all underline decoration-line-strong underline-offset-4 hover:decoration-fg">
        {part.replace(/^https?:\/\//, "")}
      </a>
    ) : (
      part
    ),
  );
}

export default async function PostPage({ params }: PageProps<"/blog/[slug]">) {
  const post = await getPost((await params).slug);
  if (!post) notFound();

  // shortcut: content is plain text with blank-line paragraphs, "## "/"### " headings, ``` code blocks (no blank lines inside), `code` and bare URLs; swap in a markdown renderer if posts need lists/links/code
  const blocks = post.content.split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean);

  return (
    <article className="mx-auto max-w-2xl py-20 md:py-28">
      <Link href="/blog" className="label link-line text-muted hover:text-fg">← All posts</Link>

      <header className="mt-12 border-b border-line pb-10">
        <div className="label flex flex-wrap gap-x-4 gap-y-2 text-faint">
          <time dateTime={post.published_at}>{formatDate(post.published_at)}</time>
          <span>·</span>
          <span>{readingTime(post.content)} min read</span>
        </div>
        <h1 className="mt-6 text-4xl font-medium leading-[1.1] tracking-tight md:text-5xl">{post.title}</h1>
        <p className="mt-6 text-xl leading-relaxed text-muted">{post.excerpt}</p>
        <div className="mt-6 flex flex-wrap gap-2">
          {post.tags.map((t) => (
            <span key={t} className="label rounded-full border border-line-strong px-3 py-1 text-[11px] text-muted">{t}</span>
          ))}
        </div>
      </header>

      <div className="mt-10 space-y-6 text-[17px] leading-[1.8] text-fg/85">
        {blocks.map((b, i) =>
          b.startsWith("```") ? (
            <pre key={i} className="overflow-x-auto rounded-lg border border-line bg-raised p-5 font-mono text-[14px] leading-relaxed text-fg">
              <code>{b.replace(/^```\w*\n?|\n?```$/g, "")}</code>
            </pre>
          ) : b.startsWith("### ") ? (
            <h3 key={i} className="pt-2 text-lg font-medium text-fg">{inline(b.slice(4))}</h3>
          ) : b.startsWith("## ") ? (
            <h2 key={i} className="pt-6 text-2xl font-medium tracking-tight text-fg">{b.slice(3)}</h2>
          ) : (
            <p key={i}>{inline(b)}</p>
          ),
        )}
      </div>

      <footer className="mt-16 border-t border-line pt-10">
        <p className="label text-faint">Written by</p>
        <p className="mt-3 text-lg font-medium">Abel Bekele</p>
        <p className="text-muted">AI Engineer · Automation · RLHF</p>
        <Link href="/#contact" className="label link-line mt-6 inline-block">Get in touch →</Link>
      </footer>
    </article>
  );
}
