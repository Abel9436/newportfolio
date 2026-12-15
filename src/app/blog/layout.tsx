import Link from "next/link";
import { NewsletterForm } from "@/components/ui/NewsletterForm";

export default function BlogLayout({ children }: LayoutProps<"/blog">) {
  return (
    <div className="min-h-screen">
      <header className="frame sticky top-0 z-10 border-b border-line bg-bg/80 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between py-5">
          <Link href="/" className="label flex items-center gap-2">
            <span className="size-2 bg-fg" />
            Abel Bekele
          </Link>
          <nav className="flex gap-6">
            <Link href="/blog" className="label link-line text-muted hover:text-fg">Blog</Link>
            <Link href="/#contact" className="label link-line text-muted hover:text-fg">Contact</Link>
          </nav>
        </div>
      </header>
      <main className="frame">{children}</main>
      <div className="frame">
        <NewsletterForm />
      </div>
      <footer className="frame border-t border-line">
        <div className="label mx-auto flex max-w-5xl justify-between py-8 text-faint">
          <span>© {new Date().getFullYear()} Abel Bekele</span>
          <Link href="/" className="link-line hover:text-fg">Back to portfolio</Link>
        </div>
      </footer>
    </div>
  );
}
