// Runs src/code.js as Tag Manager would, with its sandbox APIs mocked, so the logic is checked without Tag Manager.
// template.tpl carries the same cases as Tag Manager tests (src/tests.yaml), run in the template editor.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const code = readFileSync(new URL("../src/code.js", import.meta.url), "utf8");
const ID = "123e4567-e89b-42d3-a456-426614174000";

/** Runs the template with the given data and window; returns what each API saw. */
function run(data, { window = {}, loads = true } = {}) {
  const seen = { injected: [], calls: [], queued: [], success: 0, failure: 0 };
  const apis = {
    injectScript: (url, onSuccess, onFailure, cacheToken) => {
      seen.injected.push({ url, cacheToken });
      (loads ? onSuccess : onFailure)();
    },
    encodeUriComponent: encodeURIComponent,
    copyFromWindow: (key) => window[key],
    callInWindow: (path, ...args) => seen.calls.push([path, ...args]),
    createQueue: (name) => (item) => seen.queued.push([name, item]),
    makeTableMap: (rows, key, value) => Object.fromEntries(rows.map((row) => [row[key], row[value]])),
  };
  const full = { gtmOnSuccess: () => seen.success++, gtmOnFailure: () => seen.failure++, ...data };
  new Function("require", "data", code)((name) => {
    if (!(name in apis)) throw new Error(`API not mocked: ${name}`);
    return apis[name];
  }, full);
  return seen;
}

test("Load Usertick injects the site's file once per page, in lower case, and reports success", () => {
  const seen = run({ siteId: ID.toUpperCase(), action: "load" });
  assert.deepEqual(seen.injected, [{ url: `https://cdn.usertick.com/s/${ID}.js`, cacheToken: "usertick" }]);
  assert.equal(seen.success, 1);
  assert.equal(seen.failure, 0);
});

test("a file that doesn't load reports failure", () => {
  const seen = run({ siteId: ID, action: "load" }, { loads: false });
  assert.equal(seen.failure, 1);
  assert.equal(seen.success, 0);
});

test("an event before Usertick is on the page waits on the queue the stub uses", () => {
  const seen = run({ siteId: ID, action: "event", eventName: "purchase_completed", eventProperties: [{ name: "total", value: "49.90" }] });
  assert.deepEqual(seen.queued, [["_utCustomEventQueue", ["purchase_completed", { total: "49.90" }]]]);
  assert.deepEqual(seen.calls, []);
  assert.equal(seen.injected.length, 1);
});

test("an event with the widget loaded goes to Usertick.trigger", () => {
  const seen = run({ siteId: ID, action: "event", eventName: "signup_completed", eventProperties: [] }, { window: { "Usertick._loaded": true } });
  assert.deepEqual(seen.calls, [["Usertick.trigger", "signup_completed", undefined]]);
  assert.deepEqual(seen.queued, []);
});

test("an event with only the site file's stub on the page goes to Usertick.trigger too", () => {
  const seen = run({ siteId: ID, action: "event", eventName: "x" }, { window: { "Usertick._q": [] } });
  assert.deepEqual(seen.calls, [["Usertick.trigger", "x", undefined]]);
});
