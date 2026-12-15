"use client";

import { useEffect, useRef, useState } from "react";

type Status = "idle" | "sending" | "done" | "error";

// Remembers that this visitor subscribed or closed the popup, so it doesn't nag.
const SEEN_KEY = "newsletter-seen";
const SNOOZE_MS = 7 * 24 * 60 * 60 * 1000;

function useSubscribe() {
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [status, setStatus] = useState<Status>("idle");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === "sending") return;
    setStatus("sending");
    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, website }),
      });
      if (res.ok) localStorage.setItem(SEEN_KEY, "subscribed");
      setStatus(res.ok ? "done" : "error");
    } catch {
      setStatus("error");
    }
  };

  return { email, setEmail, website, setWebsite, status, submit };
}

function Honeypot({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <input
      tabIndex={-1}
      autoComplete="off"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      aria-hidden
      className="absolute -left-[9999px] h-px w-px opacity-0"
      name="website"
    />
  );
}

// Slides in after a short read (15 s or 40% scroll), once a week at most.
export function NewsletterPopup() {
  const [open, setOpen] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const { email, setEmail, website, setWebsite, status, submit } = useSubscribe();

  useEffect(() => {
    const seen = localStorage.getItem(SEEN_KEY);
    if (seen === "subscribed" || (seen && Date.now() - Number(seen) < SNOOZE_MS)) return;
    let shown = false;
    const show = () => {
      if (shown || document.getElementById("newsletter")?.getBoundingClientRect().top! < window.innerHeight) return;
      shown = true;
      setOpen(true);
      cleanup();
    };
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (max > 0 && window.scrollY / max > 0.4) show();
    };
    const timer = window.setTimeout(show, 15000);
    window.addEventListener("scroll", onScroll, { passive: true });
    const cleanup = () => {
      window.clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
    };
    return cleanup;
  }, []);

  useEffect(() => {
    if (!open) return;
    input.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const close = () => {
    setOpen(false);
    if (localStorage.getItem(SEEN_KEY) !== "subscribed") localStorage.setItem(SEEN_KEY, String(Date.now()));
  };

  if (!open) return null;
  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-labelledby="newsletter-popup-title"
      className="fade-up fixed inset-x-3 bottom-3 z-[80] overflow-hidden rounded-[28px] bg-accent p-6 text-accent-ink shadow-[0_30px_80px_-20px_rgb(0_0_0/0.6)] sm:inset-x-auto sm:bottom-6 sm:right-6 sm:w-[400px] sm:p-7"
    >
      <div aria-hidden className="absolute inset-0 opacity-[0.12] [background:radial-gradient(currentColor_1.4px,transparent_1.4px)_0_0/18px_18px]" />
      <span aria-hidden className="absolute -right-4 -top-8 rotate-12 text-[8rem] leading-none opacity-20">✦</span>
      <button
        onClick={close}
        aria-label="Close"
        className="absolute right-4 top-4 grid size-9 place-items-center rounded-full bg-accent-ink/10 text-lg transition-colors hover:bg-accent-ink/20"
      >
        ×
      </button>

      <div className="relative" aria-live="polite">
        {status === "done" ? (
          <>
            <p className="display text-3xl">You&apos;re in ✦</p>
            <p className="mt-3 opacity-80">Welcome to the list. See you at the next post.</p>
            <button onClick={close} className="label mt-6 rounded-full bg-accent-ink px-5 py-3 text-accent">
              Back to reading
            </button>
          </>
        ) : (
          <>
            <p className="label opacity-70">Psst, before you go</p>
            <h2 id="newsletter-popup-title" className="display mt-4 pr-8 text-[1.9rem] leading-[1] tracking-[-0.04em]">
              Get the next drop first.
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed opacity-80">
              One email per new post. AI tools, automation, building. No spam.
            </p>
            <form onSubmit={submit} className="mt-5 flex flex-col gap-2.5">
              <label htmlFor="newsletter-popup-email" className="sr-only">Email address</label>
              <input
                ref={input}
                id="newsletter-popup-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@email.com"
                className="w-full rounded-full border-2 border-accent-ink/30 bg-transparent px-5 py-3 text-accent-ink outline-none transition-colors placeholder:text-accent-ink/45 focus:border-accent-ink"
              />
              <Honeypot value={website} onChange={setWebsite} />
              <button
                type="submit"
                disabled={status === "sending"}
                className="label flex items-center justify-between rounded-full bg-accent-ink px-5 py-3 text-accent transition-transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-60"
              >
                {status === "sending" ? "Subscribing…" : "I'm in"}
                <span>→</span>
              </button>
              {status === "error" && <p className="text-sm">That didn&apos;t go through. Check the address and try again.</p>}
            </form>
          </>
        )}
      </div>
    </div>
  );
}

export function NewsletterForm() {
  const { email, setEmail, website, setWebsite, status, submit } = useSubscribe();

  return (
    <section id="newsletter" className="scroll-mt-24 py-20 md:py-28">
      <div className="relative overflow-hidden rounded-[32px] bg-accent px-6 py-14 text-accent-ink md:px-14 md:py-20">
        {/* dotted texture so the slab isn't flat */}
        <div aria-hidden className="absolute inset-0 opacity-[0.12] [background:radial-gradient(currentColor_1.4px,transparent_1.4px)_0_0/18px_18px]" />
        <span aria-hidden className="absolute -right-6 -top-10 rotate-12 text-[10rem] leading-none opacity-20 md:text-[14rem]">✦</span>

        <div className="relative grid gap-10 md:grid-cols-[1.2fr_1fr] md:items-end">
          <div>
            <p className="label opacity-70">The newsletter</p>
            <h2 className="display mt-5 text-[clamp(2.2rem,5.5vw,5rem)] leading-[0.95] tracking-[-0.04em]">
              Don&apos;t miss
              <br />
              the next drop.
            </h2>
            <p className="mt-6 max-w-md text-lg leading-relaxed opacity-80">
              One email when a new post lands. AI tools, automation, building in public. No spam, ever.
            </p>
          </div>

          <div aria-live="polite">
            {status === "done" ? (
              <div className="rounded-3xl bg-accent-ink p-8 text-accent">
                <p className="display text-3xl">You&apos;re in ✦</p>
                <p className="mt-3 opacity-80">Welcome to the list. See you at the next post.</p>
              </div>
            ) : (
              <form onSubmit={submit} className="flex flex-col gap-3">
                <label htmlFor="newsletter-email" className="sr-only">Email address</label>
                <input
                  id="newsletter-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@email.com"
                  className="w-full rounded-full border-2 border-accent-ink/30 bg-transparent px-6 py-4 text-lg text-accent-ink outline-none transition-colors placeholder:text-accent-ink/45 focus:border-accent-ink"
                />
                <Honeypot value={website} onChange={setWebsite} />
                <button
                  type="submit"
                  disabled={status === "sending"}
                  className="label group flex items-center justify-between rounded-full bg-accent-ink px-6 py-4 text-accent transition-transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-60"
                >
                  {status === "sending" ? "Subscribing…" : "Subscribe — it's free"}
                  <span className="transition-transform group-hover:translate-x-1">→</span>
                </button>
                {status === "error" && (
                  <p className="text-sm">That didn&apos;t go through. Check the address and try again.</p>
                )}
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
