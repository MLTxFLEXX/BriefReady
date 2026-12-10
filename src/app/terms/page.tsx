import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ArrowLeft } from "lucide-react";

export const metadata: Metadata = {
  title: "Terms and Conditions",
  description:
    "Terms of use for the BriefReady project brief auditing workspace.",
};

export default function TermsPage() {
  return (
    <div className="min-h-screen flex flex-col page-surface">
      <Header />
      <main className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 py-10">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent-400 hover:text-white mb-6"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to BriefReady Workspace
        </Link>

        <article className="card-surface p-6 sm:p-8 space-y-6">
          <header className="border-b border-line pb-4">
            <h1 className="text-2xl font-bold text-ink">
              Terms and Conditions
            </h1>
            <p className="text-xs text-ink-soft mt-1">
              Last updated: December 7, 2026 | Domain: briefready.app
            </p>
          </header>

          <section className="space-y-2 text-sm text-ink/75 leading-relaxed">
            <h2 className="text-base font-semibold text-ink">
              1. Acceptance of Terms
            </h2>
            <p>
              By accessing or using BriefReady, you agree to these Terms and
              Conditions. If you do not agree, please discontinue use of the
              workspace.
            </p>
          </section>

          <section className="space-y-2 text-sm text-ink/75 leading-relaxed">
            <h2 className="text-base font-semibold text-ink">
              2. Draft Nature and Human Review
            </h2>
            <p>
              BriefReady generates structured draft project briefs, scope audits,
              deliverable checklists, and client clarification questions from
              text you submit. All outputs are drafts intended to support your
              scoping process and do not constitute legal, contractual, or
              financial advice. You are solely responsible for reviewing,
              editing, and approving any brief or message before sharing it with
              a client.
            </p>
          </section>

          <section className="space-y-2 text-sm text-ink/75 leading-relaxed">
            <h2 className="text-base font-semibold text-ink">
              3. Acceptable Use
            </h2>
            <p>
              You agree not to submit unlawful content, attempt automated abuse
              of the audit endpoint, or exceed documented input length limits.
              BriefReady enforces a maximum input size of 8,000 characters per
              request.
            </p>
          </section>

          <section className="space-y-2 text-sm text-ink/75 leading-relaxed">
            <h2 className="text-base font-semibold text-ink">
              4. Ownership of Your Content
            </h2>
            <p>
              You retain all rights to the client requests you paste and the
              edited project briefs, checklists, and questions you export from
              BriefReady.
            </p>
          </section>

          <section className="space-y-2 text-sm text-ink/75 leading-relaxed">
            <h2 className="text-base font-semibold text-ink">
              5. Disclaimer of Warranties
            </h2>
            <p>
              BriefReady is provided on an &ldquo;as is&rdquo; and &ldquo;as
              available&rdquo; basis without warranties of any kind, express or
              implied, including accuracy, completeness, or fitness for a
              particular purpose.
            </p>
          </section>
        </article>
      </main>
      <Footer />
    </div>
  );
}
