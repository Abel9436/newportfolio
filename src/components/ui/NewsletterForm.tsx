"use client";

import { useState } from "react";

type Status = "idle" | "sending" | "done" | "error";

export function NewsletterForm() {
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
      setStatus(res.ok ? "done" : "error");
    } catch {
      setStatus("error");
    }
  };

  return (
    <section className="border-t border-line">
      <div className="mx-auto grid max-w-5xl gap-8 py-16 md:grid-cols-2 md:items-end md:py-20">
        <div>
          <p className="label text-muted">Newsletter</p>
          <h2 className="mt-4 text-3xl font-medium tracking-tight md:text-4xl">New posts, straight to your inbox.</h2>
          <p className="mt-4 max-w-md leading-relaxed text-muted">
            Practical notes on AI tools, automation and building. No spam, unsubscribe any time.
          </p>
        </div>

        <div aria-live="polite">
          {status === "done" ? (
            <p className="text-lg">You&apos;re on the list. Thanks for subscribing.</p>
          ) : (
            <form onSubmit={submit} className="flex flex-col gap-3 sm:flex-row">
              <label htmlFor="newsletter-email" className="sr-only">Email address</label>
              <input
                id="newsletter-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@email.com"
                className="min-w-0 flex-1 rounded-full border border-line-strong bg-transparent px-5 py-3 text-fg outline-none transition-colors placeholder:text-faint focus:border-fg"
              />
              {/* honeypot, hidden from people */}
              <input
                tabIndex={-1}
                autoComplete="off"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                aria-hidden
                className="absolute -left-[9999px] h-px w-px opacity-0"
                name="website"
              />
              <button
                type="submit"
                disabled={status === "sending"}
                className="label rounded-full bg-fg px-6 py-3 text-bg transition-opacity hover:opacity-80 disabled:opacity-50"
              >
                {status === "sending" ? "Subscribing…" : "Subscribe"}
              </button>
            </form>
          )}
          {status === "error" && (
            <p className="mt-3 text-sm text-muted">That didn&apos;t go through. Check the address and try again.</p>
          )}
        </div>
      </div>
    </section>
  );
}
