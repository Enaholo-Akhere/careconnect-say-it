import type { Metadata } from "next";
import Link from "next/link";
import { LegalPage, Section } from "@/components/LegalPage";

export const metadata: Metadata = {
  title: "Terms of use",
  description: "The rules for using Say It: kind words only, who can use it, Say It Plus and chat unlocks.",
  alternates: { canonical: "/terms" },
};

export default function Page() {
  return (
    <LegalPage
      title="Terms of use"
      updated="17 December 2026"
      intro="Say It is run by CareConnect. By using Say It you agree to these terms. Please read them with our privacy policy."
    >
      <Section title="Who can use Say It">
        <p>You must be <strong>15 or older</strong> to get a Say It link. Say It Plus is for people <strong>18 and over</strong>. Anyone can send a message, but please only write to people you know.</p>
      </Section>

      <Section title="Kind words only">
        <p>Say It is for encouragement, appreciation and kindness. You must not send:</p>
        <ul>
          <li>insults, bullying, threats or anything that encourages self-harm;</li>
          <li>sexual content, or anything sexual involving someone under 18;</li>
          <li>phone numbers, links, emails or social media handles;</li>
          <li>anything illegal, hateful or meant to scare or trick someone.</li>
        </ul>
        <p>We check messages before they are sent and block many unkind ones, but no check is perfect.</p>
      </Section>

      <Section title="Anonymity and safety">
        <p>Senders stay anonymous to the person they write to. That is not a licence to be unkind: we keep each sender’s IP address and approximate location for 90 days so our safety team can act on reports, and we will share them with the police or a court where Nigerian law requires it.</p>
        <p>Link owners can <strong>delete, block or report</strong> any conversation. Reporting blocks the sender from writing to them. Our safety team may delete messages and ban a sender from all of Say It for 30 days, and may close any account that breaks these terms.</p>
      </Section>

      <Section title="Your link and your messages">
        <p>Keep your link name decent: we may change names that are offensive or pretend to be someone else. Messages you receive are yours to keep, delete or share as cards, but don’t use them to embarrass or identify the person who wrote them.</p>
        <p>A conversation’s page address is its key: anyone who has it can read the conversation, so keep it private.</p>
      </Section>

      <Section title="Say It Plus and chat unlocks">
        <ul>
          <li>Free chats allow 2 messages on each side.</li>
          <li><strong>Say It Plus</strong> costs ₦500 for 7 days or ₦1,500 for 30 days. It makes every chat on your link unlimited for both sides, and adds the extras listed on the <Link href="/plus" className="font-bold text-secondary-600">Plus page</Link>. A new pass adds to any time you have left.</li>
          <li>A <strong>chat unlock</strong> costs ₦200 and makes one conversation unlimited for both sides.</li>
          <li>Payments are one-off through Flutterwave. Nothing renews automatically.</li>
          <li>Passes and unlocks start working straight away, so they can’t be refunded once they’re active. If you were charged but the pass or unlock didn’t start, contact us and we’ll fix it or refund you.</li>
          <li>If you delete your account, Plus time you have left is lost.</li>
        </ul>
      </Section>

      <Section title="Health tips">
        <p>Say It cards and emails include short health tips from CareConnect. They are general information, not medical advice. For advice about your own health, speak to a doctor.</p>
      </Section>

      <Section title="Our service">
        <p>We work to keep Say It running and safe, but we provide it as it is and can’t promise it will always be available or error-free. We may change or stop features, and we may update these terms: we’ll change the date at the top, and tell link owners about big changes.</p>
        <p>To the extent the law allows, CareConnect isn’t responsible for what other people write, or for losses from using Say It beyond the amount you paid us in the last 12 months.</p>
      </Section>

      <Section title="Law">
        <p>These terms are governed by the laws of the Federal Republic of Nigeria.</p>
      </Section>
    </LegalPage>
  );
}
