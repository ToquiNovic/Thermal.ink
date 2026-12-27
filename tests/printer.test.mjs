import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { dictionaries } from "../src/i18n/dictionaries.ts";
import * as printer from "../src/services/printer.service.ts";

const encode = (content) =>
  Buffer.from(
    new printer.PrinterService().generateContent([
      { id: "1", type: "text", content, align: "left" },
    ]),
  );

test("uppercase accents and the euro sign are not replaced by '?'", () => {
  for (const char of "ÁÍÓÚ€") {
    assert.equal(encode(char).includes("?"), false, `${char} was lost`);
  }
});

test("uppercase accents use code page 850", () => {
  assert.ok(encode("Í").includes(Buffer.from([0x1b, 0x74, 0x02, 0xd6])));
});

test("text that already printed well keeps code page 437", () => {
  const bytes = encode("año café");
  assert.ok(bytes.includes(Buffer.from([0x1b, 0x74, 0x00, 0x61, 0xa4, 0x6f])));
  assert.equal(bytes.includes(Buffer.from([0x1b, 0x74, 0x02])), false);
});

test("both languages define every status", () => {
  assert.deepEqual(
    Object.keys(dictionaries.en.status).sort(),
    Object.keys(dictionaries.es.status).sort(),
  );
});

test("failures become statuses that both languages can show", () => {
  const cases = [
    [new printer.PrinterError("error_service"), "error_service"],
    [new Error("Bluetooth Device is no longer in range."), "error_range"],
    [new Error("User cancelled the requestDevice() chooser."), "cancelled"],
    [new Error("Something else"), "error_unknown"],
    ["not an error", "error_unknown"],
  ];
  for (const [error, expected] of cases) {
    const status = printer.statusFromError(error);
    assert.equal(status, expected);
    assert.ok(dictionaries.es.status[status]);
    assert.ok(dictionaries.en.status[status]);
  }
});

test("connecting without Web Bluetooth reports an unsupported browser", async () => {
  await assert.rejects(new printer.PrinterService().connect(), {
    code: "error_unsupported",
  });
});

test("the manifest exists and its icons are served", () => {
  const manifest = JSON.parse(readFileSync("public/manifest.json", "utf8"));
  assert.equal(manifest.name, "Thermal.ink");
  assert.ok(manifest.icons.length > 0);
  for (const { src } of manifest.icons) {
    assert.ok(existsSync(`public${src}`) || existsSync(`src/app${src}`), src);
  }
});
