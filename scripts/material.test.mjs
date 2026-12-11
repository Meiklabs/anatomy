import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { ISO_CSS, solidSvg } from "../kit/iso-kit.mjs";

const materials = ["leaf", "stem", "petal", "shell", "wood", "brass", "skin", "water", "scale"];
const tones = ["--mat-fill", "--mat-s0", "--mat-s1", "--mat-s2", "--mat-s3", "--mat-top", "--mat-line"];

const blockOf = (css, name) => {
  const match = css.match(new RegExp(`\\.iso-solid\\[data-material="${name}"\\]\\{([^}]*)\\}`));
  return match ? match[1] : "";
};

test("every material defines its seven tones in ISO_CSS", () => {
  for (const name of materials) {
    const block = blockOf(ISO_CSS, name);
    assert.ok(block, `material ${name} missing from ISO_CSS`);
    for (const tone of tones) assert.ok(block.includes(`${tone}:`), `${name} has no ${tone}`);
  }
});

test("kit/iso.css and kit/iso-kit.ts carry the same material palette as the source", () => {
  const css = readFileSync(new URL("../kit/iso.css", import.meta.url), "utf8");
  const ts = readFileSync(new URL("../kit/iso-kit.ts", import.meta.url), "utf8");
  for (const name of materials) assert.equal(blockOf(css, name), blockOf(ISO_CSS, name), `iso.css differs for ${name}`);
  for (const name of materials) assert.equal(blockOf(ts, name), blockOf(ISO_CSS, name), `iso-kit.ts differs for ${name}`);
});

test("a solid carries its material to the page", () => {
  const paths = { fill: "M0 0", outline: "M0 0", crease: "", top: "", shades: ["", "", "", ""] };
  assert.match(solidSvg(paths, { material: "leaf" }), /data-material="leaf"/);
  assert.doesNotMatch(solidSvg(paths), /data-material/, "a solid without material must render as before");
});

test("the material rules only reach fills, tops, creases and edges", () => {
  assert.match(ISO_CSS, /\.iso-solid\[data-material\]>\.iso-fill\{fill:var\(--mat-fill\)\}/);
  assert.match(ISO_CSS, /\.iso-solid\[data-material\]>\.iso-shade\[data-shade="3"\]\{fill:var\(--mat-s3\)\}/);
  assert.match(ISO_CSS, /\.iso-solid\[data-material\]>\.iso-crease,\.iso-solid\[data-material\]>\.iso-bevel\{stroke:var\(--mat-line\)\}/);
});
