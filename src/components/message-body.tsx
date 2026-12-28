import { NameLink } from "./name-link";
import { splitTags, type Taggable } from "@/lib/mentions";

export function MessageBody({ body, people }: { body: string; people: Taggable[] }) {
  return <p className="break-words whitespace-pre-line">{splitTags(body, people).map((part, i) => (typeof part === "string" ? part : <strong key={i} className="text-brand-strong"><NameLink id={part.person.id}>{part.text}</NameLink></strong>))}</p>;
}
