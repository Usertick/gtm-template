// Writes template.tpl, the file Tag Manager imports and the Community Template Gallery reads from the repository root,
// from src/: the parameters, the sandboxed code, the tests and the thumbnail. The info and the permissions are here,
// next to each other, so a permission is never wider than the code needs.
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const src = (name) => new URL(`../src/${name}`, import.meta.url);
const thumbnail = `data:image/png;base64,${readFileSync(src("thumbnail.png")).toString("base64")}`;

const info = {
  type: "TAG",
  id: "cvt_temp_public_id",
  version: 1,
  securityGroups: [],
  displayName: "Usertick",
  categories: ["SURVEY", "ANALYTICS"],
  brand: { id: "github.com_Usertick", displayName: "Usertick", thumbnail },
  description:
    "Shows your Usertick website surveys on your site from its site ID, and sends custom events that open a survey at the right moment, such as after a purchase. Documentation: https://docs.usertick.com/installation/google-tag-manager",
  containerContexts: ["WEB"],
};

const string = (value) => ({ type: 1, string: value });
const bool = (value) => ({ type: 8, boolean: value });
const permission = (publicId, param) => ({
  instance: { key: { publicId, versionId: "1" }, param },
  clientAnnotations: { isEditedByUser: true },
  isRequired: true,
});
const globalKey = (key, read, write, execute) => ({
  type: 3,
  mapKey: [string("key"), string("read"), string("write"), string("execute")],
  mapValue: [string(key), bool(read), bool(write), bool(execute)],
});

const permissions = [
  // Only the site files on Usertick's CDN.
  permission("inject_script", [{ key: "urls", value: { type: 2, listItem: [string("https://cdn.usertick.com/s/*")] } }]),
  permission("access_globals", [
    {
      key: "keys",
      value: {
        type: 2,
        listItem: [
          globalKey("Usertick._loaded", true, false, false),
          globalKey("Usertick._q", true, false, false),
          globalKey("Usertick.trigger", false, false, true),
          globalKey("_utCustomEventQueue", true, true, false),
        ],
      },
    },
  ]),
];

const parameters = JSON.parse(readFileSync(src("parameters.json"), "utf8"));
const code = readFileSync(src("code.js"), "utf8").trim();
const tests = readFileSync(src("tests.yaml"), "utf8").trim();

/** The whole template.tpl as Tag Manager imports it. */
export function renderTemplate() {
  const sections = [
  [
    "___TERMS_OF_SERVICE___",
    "By creating or modifying this file you agree to Google Tag Manager's Community\nTemplate Gallery Developer Terms of Service available at\nhttps://developers.google.com/tag-manager/gallery-tos (or such other URL as\nGoogle may provide), as modified from time to time.",
  ],
  ["___INFO___", JSON.stringify(info, null, 2)],
  ["___TEMPLATE_PARAMETERS___", JSON.stringify(parameters, null, 2)],
  ["___SANDBOXED_JS_FOR_WEB_TEMPLATE___", code],
  ["___WEB_PERMISSIONS___", JSON.stringify(permissions, null, 2)],
  ["___TESTS___", tests],
  ["___NOTES___", "Built by scripts/build.mjs from src/."],
  ];
  return sections.map(([head, body]) => `${head}\n\n${body}\n`).join("\n\n");
}

export { permissions };

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  writeFileSync(new URL("../template.tpl", import.meta.url), renderTemplate());
  console.log("template.tpl written");
}
