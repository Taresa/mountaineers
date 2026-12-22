import Link from "next/link";

export function NotForYou({ who, what }: { who: string; what: string }) {
  return (
    <section className="card max-w-xl p-6">
      <h1 className="text-2xl font-bold">{who} can {what}</h1>
      <p className="mt-2 text-ink-soft">Switch roles at the top of the page to try this out.</p>
      <Link href="/events" className="btn btn-primary mt-4">See events</Link>
    </section>
  );
}
