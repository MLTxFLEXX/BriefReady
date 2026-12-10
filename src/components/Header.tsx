import Link from "next/link";
import { FileCheck2 } from "lucide-react";

export function Header() {
  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-navy-950/90 text-white backdrop-blur">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link
          href="/"
          className="flex items-center gap-3 text-white hover:opacity-90 transition-opacity"
        >
          <span className="w-9 h-9 rounded-full bg-accent flex items-center justify-center shadow-[0_6px_18px_-6px_rgba(54,82,240,0.9)]">
            <FileCheck2 className="w-4 h-4 text-white" />
          </span>
          <span className="font-heading font-bold tracking-tight text-lg">
            BriefReady
          </span>
          <span className="hidden sm:inline-block text-xs text-white/45 border-l border-white/15 pl-3">
            Client Request Auditor &amp; Brief Builder
          </span>
        </Link>

        <nav className="flex items-center gap-1 text-xs font-medium text-white/60">
          <span className="hidden md:inline-block mr-3 text-white/35">
            No login required | Local browser workspace
          </span>
          <Link
            href="/"
            className="px-3 py-1.5 rounded-full hover:bg-white/10 hover:text-white transition-colors"
          >
            Workspace
          </Link>
          <Link
            href="/privacy"
            className="px-3 py-1.5 rounded-full hover:bg-white/10 hover:text-white transition-colors"
          >
            Privacy
          </Link>
          <Link
            href="/terms"
            className="px-3 py-1.5 rounded-full hover:bg-white/10 hover:text-white transition-colors"
          >
            Terms
          </Link>
        </nav>
      </div>
    </header>
  );
}
