"use client";

import { useEffect, useRef, useState } from "react";

export function ReadingProgress() {
  const bar = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      bar.current?.style.setProperty("transform", `scaleX(${max > 0 ? window.scrollY / max : 0})`);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);
  return <div ref={bar} aria-hidden className="fixed inset-x-0 top-0 z-[70] h-[3px] origin-left scale-x-0 bg-accent" />;
}

function useCopied() {
  const [copied, setCopied] = useState(false);
  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // clipboard blocked (insecure context); nothing useful to do
    }
  };
  return [copied, copy] as const;
}

export function CopyButton({ text }: { text: string }) {
  const [copied, copy] = useCopied();
  return (
    <button onClick={() => copy(text)} className="label text-[10.5px] text-muted transition-colors hover:text-accent">
      {copied ? "Copied ✓" : "Copy"}
    </button>
  );
}

export function CopyLink() {
  const [copied, copy] = useCopied();
  return (
    <button
      onClick={() => copy(window.location.href)}
      className="label rounded-full border border-line-strong px-4 py-2 transition-colors hover:border-accent hover:text-accent"
    >
      {copied ? "Link copied ✓" : "Copy link"}
    </button>
  );
}
