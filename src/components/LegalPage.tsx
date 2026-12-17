import Link from "next/link";
import { MAIN_SITE_URL } from "@/lib/site";

/** Shared layout for the privacy policy and terms: readable on a phone, in light and dark. */
export function LegalPage({ title, updated, intro, children }: { title: string; updated: string; intro: string; children: React.ReactNode }) {
  return (
    <article className="space-y-5">
      <header className="space-y-2 pt-2 text-center">
        <h1 className="text-3xl font-black text-ink">{title}</h1>
        <p className="text-sm text-ink-soft">Last updated {updated}</p>
        <p className="text-ink-soft">{intro}</p>
      </header>
      <div className="space-y-4 rounded-[2rem] bg-surface p-6 shadow-sm ring-1 ring-primary-100 sm:p-8">{children}</div>
      <p className="text-center text-sm text-ink-soft">
        Questions? Use the{" "}
        <a href={`${MAIN_SITE_URL}/contact`} className="font-bold text-secondary-600">
          CareConnect contact page
        </a>
        . See also our <Link href={title.startsWith("Privacy") ? "/terms" : "/privacy"} className="font-bold text-secondary-600">{title.startsWith("Privacy") ? "Terms of use" : "Privacy policy"}</Link>.
      </p>
    </article>
  );
}

export function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-2 border-t border-primary-100 pt-4 first:border-0 first:pt-0">
      <h2 className="text-lg font-black text-ink">{title}</h2>
      <div className="space-y-2 text-[15px] leading-relaxed text-ink-soft [&_li]:ml-5 [&_li]:list-disc [&_strong]:text-ink">{children}</div>
    </section>
  );
}
