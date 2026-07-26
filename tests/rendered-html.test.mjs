import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

async function render() {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);

  return worker.fetch(
    new Request("http://localhost/", {
      headers: { accept: "text/html" },
    }),
    {
      ASSETS: {
        fetch: async () => new Response("Not found", { status: 404 }),
      },
    },
    {
      waitUntil() {},
      passThroughOnException() {},
    },
  );
}

test("server-renders the Literiada start screen", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /<title>Literiada/);
  assert.match(html, /Jedna litera\./);
  assert.match(html, /Pięć kategorii\./);
  assert.match(html, /Czas start!/);
  assert.match(html, /Układamy pierwszą rundę/);
  assert.doesNotMatch(html, /codex-preview/);
  assert.doesNotMatch(html, /react-loading-skeleton/);
});

test("contains the MVP game and print contracts", async () => {
  const [page, data, css, layout, packageJson] = await Promise.all([
    readFile(new URL("../app/page.tsx", import.meta.url), "utf8"),
    readFile(new URL("../app/game-data.ts", import.meta.url), "utf8"),
    readFile(new URL("../app/globals.css", import.meta.url), "utf8"),
    readFile(new URL("../app/layout.tsx", import.meta.url), "utf8"),
    readFile(new URL("../package.json", import.meta.url), "utf8"),
  ]);

  assert.match(page, /DOROŚLI/);
  assert.match(page, /DZIECI/);
  assert.match(page, /Czas dorosłych minął — odłóżcie długopisy/);
  assert.match(page, /localStorage\.setItem\("literiada-settings"/);
  assert.match(page, /window\.print/);
  assert.match(page, /Punktacja 3–2–1/);
  assert.match(data, /selected\.push\(selectedFun\)/);
  assert.match(data, /selected\.every/);
  assert.match(css, /@page/);
  assert.match(css, /A4 landscape/);
  assert.match(layout, /metadataBase/);
  assert.doesNotMatch(packageJson, /react-loading-skeleton/);
});
