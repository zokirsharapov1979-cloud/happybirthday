import test from 'node:test';
import assert from 'node:assert/strict';
import {
  areAllCandlesOut,
  blowOutAllCandles,
  CANDLE_WISHES,
  countLitCandles,
  createBurstPieces,
  createInitialCandles,
  cycleIndex,
  extinguishCandleAt,
  getCandleWish,
  KEEPSAKE_PHRASES,
  shouldAutostartOpened,
  TOTAL_CANDLES,
} from './cardLogic';

test('initial candles are all lit', () => {
  const candles = createInitialCandles();
  assert.equal(candles.length, TOTAL_CANDLES);
  assert.equal(countLitCandles(candles), TOTAL_CANDLES);
  assert.equal(areAllCandlesOut(candles), false);
});

test('extinguishing candles updates count and triggers completion when all are out', () => {
  let candles = createInitialCandles(3);
  candles = extinguishCandleAt(candles, 1);
  assert.deepEqual(candles, [true, false, true]);
  assert.equal(countLitCandles(candles), 2);
  assert.equal(areAllCandlesOut(candles), false);

  candles = extinguishCandleAt(candles, 99);
  assert.deepEqual(candles, [true, false, true]);

  candles = blowOutAllCandles(candles);
  assert.equal(countLitCandles(candles), 0);
  assert.equal(areAllCandlesOut(candles), true);
});

test('cycleIndex wraps cleanly forward and backward', () => {
  assert.equal(cycleIndex(0, 4, -1), 3);
  assert.equal(cycleIndex(3, 4, 1), 0);
  assert.equal(cycleIndex(1, 4, 2), 3);
  assert.equal(cycleIndex(2, 0, 1), 0);
});

test('shouldAutostartOpened detects autostart=1 query param', () => {
  assert.equal(shouldAutostartOpened('?autostart=1'), true);
  assert.equal(shouldAutostartOpened('autostart=1&view=card'), true);
  assert.equal(shouldAutostartOpened('?autostart=0'), false);
  assert.equal(shouldAutostartOpened(''), false);
});

test('keepsake phrases include birthday wish and createBurstPieces produces valid specs', () => {
  assert.ok(KEEPSAKE_PHRASES.length >= 3);
  assert.ok(KEEPSAKE_PHRASES[0].english.toLowerCase().includes('birthday'));

  let seed = 0.25;
  const rng = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
  const pieces = createBurstPieces(500, 400, 24, rng);
  assert.equal(pieces.length, 24);
  for (const p of pieces) {
    assert.ok(Number.isFinite(p.x) && Number.isFinite(p.y));
    assert.ok(p.size >= 6);
    assert.ok(p.color.startsWith('#'));
  }
});

test('CANDLE_WISHES covers all 5 candles and getCandleWish handles bounds safely', () => {
  assert.equal(CANDLE_WISHES.length, TOTAL_CANDLES);
  assert.equal(getCandleWish(null), null);
  assert.equal(getCandleWish(-1), null);
  assert.equal(getCandleWish(5), null);
  assert.ok(getCandleWish(2)?.text.includes('5.0 GPA'));
  assert.ok(getCandleWish(4)?.text.toLowerCase().includes('meet in person'));
});
