import assert from "node:assert/strict";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { inflateRawSync } from "node:zlib";
import test from "node:test";
import { ovaPage, ovaZip, scormManifest, writeOva } from "./ova.mjs";

const meta = {
  title: "Medir con un indicador",
  slug: "indicador",
  description: "Cómo la aguja convierte una diferencia de altura en una lectura.",
  author: "Anatomy",
  keywords: ["metrología"],
  language: "es",
  masteryScore: 70,
  typicalLearningTime: "00:30:00",
};

const quiz = {
  questions: [
    { prompt: "¿Una vuelta?", options: [{ text: "10", feedback: "no" }, { text: "20", correct: true, feedback: "sí" }] },
  ],
};

function unzip(buffer) {
  const end = buffer.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]));
  const count = buffer.readUInt16LE(end + 10);
  let offset = buffer.readUInt32LE(end + 16);
  const files = new Map();
  for (let index = 0; index < count; index += 1) {
    const method = buffer.readUInt16LE(offset + 10);
    const size = buffer.readUInt32LE(offset + 20);
    const nameLength = buffer.readUInt16LE(offset + 28);
    const extraLength = buffer.readUInt16LE(offset + 30);
    const commentLength = buffer.readUInt16LE(offset + 32);
    const local = buffer.readUInt32LE(offset + 42);
    const name = buffer.toString("utf8", offset + 46, offset + 46 + nameLength);
    const start = local + 30 + buffer.readUInt16LE(local + 26) + buffer.readUInt16LE(local + 28);
    const data = buffer.subarray(start, start + size);
    files.set(name, (method === 8 ? inflateRawSync(data) : data).toString("utf8"));
    offset += 46 + nameLength + extraLength + commentLength;
  }
  return files;
}

test("the manifest is SCORM 1.2 and carries LOM metadata", () => {
  const manifest = scormManifest({ ...meta, title: "A & B <C>" }, ["index.html", "poster.png"]);
  assert.match(manifest, /<schemaversion>1\.2<\/schemaversion>/);
  assert.match(manifest, /adlcp:scormtype="sco"/);
  assert.match(manifest, /<adlcp:masteryscore>70<\/adlcp:masteryscore>/);
  assert.match(manifest, /<file href="poster\.png"\/>/);
  assert.match(manifest, /imsmd_rootv1p2p1/);
  assert.match(manifest, /A &amp; B &lt;C&gt;/);
  assert.doesNotMatch(manifest, /A & B/);
});

test("the manifest refuses a metadata field the LMS needs", () => {
  assert.throws(() => scormManifest({ title: "sin autor", description: "x" }), /meta\.author/);
});

test("the zip is readable and rebuilds byte for byte", () => {
  const files = [{ name: "index.html", content: "<p>hola</p>".repeat(50) }, { name: "imsmanifest.xml", content: "<manifest/>" }];
  const first = ovaZip(files);
  assert.deepEqual([...unzip(first).keys()], ["imsmanifest.xml", "index.html"]);
  assert.equal(unzip(first).get("index.html"), files[0].content);
  assert.deepEqual(first, ovaZip(files));
});

test("the page keeps the figure, the objectives and the quiz, and reports to the LMS", () => {
  const page = ovaPage({ meta, plate: '<figure class="iso-figure">figura</figure>', objectives: ["Leer la escala"], quiz, script: "const tour = 1;" });
  assert.match(page, /<html lang="es">/);
  assert.match(page, /<h1>Medir con un indicador<\/h1>/);
  assert.match(page, /Leer la escala/);
  assert.match(page, /class="iso-figure"/);
  assert.match(page, /const tour = 1;/);
  assert.match(page, /LMSInitialize/);
  assert.match(page, /cmi\.core\.lesson_status/);
  assert.match(page, /cmi\.interactions\./);
  assert.match(page, /student_response/);
  assert.match(page, /name="q0"/);
});

test("a title with markup cannot break the page or the manifest", () => {
  const page = ovaPage({ meta: { ...meta, title: '<script>alert("x")</script>' }, quiz: null });
  assert.doesNotMatch(page, /<script>alert/);
  assert.match(page, /&lt;script&gt;/);
  assert.doesNotMatch(page, /<\/script><script/);
});

test("writeOva writes the folder, the manifest and a zip that holds both", async () => {
  const root = await mkdtemp(join(tmpdir(), "anatomy-ova-"));
  try {
    const dir = join(root, "ova");
    const result = writeOva({ dir, meta, files: [{ name: "index.html", content: "<p>hola</p>" }] });
    assert.equal(await readFile(join(dir, "index.html"), "utf8"), "<p>hola</p>");
    assert.match(await readFile(result.manifest, "utf8"), /<file href="index\.html"\/>/);
    const packed = unzip(await readFile(result.zip));
    assert.deepEqual([...packed.keys()], ["imsmanifest.xml", "index.html"]);
    assert.equal(packed.get("index.html"), "<p>hola</p>");
    const stale = writeOva({ dir, meta, files: [{ name: "index.html", content: "<p>otra</p>" }, { name: "imsmanifest.xml", content: "obsoleto" }] });
    const repacked = unzip(await readFile(stale.zip));
    assert.deepEqual([...repacked.keys()], ["imsmanifest.xml", "index.html"]);
    assert.doesNotMatch(repacked.get("imsmanifest.xml"), /obsoleto/);
    assert.throws(() => writeOva({ dir, meta, files: [{ name: "otra.html", content: "" }] }), /index\.html/);  } finally {
    await rm(root, { recursive: true, force: true });
  }
});
