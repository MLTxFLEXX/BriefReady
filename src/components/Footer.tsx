import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-white/10 bg-navy-950 text-white/55">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <span className="font-heading font-semibold text-white">
            BriefReady
          </span>
          <span>briefready.app</span>
          <span className="text-white/40">
            Edits stay in your browser localStorage. Nothing is published without your review.
          </span>
        </div>
        <div className="flex items-center gap-4">
          <Link
            href="/"
            className="hover:text-white underline-offset-4 hover:underline"
          >
            Workspace
          </Link>
          <Link
            href="/privacy"
            className="hover:text-white underline-offset-4 hover:underline"
          >
            Privacy Policy
          </Link>
          <Link
            href="/terms"
            className="hover:text-white underline-offset-4 hover:underline"
          >
            Terms &amp; Conditions
          </Link>
        </div>
      </div>
    </footer>
  );
}
