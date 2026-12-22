/**
 * Sample mode: with no API key (or AI_MODE=sample) the AI buttons return results made by plain code instead of a
 * model, and the screen says so. A public demo stays usable without spending anyone's API credit.
 */
export function sampleModeForced(): boolean {
  return !process.env.ANTHROPIC_API_KEY || process.env.AI_MODE === "sample";
}
