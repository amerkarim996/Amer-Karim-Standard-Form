# Amer Karim — Standard Form

Standard form as a working page: a number written as A × 10ⁿ with A between 1 and 10, a value read back from that
form, the arithmetic done in it with the answer put back into it, the order of magnitude, and a comparison of two
numbers by their orders rather than by their digits.

Live page: <https://amerkarim996.github.io/Amer-Karim-Standard-Form/>

Every number on the page comes from `lib.js`, the same file the test suite runs, so the page and the tests
cannot drift apart.

## What it does

- **Writing a number**: 45000 becomes 4.5 × 10⁴ and 0.00032 becomes 3.2 × 10⁻⁴, with A and n shown separately, and
  the exact powers of ten kept clean (1000 is 1 × 10³, not 10 × 10²).
- **Rounding to significant figures** in standard form: 45600 to two figures is 4.6 × 10⁴.
- **Adding, multiplying and dividing** numbers given as `3 × 10^4`: the exponents add for a product and subtract
  for a quotient, and an answer that lands on 18 × 10⁷ is carried back to 1.8 × 10⁸.
- **The order of magnitude** as the exponent the number carries, which is the definition a paper uses.
- **Comparing two numbers** by their orders, with the ratio and a note when the two share an order.
- Refusals: text that is not a number in either form, a division by zero, a significant-figure count that is not a
  whole number between 1 and 12, and an empty box.

## Worked cases

- 3 × 10⁴ plus 2 × 10⁴ is 5 × 10⁴; adding 2 × 10³ to 3 × 10⁴ gives 3.2 × 10⁴.
- 3 × 10⁴ times 2 × 10⁵ is 6 × 10⁹, and 8 × 10⁶ over 2 × 10² is 4 × 10⁴.
- 4500 is of order 10³ and 7000 is of order 10³ too, while 3 × 10⁵ against 8 × 10⁴ is not the same order and the
  first is the bigger.

## What it does not do

No scientific notation for very small or very large values beyond what a double can hold exactly, no unit prefixes,
and no significant-figure rules for combining measurements (that is a separate topic). The order of magnitude is
the exponent, not the nearest power of ten.

## Why the numbers can be trusted

`lib.js` holds the maths and is loaded by both the page and the suite. The suite checks the written form of three
numbers including zero, four parses from typed text, an exact power of ten at both ends, the addition with and
without matching exponents, the multiplication, the division and a carry past 10, three orders of magnitude, two
comparisons with their ratio and same-order flag, two roundings to significant figures, every refusal, and that the
file defines its global in a bare context with no module.

```
npm test
```

## Files

- `lib.js` — the maths, no DOM, works in the page and in Node.
- `index.html` — the page, three sections, Arabic labels, notation isolated left to right.
- `test/standard.test.mjs` — the suite.
- `.github/workflows/ci.yml` — runs the suite on Node 18, 20 and 22 and checks the page still loads `lib.js`.

MIT licensed.