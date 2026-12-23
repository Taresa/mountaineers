import { sampleModeForced } from "@/lib/ai/sample-mode";
import { CONTACT_URL } from "@/lib/brand";

/** Says in the header whether the AI is on. The mode is fixed per deployment, so this needs no client code. */
export function AiStatus() {
  const enabled = !sampleModeForced();
  return (
    <div className="border-b border-line bg-sunken">
      <p className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-2.5 gap-y-1 px-4 py-2 text-sm text-ink-soft sm:px-6">
        <span className={`pill ${enabled ? "bg-brand-soft text-brand-strong" : "bg-glow-soft text-glow-ink"}`}>AI features {enabled ? "enabled" : "disabled"}</span>
        {enabled ? (
          <span>Plain-language search and help answers use a real model.</span>
        ) : (
          <span>
            <span className="hidden sm:inline">Search and help are running on simple rules. Want to see the real AI? </span>
            <a href={CONTACT_URL} className="font-semibold text-brand-strong underline">Reach out to me on GitHub</a> to turn them on.
          </span>
        )}
      </p>
    </div>
  );
}
