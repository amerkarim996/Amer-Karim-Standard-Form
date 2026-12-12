// Amer Karim Standard Form - a number written as A times ten to a power, the same value read back, the
// arithmetic done in that form with the answer put back into it, and the order of magnitude that decides
// which of two numbers is bigger at a glance (no DOM)
(function (root) {
  'use strict';

  function num(v, name) {
    var n = Number(v);
    if (!isFinite(n)) throw new Error(name + ' لازم يكون رقم');
    return n;
  }

  function normalise(value) {
    var v = num(value, 'العدد');
    if (v === 0) return { mantissa: 0, exponent: 0, text: '0' };
    var exponent = Math.floor(Math.log10(Math.abs(v)));
    var mantissa = v / Math.pow(10, exponent);
    // the logarithm can land one off at an exact power of ten, so put the mantissa back in range
    while (Math.abs(mantissa) >= 10) { mantissa /= 10; exponent += 1; }
    while (Math.abs(mantissa) < 1) { mantissa *= 10; exponent -= 1; }
    mantissa = Math.round(mantissa * 1e12) / 1e12;
    return { mantissa: mantissa, exponent: exponent, text: mantissa + ' × 10^' + exponent };
  }

  function parse(text) {
    if (typeof text !== 'string') throw new Error('اكتب العدد كنص، زي 3.2 × 10^5');
    var s = text.trim().toLowerCase().replace(/\s+/g, '').replace(/×/g, 'x').replace(/\*/g, 'x').replace(/\u2212/g, '-');
    if (s === '') throw new Error('مفيش عدد مكتوب');
    var m = /^([+-]?\d*\.?\d+)(?:x10\^?([+-]?\d+))?$/.exec(s);
    if (!m) throw new Error('الصيغة "' + text + '" مش مفهومة، اكتب زي 3.2x10^5 أو 3.2 × 10^5');
    var mantissa = Number(m[1]);
    var exponent = m[2] === undefined ? 0 : Number(m[2]);
    if (!isFinite(mantissa) || !isFinite(exponent)) throw new Error('الأرقام مش مفهومة');
    return { mantissa: mantissa, exponent: exponent, value: mantissa * Math.pow(10, exponent) };
  }

  function add(a, b) {
    var x = parse(a), y = parse(b);
    return normalise(x.value + y.value);
  }

  function multiply(a, b) {
    var x = parse(a), y = parse(b);
    return normalise(x.value * y.value);
  }

  function divide(a, b) {
    var x = parse(a), y = parse(b);
    if (y.value === 0) throw new Error('مش ممكن نقسم على صفر');
    return normalise(x.value / y.value);
  }

  // the order of magnitude is the exponent the number carries in standard form: 4500 is 4.5 x 10^3, so it
  // is of order 10^3. That is the definition a paper uses, not the nearest-power rounding.
  function orderOfMagnitude(value) {
    var n = normalise(value);
    if (n.mantissa === 0) return { exponent: 0, rounded: 0, text: '0' };
    return { exponent: n.exponent, rounded: Math.pow(10, n.exponent), text: '10^' + n.exponent };
  }

  function compare(a, b) {
    var x = parse(a), y = parse(b);
    var xo = orderOfMagnitude(x.value), yo = orderOfMagnitude(y.value);
    return {
      first: normalise(x.value),
      second: normalise(y.value),
      bigger: x.value > y.value ? 'الأول' : (y.value > x.value ? 'التاني' : 'متساويان'),
      ratio: y.value === 0 ? Infinity : x.value / y.value,
      orders: [xo.exponent, yo.exponent],
      sameOrder: xo.exponent === yo.exponent
    };
  }

  function toStandard(value, significantFigures) {
    var n = normalise(value);
    if (significantFigures === undefined) return n;
    var digits = Number(significantFigures);
    if (!isFinite(digits) || Math.floor(digits) !== digits) throw new Error('عدد الأرقام المعنوية لازم يكون صحيح');
    if (digits < 1 || digits > 12) throw new Error('عدد الأرقام المعنوية لازم يكون بين 1 و 12');
    var factor = Math.pow(10, digits - 1);
    var roundedMantissa = Math.round(n.mantissa * factor) / factor;
    var exponent = n.exponent;
    if (Math.abs(roundedMantissa) >= 10) { roundedMantissa /= 10; exponent += 1; }
    return { mantissa: roundedMantissa, exponent: exponent, text: roundedMantissa + ' × 10^' + exponent };
  }

  var api = {
    normalise: normalise,
    parse: parse,
    add: add,
    multiply: multiply,
    divide: divide,
    orderOfMagnitude: orderOfMagnitude,
    compare: compare,
    toStandard: toStandard
  };

  if (typeof module === 'object' && module.exports) module.exports = api;
  root.StandardForm = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);