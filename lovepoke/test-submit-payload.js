const assert = require("assert");
const fs = require("fs");
const path = require("path");

const js = fs.readFileSync(path.join(__dirname, "lovepoke.js"), "utf8");
const gs = fs.readFileSync(path.join(__dirname, "apps-script", "Code.gs"), "utf8");

assert.match(js, /imageBase64/);
assert.match(js, /originalImageBase64/);
assert.match(js, /blobToBase64/);
assert.match(js, /canvasToBlob\(out, "image\/png"\)/);
assert.doesNotMatch(js, /imageBytes: cropBytes/);
assert.doesNotMatch(js, /originalImageBytes: originalBytes/);
assert.match(js, /Preparing photos/);
assert.match(js, /Uploading and saving your order/);
assert.match(js, /Finishing your confirmation/);

assert.match(gs, /imageBase64/);
assert.match(gs, /originalImageBase64/);
assert.match(gs, /Utilities\.base64Decode/);
assert.match(gs, /"imageBytes"/);
assert.match(gs, /"originalImageBytes"/);
assert.match(gs, /data\[bytesKey\]/);

console.log("submit payload checks passed");
