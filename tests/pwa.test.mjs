import test from "node:test";import assert from "node:assert/strict";import{readFileSync,existsSync}from"node:fs";
const root=new URL("../",import.meta.url);
test("pwa shell, manifest, icons, tutorial, install section",()=>{
 const html=readFileSync(new URL("index.html",root),"utf8"),sw=readFileSync(new URL("sw.js",root),"utf8");
 const man=JSON.parse(readFileSync(new URL("manifest.webmanifest",root),"utf8"));
 assert.equal(man.display,"standalone");assert.ok(man.icons.length>=3);
 assert.match(sw,/skipWaiting/);assert.match(sw,/clients\.claim/);
 assert.match(html,/Install on your phone/);assert.match(html,/How it works/);assert.match(html,/tutorial/);
 for(const f of["favicon.ico","favicon-32.png","apple-touch-icon.png","icon-192.png","icon-512.png","maskable-512.png","SPEC.md","README.md"])
  assert.ok(existsSync(new URL(f,root)),f)});
test("drag pointer events + preview wiring",()=>{const app=readFileSync(new URL("src/app.js",root),"utf8");
 assert.match(app,/pointerdown/);assert.match(app,/pointermove/);assert.match(app,/pointerup/);assert.match(app,/previewScores/)});
