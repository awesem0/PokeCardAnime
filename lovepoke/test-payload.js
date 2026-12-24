const assert = require("assert");

function makeOrderRef(isTest) {
  return `${isTest ? "TEST-" : ""}LG-REF`;
}

const ref = makeOrderRef(true);
assert.ok(ref.startsWith("TEST-LG-"));
assert.strictEqual(makeOrderRef(false).startsWith("LG-"), true);

const payload = {
  productType: "LovePoke Gold",
  borderColorId: "gold",
  pillColorId: "maroon",
  title: "TEST Forever Love",
  message: JSON.stringify({ productType: "LovePoke Gold", borderColorId: "gold" })
};
assert.strictEqual(payload.productType, "LovePoke Gold");
assert.ok(payload.message.includes("LovePoke Gold"));
console.log("payload checks passed");
