"use client";

import Script from "next/script";
import { useEffect, useState } from "react";
import { pushId } from "@/lib/push-message";

type OneSignal = {
  init: (o: { appId: string; allowLocalhostAsSecureOrigin?: boolean }) => Promise<void>;
  login: (id: string) => Promise<void>;
  logout: () => Promise<void>;
  Notifications: { isPushSupported: () => boolean };
  User: { PushSubscription: { optedIn?: boolean; optIn: () => Promise<void>; addEventListener: (e: "change", fn: () => void) => void; removeEventListener: (e: "change", fn: () => void) => void } };
};
declare global {
  interface Window { OneSignalDeferred?: ((o: OneSignal) => void | Promise<void>)[] }
}

let ready: Promise<OneSignal> | null = null;
function oneSignal(appId: string) {
  return (ready ??= new Promise<OneSignal>((resolve, reject) => {
    (window.OneSignalDeferred ??= []).push(async (os) => {
      try {
        await os.init({ appId, allowLocalhostAsSecureOrigin: location.hostname === "localhost" });
        resolve(os);
      } catch (e) {
        reject(e);
      }
    });
  }));
}

/** Links this browser to whoever it is viewing as, and offers to turn alerts on. No account needed. */
export function Alerts({ appId, memberId }: { appId: string; memberId: number | null }) {
  const [sdk, setSdk] = useState<OneSignal | null>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    let stale = false;
    let unlisten = () => {};
    oneSignal(appId).then(async (os) => {
      if (memberId) await os.login(pushId(memberId));
      else await os.logout();
      if (stale || !os.Notifications.isPushSupported()) return;
      const update = () => setOn(!!os.User.PushSubscription.optedIn);
      os.User.PushSubscription.addEventListener("change", update);
      unlisten = () => os.User.PushSubscription.removeEventListener("change", update);
      update();
      setSdk(os);
    }).catch(() => console.error("Alerts couldn't start."));
    return () => { stale = true; unlisten(); };
  }, [appId, memberId]);
  return (
    <>
      <Script src="https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.page.js" strategy="afterInteractive" />
      {sdk && memberId && !on && (
        <div className="border-b border-line bg-surface">
          <p className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-3 px-4 py-2 text-sm text-ink-soft sm:px-6">
            Get an alert on this device when leaders are wanted.
            <button type="button" onClick={() => sdk.User.PushSubscription.optIn()} className="min-h-9 cursor-pointer font-semibold text-brand-strong underline">Turn on alerts</button>
          </p>
        </div>
      )}
    </>
  );
}
