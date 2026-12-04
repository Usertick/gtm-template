// template.tpl is what Tag Manager imports and the gallery reads, so it must match src/ and ask for no more than the
// code uses.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { permissions, renderTemplate } from "../scripts/build.mjs";

test("template.tpl is up to date with src/: run node scripts/build.mjs after a change", () => {
  assert.equal(readFileSync(new URL("../template.tpl", import.meta.url), "utf8"), renderTemplate());
});

test("the template may inject only Usertick's site files", () => {
  const inject = permissions.find((p) => p.instance.key.publicId === "inject_script");
  assert.deepEqual(
    inject.instance.param[0].value.listItem.map((item) => item.string),
    ["https://cdn.usertick.com/s/*"],
  );
});

test("the template touches only the globals its code uses, each with the least access", () => {
  const globals = permissions.find((p) => p.instance.key.publicId === "access_globals");
  const keys = globals.instance.param[0].value.listItem.map((item) => item.mapValue.map((v) => v.string ?? v.boolean));
  assert.deepEqual(keys, [
    ["Usertick._loaded", true, false, false],
    ["Usertick._q", true, false, false],
    ["Usertick.trigger", false, false, true],
    ["_utCustomEventQueue", true, true, false],
  ]);
  const code = readFileSync(new URL("../src/code.js", import.meta.url), "utf8");
  for (const [key] of keys) assert.ok(code.includes(`'${key}'`), `${key} is not used by src/code.js`);
});

test("the sandboxed code uses no regular expression literal, which Tag Manager's sandbox refuses", () => {
  const code = readFileSync(new URL("../src/code.js", import.meta.url), "utf8").replace(/\/\/.*$/gm, "");
  assert.doesNotMatch(code, /(^|[=(,:\s])\/[^/*\s][^/\n]*\/[gimsuy]*/);
});

test("test names use only letters, digits and spaces, as Tag Manager accepts (it refused a dot)", () => {
  const names = [...readFileSync(new URL("../src/tests.yaml", import.meta.url), "utf8").matchAll(/^- name: (.*)$/gm)].map((m) => m[1]);
  assert.ok(names.length > 0);
  for (const name of names) assert.match(name, /^[A-Za-z0-9 ]+$/, name);
});
