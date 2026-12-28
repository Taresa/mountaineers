/** The name a browser gives OneSignal for the demo person it is viewing as. There is no sign-in. */
export const pushId = (memberId: number) => `member-${memberId}`;

/** With a url, the alert also gets a button to the settings. Some browsers (Safari, Firefox) don't show buttons. */
export function pushBody(appId: string, externalIds: string[], title: string, message: string, url?: string) {
  const links = url ? { url, web_buttons: [{ id: "manage", text: "Manage notifications", url: new URL("/notifications#settings", url).href }] } : {};
  return { app_id: appId, target_channel: "push", include_aliases: { external_id: externalIds }, headings: { en: title }, contents: { en: message }, ...links };
}
