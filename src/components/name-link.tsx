import Link from "next/link";

/** A person's name, wherever it turns up in a sentence. It sits above a card's own link so both can be clicked. */
export function NameLink({ id, children }: { id: number; children: React.ReactNode }) {
  return <Link href={`/members/${id}`} className="relative z-10 underline decoration-line-strong underline-offset-2 hover:text-brand-strong">{children}</Link>;
}
