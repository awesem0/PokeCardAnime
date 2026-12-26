const assert = require("assert");
const fs = require("fs");
const path = require("path");

const root = __dirname;
const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
const css = fs.readFileSync(path.join(root, "lovepoke.css"), "utf8");
const js = fs.readFileSync(path.join(root, "lovepoke.js"), "utf8");

const viewport = html.match(/<meta name="viewport" content="([^"]+)">/);
assert.ok(viewport, "viewport meta tag is present");
assert.match(viewport[1], /width=device-width/);
assert.match(viewport[1], /initial-scale=1/);
assert.doesNotMatch(viewport[1], /user-scalable\s*=\s*no/i);
assert.doesNotMatch(viewport[1], /maximum-scale\s*=\s*1/);

assert.match(css, /html,\s*body\s*\{[^}]*touch-action:\s*manipulation/s);
assert.match(css, /#cardCanvas\s*\{[^}]*touch-action:\s*none/s);

assert.doesNotMatch(js, /requestFullscreen|webkitRequestFullscreen/i);
assert.match(js, /function bindDoubleTapGuard/);
assert.match(js, /addEventListener\(\s*["']touchend["']/);
assert.match(js, /addEventListener\(\s*["']touchstart["']/);
assert.match(js, /passive:\s*false/);
assert.match(js, /bindDoubleTapGuard\(\)/);

console.log("double-tap zoom guards passed");
