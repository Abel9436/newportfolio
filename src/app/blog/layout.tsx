import Link from "next/link";
import { Cursor, Grain } from "@/components/ui/Cursor";
import { NewsletterForm, NewsletterPopup } from "@/components/ui/NewsletterForm";

export default function BlogLayout({ children }: LayoutProps<"/blog">) {
  return (
    <div className="min-h-screen overflow-x-clip">
      <header className="frame fixed inset-x-0 top-0 z-50 mix-blend-difference">
        <div className="flex items-center justify-between py-5 md:py-6">
          <Link href="/" className="label flex items-center gap-2 text-white">
            <span className="size-2 bg-white" />
            Abel Bekele
          </Link>
          <nav className="flex gap-6">
            <Link href="/blog" className="label link-line text-white/70 hover:text-white">Blog</Link>
            <Link href="/#contact" className="label link-line text-white/70 hover:text-white">Contact</Link>
          </nav>
        </div>
      </header>

      <main className="frame mx-auto max-w-[1400px] pt-16">{children}</main>

      <div className="frame mx-auto max-w-[1400px]">
        <NewsletterForm />
      </div>

      <footer className="frame overflow-hidden border-t border-line">
        <div className="mx-auto max-w-[1400px]">
          <p aria-hidden className="display select-none whitespace-nowrap pt-10 text-[13.5vw] leading-[0.85] tracking-[-0.05em] text-fg/[0.06]">
            Abel Bekele
          </p>
          <div className="label flex flex-wrap justify-between gap-4 py-8 text-faint">
            <span>© {new Date().getFullYear()} Abel Bekele · Written in Ethiopia</span>
            <Link href="/" className="link-line hover:text-fg">Back to portfolio ↗</Link>
          </div>
        </div>
      </footer>

      <NewsletterPopup />
      <Grain />
      <Cursor />
    </div>
  );
}
