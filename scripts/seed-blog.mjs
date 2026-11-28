// Creates the posts table and seeds starter posts. Run: node --env-file=.env.local scripts/seed-blog.mjs
import { neon } from "@neondatabase/serverless";

const sql = neon(process.env.DATABASE_URL);

await sql`CREATE TABLE IF NOT EXISTS posts (
  id serial PRIMARY KEY,
  slug text UNIQUE NOT NULL,
  title text NOT NULL,
  excerpt text NOT NULL,
  content text NOT NULL,
  tags text[] NOT NULL DEFAULT '{}',
  published boolean NOT NULL DEFAULT true,
  published_at timestamptz NOT NULL DEFAULT now()
)`;

const posts = [
  {
    slug: "what-rlhf-taught-me-about-good-answers",
    title: "What RLHF taught me about good answers",
    excerpt: "Grading model outputs for a living changes how you think about clarity, honesty and what 'helpful' actually means.",
    tags: ["RLHF", "AI Training"],
    date: "2026-10-12",
    content: `Most people meet a language model through its answers. As an AI trainer I meet it through its mistakes, thousands of them, side by side, scored one against the other.

## Helpful is not the same as long

The first thing you learn ranking responses is that length fools people. A long answer feels thorough. Often it is just padded. The better response is usually the one that answers the question in the first sentence and then stops when the reader has what they need.

## Honesty is a feature

A model that says "I'm not sure" at the right moment is worth more than one that is confidently wrong. When I write preference data, I reward calibrated answers, even when the confident one sounds nicer.

## What carries over to engineering

Writing rubrics for models made me better at writing specs for people. Say what good looks like, give an example, name the failure you want to avoid. It works on both.`,
  },
  {
    slug: "building-a-sql-engine-in-python",
    title: "Building a SQL engine in Python",
    excerpt: "Notes from writing PySQLEngine: tokenizers, parsers, and why a query planner is just a very opinionated tree.",
    tags: ["Python", "Databases"],
    date: "2026-09-03",
    content: `I built PySQLEngine because I wanted to stop treating databases as magic. Five years of Python made the language the obvious choice; the hard part was everything else.

## Tokenize first, think later

Every SQL statement starts life as a string. A small tokenizer turns it into keywords, identifiers, literals and symbols. Getting this layer boring and correct made every later step easier.

## Parsing into a tree

A recursive-descent parser turns tokens into a syntax tree. SELECT, FROM, WHERE and JOIN each become nodes. Once the tree exists, execution is just walking it.

## The planner is where it gets fun

Deciding whether to filter before or after a join is the difference between milliseconds and minutes. Even a naive planner that pushes filters down teaches you why real databases are so carefully engineered.`,
  },
  {
    slug: "automation-that-actually-saves-time",
    title: "Automation that actually saves time",
    excerpt: "Not every task deserves a script. A simple rule for deciding what to automate, and how to keep it from breaking.",
    tags: ["Automation", "Workflow"],
    date: "2026-07-21",
    content: `Automation has a cost: you have to build it, and then you have to keep it alive. The trick is knowing when that cost is worth paying.

## The rule I use

If a task is repeated weekly, takes more than ten minutes, and follows the same steps each time, it gets automated. If any of those three is missing, I write a checklist instead.

## Make failures loud

The worst automation fails silently. Every job I ship sends a message when it breaks, with enough context to fix it without opening a debugger.

## Start ugly

The first version is a script on a schedule. It only becomes a service when people depend on it. Most never need to.`,
  },
];

for (const p of posts) {
  await sql`INSERT INTO posts (slug, title, excerpt, content, tags, published_at)
    VALUES (${p.slug}, ${p.title}, ${p.excerpt}, ${p.content}, ${p.tags}, ${p.date})
    ON CONFLICT (slug) DO NOTHING`;
}
console.log("seeded", (await sql`SELECT count(*) FROM posts`)[0].count, "posts");
