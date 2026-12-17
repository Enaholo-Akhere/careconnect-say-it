import type { Metadata } from "next";
import { LegalPage, Section } from "@/components/LegalPage";
import { MAIN_SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy policy",
  description: "What Say It collects, why, who can see it, how long it is kept, and how to delete your account.",
  alternates: { canonical: "/privacy" },
};

/** Keep this in step with the code: every period and field below is what the app actually does. */
export default function Page() {
  return (
    <LegalPage
      title="Privacy policy"
      updated="17 December 2026"
      intro="Say It is run by CareConnect. This page explains what we collect when you use Say It, why, who can see it and how long we keep it. We follow Nigeria’s Data Protection Act 2023."
    >
      <Section title="The short version">
        <ul>
          <li>Senders stay anonymous to the person they write to. Plus members never see who wrote, only an approximate state.</li>
          <li>We keep each sender’s IP address and approximate location for 90 days, for safety only. Only our safety team can see them.</li>
          <li>Notifications and emails never include the words of a message.</li>
          <li>You can delete your Say It account at any time from Settings.</li>
        </ul>
      </Section>

      <Section title="If you have a Say It link">
        <p>When you sign in with Google we receive your <strong>name and email address</strong>. We also ask for your <strong>birth year</strong>, because Say It is for ages 15 and over and Say It Plus is for ages 18 and over.</p>
        <p>We keep your link name, display name, chosen prompt and settings, your conversations and messages, and whether you have Say It Plus.</p>
        <p>We record the <strong>IP address and approximate location you sign in from</strong>.</p>
        <p>Signing in also adds you to CareConnect’s health-tips emails, as the sign-in screen says. You can unsubscribe from any of those emails. If you are under 18 we keep you off those email campaigns.</p>
      </Section>

      <Section title="If you send a message">
        <p>You don’t need an account. We store your <strong>messages</strong>, and your browser keeps a secret key that lets you come back to the conversation. Lose the key and the conversation is gone for you.</p>
        <p>For safety we record your <strong>IP address and approximate location</strong> (city, region and country) with each conversation. Only CareConnect’s safety team can see them, when a conversation is reported, and we delete them <strong>90 days</strong> after the message. We also keep a scrambled (hashed) form of your IP address so that blocks and bans keep working.</p>
        <p>The send page tells you that people with Say It Plus may see your <strong>approximate state and country</strong>, for example “≈ Lagos, Nigeria”. That is kept for as long as the conversation exists. It is never your exact location and never who you are.</p>
      </Section>

      <Section title="Payments">
        <p>Payments for Say It Plus and chat unlocks are handled by <strong>Flutterwave</strong>. We never see or store your card or bank details.</p>
        <p>We keep the product, amount, date, Flutterwave’s fee, the email address used for the receipt, and the approximate state and country the payment came from. We use these for receipts, disputes, accounting and to understand where Say It is used.</p>
      </Section>

      <Section title="Notifications and emails">
        <ul>
          <li><strong>Push notifications:</strong> if you turn them on, we store your device’s notification address. Notifications say only that a message or reply arrived, never what it says.</li>
          <li><strong>Message alerts:</strong> an email for your first new message, then at most one summary a day for the rest. You can turn these off in Settings.</li>
          <li><strong>Reminders:</strong> at most one “share your link” reminder a week, and one before your Plus ends. You can turn these off in Settings.</li>
        </ul>
      </Section>

      <Section title="Counting visits and shares">
        <p>We count when a Say It link is opened and when its owner shares it. We store only which link and when: no IP address, device or sender details. Plus members can see how many times their link was opened. We keep these counts for about 13 months.</p>
      </Section>

      <Section title="What’s stored in your browser">
        <p>We use a secure sign-in cookie to keep you signed in, and your browser’s storage for your session, the conversations you started, and your notification setting. We don’t use advertising or tracking cookies.</p>
      </Section>

      <Section title="Who else handles your data">
        <p>Only the services that run Say It for us, each for its own job: Google (sign-in), Flutterwave (payments), Brevo (emails), Netlify and Render (hosting), our database host, and your browser’s push service (from Google, Apple or Mozilla) for notifications.</p>
        <p>We don’t sell your data. We share it with the police or a court only where Nigerian law requires us to.</p>
      </Section>

      <Section title="How long we keep things">
        <ul>
          <li>Sender IP addresses and locations: 90 days.</li>
          <li>Bans on a sender: 30 days.</li>
          <li>Messages: until the link owner deletes the conversation or their account.</li>
          <li>Visit and share counts: about 13 months.</li>
          <li>Payment records: as long as accounting and tax law require.</li>
        </ul>
      </Section>

      <Section title="Deleting your account">
        <p>Open your inbox, then Settings, then <strong>Delete my Say It account</strong>. This deletes your link, settings, conversations, messages, notification sign-ups and visit counts straight away.</p>
        <p>We keep two things: payment records (only the amount and date) for accounting, and conversations you reported that our safety team hasn’t reviewed yet. Your CareConnect sign-in and health-tips emails are separate: unsubscribe from any email to stop those.</p>
      </Section>

      <Section title="Your rights">
        <p>You can ask to see, correct or delete your data, or object to how we use it, through the <a href={`${MAIN_SITE_URL}/contact`} className="font-bold text-secondary-600">CareConnect contact page</a>. You can also complain to the Nigeria Data Protection Commission.</p>
      </Section>

      <Section title="Changes">
        <p>If we change this policy we’ll update this page and the date at the top. For a big change we’ll tell link owners by email or in the app.</p>
      </Section>
    </LegalPage>
  );
}
