import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ArrowLeft } from "lucide-react";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How BriefReady handles pasted client requests, browser storage, and stateless API processing.",
};

export default function PrivacyPolicyPage() {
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
            <h1 className="text-2xl font-bold text-ink">Privacy Policy</h1>
            <p className="text-xs text-ink-soft mt-1">
              Last updated: December 7, 2026 | Domain: briefready.app
            </p>
          </header>

          <section className="space-y-2 text-sm text-ink/75 leading-relaxed">
            <h2 className="text-base font-semibold text-ink">
              1. Overview
            </h2>
            <p>
              BriefReady is a client-request auditing and project brief drafting
              workspace. BriefReady does not require user accounts, login
              credentials, or profile creation.
            </p>
          </section>

          <section className="space-y-2 text-sm text-ink/75 leading-relaxed">
            <h2 className="text-base font-semibold text-ink">
              2. Information You Paste Into the Workspace
            </h2>
            <p>
              When you click &ldquo;Audit Request,&rdquo; the text you paste is
              sent to our stateless serverless endpoint (<code>/api/review</code>)
              solely to extract confirmed statements, unclear phrasing, missing
              scope items, deliverables, and client questions. BriefReady does
              not store pasted client messages in a server-side database.
            </p>
            <p>
              Do not paste regulated personal data, payment card details,
              passwords, or confidential credentials into client request text.
            </p>
          </section>

          <section className="space-y-2 text-sm text-ink/75 leading-relaxed">
            <h2 className="text-base font-semibold text-ink">
              3. Local Browser Storage
            </h2>
            <p>
              Your current pasted request, edited draft brief, deliverables
              checklist, and client questions are stored locally in your
              browser&apos;s <code>localStorage</code> so your edits are
              preserved across page reloads. You can clear this data at any time
              by using the &ldquo;Clear&rdquo; or &ldquo;Reset sample&rdquo;
              controls or clearing your browser site storage.
            </p>
          </section>

          <section className="space-y-2 text-sm text-ink/75 leading-relaxed">
            <h2 className="text-base font-semibold text-ink">
              4. Third-Party Model Processing
            </h2>
            <p>
              When configured with a server-side Gemini API key, requests
              submitted for auditing are processed via the Google Gemini API
              under the configured API terms. BriefReady never sends emails or
              messages to your clients automatically; you control every edit and
              copy action.
            </p>
          </section>

          <section className="space-y-2 text-sm text-ink/75 leading-relaxed">
            <h2 className="text-base font-semibold text-ink">
              5. Contact
            </h2>
            <p>
              For privacy questions regarding your deployment of BriefReady,
              contact the site administrator at{" "}
              <span className="font-mono text-ink">
                privacy@briefready.app
              </span>
              .
            </p>
          </section>
        </article>
      </main>
      <Footer />
    </div>
  );
}
