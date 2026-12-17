import Link from "next/link";

export default function NotFound() {
  return (
    <div className="space-y-4 rounded-[2rem] bg-surface p-8 text-center shadow-xl ring-1 ring-primary-100">
      <p className="text-5xl" aria-hidden>
        🔍
      </p>
      <h1 className="text-xl font-black text-ink">This page doesn&apos;t exist</h1>
      <Link href="/" className="inline-block rounded-full bg-secondary-600 px-6 py-3 font-extrabold text-white">
        Go to Say It 💌
      </Link>
    </div>
  );
}
