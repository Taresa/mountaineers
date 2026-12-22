import Link from "next/link";

export default function NotFound() {
  return (
    <section className="card max-w-xl p-6">
      <h1 className="text-2xl font-bold">We can&apos;t find that page</h1>
      <p className="mt-2 text-ink-soft">The event may be unpublished, or the link may be old.</p>
      <Link href="/events" className="btn btn-primary mt-4">See events</Link>
    </section>
  );
}
