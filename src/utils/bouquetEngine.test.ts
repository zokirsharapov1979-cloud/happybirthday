import test from 'node:test';
import assert from 'node:assert/strict';
import {
  generateBouquetCloud,
  getIntroPhase,
  INTRO_TOTAL_MS,
  PHASE_TIMINGS,
  projectBouquetPoint,
  smoothstep,
} from './bouquetEngine';

test('getIntroPhase transitions cleanly across all choreography stages', () => {
  assert.equal(getIntroPhase(0), 'assemble');
  assert.equal(getIntroPhase(PHASE_TIMINGS.assembleEnd - 1), 'assemble');
  assert.equal(getIntroPhase(PHASE_TIMINGS.assembleEnd), 'admire');
  assert.equal(getIntroPhase(PHASE_TIMINGS.admireEnd), 'scatter');
  assert.equal(getIntroPhase(PHASE_TIMINGS.scatterEnd), 'morph');
  assert.equal(getIntroPhase(PHASE_TIMINGS.morphEnd), 'fadeout');
  assert.equal(getIntroPhase(INTRO_TOTAL_MS), 'done');
});

test('smoothstep clamps and eases cleanly', () => {
  assert.equal(smoothstep(-1), 0);
  assert.equal(smoothstep(0), 0);
  assert.equal(smoothstep(0.5), 0.5);
  assert.equal(smoothstep(1), 1);
  assert.equal(smoothstep(2), 1);
});

test('generateBouquetCloud is deterministic and builds complete flower & envelope arrays', () => {
  const cloudA = generateBouquetCloud(7);
  const cloudB = generateBouquetCloud(7);

  assert.ok(cloudA.count > 8000, `expected >8000 particles, got ${cloudA.count}`);
  assert.equal(cloudA.count, cloudB.count);
  assert.equal(cloudA.target.length, cloudA.count * 3);
  assert.equal(cloudA.color.length, cloudA.count * 3);
  assert.equal(cloudA.letterTargetX.length, cloudA.count);
  assert.equal(cloudA.letterTargetY.length, cloudA.count);

  // Determinism check
  assert.equal(cloudA.target[0], cloudB.target[0]);
  assert.equal(cloudA.color[100], cloudB.color[100]);

  // Envelope target bounds check
  for (let i = 0; i < cloudA.count; i += 25) {
    assert.ok(cloudA.letterTargetX[i] >= -0.52 && cloudA.letterTargetX[i] <= 0.52);
    assert.ok(cloudA.letterTargetY[i] >= -0.52 && cloudA.letterTargetY[i] <= 0.52);
  }
});

test('projectBouquetPoint projects origin near viewport center', () => {
  const p = projectBouquetPoint(0, -0.08, 0, 0, 1, 1440, 900);
  assert.ok(Math.abs(p.sx - 720) < 1);
  assert.ok(Math.abs(p.sy - 900 * 0.44) < 1);
});
