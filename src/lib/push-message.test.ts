import assert from "node:assert/strict";
import { test } from "node:test";
import { pushBody, pushId } from "./push-message";

test("an alert is addressed to the named people only", () => {
  assert.deepEqual(pushBody("app", [pushId(2)], "Title", "Message", "https://example.com/lead"), {
    app_id: "app", target_channel: "push", include_aliases: { external_id: ["member-2"] }, headings: { en: "Title" }, contents: { en: "Message" }, url: "https://example.com/lead",
    web_buttons: [{ id: "manage", text: "Manage notifications", url: "https://example.com/notifications#settings" }],
  });
  assert.equal("url" in pushBody("app", [pushId(2)], "Title", "Message"), false);
});
