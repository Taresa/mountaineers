import { z } from "zod";
import { same } from "./membership";

export type WaiverInput = { emergencyName: string; emergencyPhone: string; agreed: boolean; signature: string };
export type SignedWaiver = { emergencyName: string; emergencyPhone: string; signature: string; signedAt: number; version: string };

/** A paper waiver the trip's leader has checked off. */
export type PaperWaiver = { method: "paper"; recordedBy: number; signedAt: number };
export type Waiver = SignedWaiver | PaperWaiver;
export const onPaper = (w: Waiver): w is PaperWaiver => "method" in w;

/** Change this whenever the wording changes. A signature keeps the version it was given. */
export const WAIVER_VERSION = "demo-1";

const Shape = z.object({ emergencyName: z.string().trim().max(120), emergencyPhone: z.string().trim().max(40), agreed: z.boolean(), signature: z.string().trim().max(130) });

/** Checks an online trip waiver. The signature has to be the name the person registered with. */
export function checkWaiver(input: WaiverInput, name: string, now: number): { ok: true; waiver: SignedWaiver } | { ok: false; error: string } {
  const no = (error: string) => ({ ok: false as const, error });
  const parsed = Shape.safeParse(input);
  if (!parsed.success) return no("Something in the waiver couldn't be read.");
  const { emergencyName, emergencyPhone, agreed, signature } = parsed.data;
  if (!emergencyName) return no("Enter an emergency contact's name.");
  if (emergencyPhone.replace(/\D/g, "").length < 10) return no("Enter the emergency contact's phone number with area code.");
  if (!agreed) return no("Tick the box to agree to the waiver.");
  if (!signature || !same(signature, name)) return no("Type your first and last name exactly as you entered them to sign.");
  return { ok: true, waiver: { emergencyName, emergencyPhone, signature, signedAt: now, version: WAIVER_VERSION } };
}
