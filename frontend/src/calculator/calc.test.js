import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  initialCalc, pressDigit, pressOp, pressEquals, pressPercent, pressSign, pressBackspace, expression,
} from './calc.js';

const type = (keys, s = initialCalc) => {
  for (const k of keys) {
    if (/[0-9.]/.test(k)) s = pressDigit(s, k);
    else if (k === '=') s = pressEquals(s);
    else if (k === '%') s = pressPercent(s);
    else if (k === '±') s = pressSign(s);
    else if (k === '⌫') s = pressBackspace(s);
    else s = pressOp(s, k);
  }
  return s.display;
};

test('adds', () => assert.equal(type(['1', '2', '+', '3', '=']), '15'));
test('subtracts to negative', () => assert.equal(type(['3', '−', '5', '=']), '-2'));
test('adds decimals without float noise', () => assert.equal(type(['0', '.', '1', '+', '0', '.', '2', '=']), '0.3'));
test('divides', () => assert.equal(type(['9', '÷', '4', '=']), '2.25'));
test('division by zero shows Error', () => assert.equal(type(['5', '÷', '0', '=']), 'Error'));
test('chains operations', () => assert.equal(type(['2', '+', '3', '×', '4', '=']), '20'));
test('percent', () => assert.equal(type(['5', '0', '%']), '0.5'));
test('sign toggle', () => assert.equal(type(['7', '±']), '-7'));
test('backspace', () => assert.equal(type(['1', '2', '3', '⌫']), '12'));
test('ignores second decimal point', () => assert.equal(type(['1', '.', '.', '5']), '1.5'));
test('a PIN typed then = shows just the number', () => assert.equal(type(['4', '8', '2', '1', '=']), '4821'));

// Expression line: what a person sees above the big number.
const exprAfter = (keys) => {
  let s = initialCalc;
  for (const k of keys) {
    if (/[0-9.]/.test(k)) s = pressDigit(s, k);
    else if (k === '=') s = pressEquals(s);
    else s = pressOp(s, k);
  }
  return expression(s);
};
test('shows "7 +" after pressing plus', () => assert.equal(exprAfter(['7', '+']), '7 +'));
test('shows "7 + 7" while typing', () => assert.equal(exprAfter(['7', '+', '7']), '7 + 7'));
test('shows "7 + 7 =" after equals', () => assert.equal(exprAfter(['7', '+', '7', '=']), '7 + 7 ='));
test('clears the finished sum when a new number starts', () => assert.equal(exprAfter(['7', '+', '7', '=', '3']), ''));
