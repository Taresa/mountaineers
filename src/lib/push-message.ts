/** The name a browser gives OneSignal for the demo person it is viewing as. There is no sign-in. */
export const pushId = (memberId: number) => `member-${memberId}`;

export function pushBody(appId: string, externalIds: string[], title: string, message: string, url?: string) {
  return { app_id: appId, target_channel: "push", include_aliases: { external_id: externalIds }, headings: { en: title }, contents: { en: message }, ...(url ? { url } : {}) };
}
