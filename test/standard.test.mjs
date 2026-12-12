import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import vm from "node:vm";
import { readFileSync } from "node:fs";

const require = createRequire(import.meta.url);
const S = require("../lib.js");

const close = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${a} should be ${b}`);

test("a number written in standard form", () => {
  const a = S.normalise(45000);
  close(a.mantissa, 4.5);
  assert.equal(a.exponent, 4);
  assert.equal(a.text, "4.5 × 10^4");
  const b = S.normalise(0.00032);
  close(b.mantissa, 3.2);
  assert.equal(b.exponent, -4);
  assert.equal(S.normalise(0).text, "0");
});

test("a number read back from standard form", () => {
  close(S.parse("3.2 × 10^5").value, 320000);
  close(S.parse("3.2x10^5").value, 320000);
  close(S.parse("5").value, 5);
  close(S.parse("-1.5 × 10^-3").value, -0.0015);
  close(S.parse("4 x 10 4".replace(" 4", "^4")).value, 40000);
});

test("an exact power of ten keeps its mantissa in range", () => {
  assert.equal(S.normalise(1000).text, "1 × 10^3");
  assert.equal(S.normalise(0.001).text, "1 × 10^-3");
  close(S.normalise(1000).mantissa, 1);
});

test("adding two numbers in standard form", () => {
  const sum = S.add("3 × 10^4", "2 × 10^4");
  close(sum.mantissa, 5);
  assert.equal(sum.exponent, 4);
  const mixed = S.add("3 × 10^4", "2 × 10^3");
  close(mixed.mantissa, 3.2);
  assert.equal(mixed.exponent, 4);
});

test("multiplying and dividing", () => {
  const p = S.multiply("3 × 10^4", "2 × 10^5");
  close(p.mantissa, 6);
  assert.equal(p.exponent, 9);
  const d = S.divide("8 × 10^6", "2 × 10^2");
  close(d.mantissa, 4);
  assert.equal(d.exponent, 4);
  const carry = S.multiply("6 × 10^3", "3 × 10^4");
  close(carry.mantissa, 1.8);
  assert.equal(carry.exponent, 8);
});

test("the order of magnitude", () => {
  // the exponent the number carries in standard form: 4500 is 4.5 x 10^3 and 7000 is 7 x 10^3
  assert.equal(S.orderOfMagnitude(4500).exponent, 3);
  assert.equal(S.orderOfMagnitude(7000).exponent, 3);
  assert.equal(S.orderOfMagnitude(0.004).exponent, -3);
  assert.equal(S.orderOfMagnitude(7000).text, '10^3');
  assert.equal(S.orderOfMagnitude(0).text, "0");
});

test("comparing two numbers by their orders", () => {
  const c = S.compare("3 × 10^5", "8 × 10^5");
  assert.equal(c.bigger, "التاني");
  assert.equal(c.sameOrder, true);
  const d = S.compare("3 × 10^5", "8 × 10^4");
  assert.equal(d.bigger, "الأول");
  assert.equal(d.sameOrder, false);
  assert.ok(d.ratio > 3);
  const far = S.compare("2 × 10^8", "4 × 10^3");
  assert.equal(far.bigger, "الأول");
  assert.equal(far.sameOrder, false);
});

test("rounding to significant figures, and what it refuses", () => {
  assert.equal(S.toStandard(45600, 2).text, "4.6 × 10^4");
  assert.equal(S.toStandard(0.003456, 3).text, "3.46 × 10^-3");
  assert.throws(() => S.toStandard(100, 0), /بين 1 و 12/);
  assert.throws(() => S.toStandard(100, 2.5), /لازم يكون صحيح/);
  assert.throws(() => S.parse("abc"), /مش مفهومة/);
  assert.throws(() => S.parse(""), /مفيش عدد/);
  assert.throws(() => S.divide("1 × 10^2", "0"), /نقسم على صفر/);
  assert.throws(() => S.normalise("abc"), /لازم يكون رقم/);

  const code = readFileSync(new URL("../lib.js", import.meta.url), "utf8");
  const box = { Math: Math, Number: Number, String: String, isFinite: isFinite };
  box.globalThis = box;
  vm.createContext(box);
  vm.runInContext(code, box);
  assert.equal(typeof box.StandardForm.normalise, "function");
  assert.equal(box.StandardForm.normalise(45000).text, "4.5 × 10^4");
  close(box.StandardForm.multiply("3 × 10^4", "2 × 10^5").mantissa, 6);
});