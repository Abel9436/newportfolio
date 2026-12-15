// Generated cover art: a pattern and corner picked from the slug, so every post
// keeps the same look without anyone uploading an image.
const PATTERNS = [
  "repeating-linear-gradient(135deg, var(--accent) 0 2px, transparent 2px 16px)",
  "radial-gradient(var(--accent) 1.6px, transparent 1.6px) 0 0 / 18px 18px",
  "repeating-radial-gradient(circle at 85% 15%, var(--accent) 0 1.5px, transparent 1.5px 22px)",
  "repeating-linear-gradient(90deg, var(--accent) 0 1px, transparent 1px 28px), repeating-linear-gradient(0deg, var(--accent) 0 1px, transparent 1px 28px)",
];

function hash(s: string) {
  let h = 0;
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h;
}

export function Cover({ slug, index, className = "" }: { slug: string; index: number; className?: string }) {
  const h = hash(slug);
  return (
    <div className={`relative overflow-hidden bg-raised ${className}`} aria-hidden>
      <div className="absolute inset-0 opacity-50" style={{ background: PATTERNS[h % PATTERNS.length] }} />
      <div
        className="absolute aspect-square h-[80%] rounded-full bg-accent"
        style={{
          left: `${10 + ((h >> 3) % 45)}%`,
          top: `${25 + ((h >> 7) % 35)}%`,
          opacity: 0.9,
        }}
      />
      <span className="display absolute -bottom-[0.12em] right-3 text-[clamp(5rem,14vw,11rem)] leading-none text-transparent [-webkit-text-stroke:1.5px_var(--fg)]">
        {String(index + 1).padStart(2, "0")}
      </span>
    </div>
  );
}
