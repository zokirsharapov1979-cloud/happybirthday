// Deterministic 3D particle bouquet generator ported from guldasta_e57657e8.py
// plus envelope target morphing math for smooth 60fps Canvas 2D rendering.

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface BouquetCloud {
  count: number;
  // Final bouquet 3D positions (flat x,y,z)
  target: Float32Array;
  // Initial swirl origin 3D positions (flat x,y,z)
  start: Float32Array;
  // Outward scatter 3D offsets during explosion phase (flat x,y,z)
  scatterDir: Float32Array;
  // Staggered assemble delays [0..0.6]
  delay: Float32Array;
  // RGB colors [0..255] (flat r,g,b)
  color: Uint8Array;
  // Target envelope morph colors [0..255] (flat r,g,b)
  letterColor: Uint8Array;
  // Normalized envelope target coordinates relative to envelope center (-0.5..0.5 x, -0.5..0.5 y)
  letterTargetX: Float32Array;
  letterTargetY: Float32Array;
  // Per-particle twinkle/size factor
  sparkle: Float32Array;
}

export type IntroPhase = 'assemble' | 'admire' | 'scatter' | 'morph' | 'fadeout' | 'done';

export const INTRO_TOTAL_MS = 7400;

export const PHASE_TIMINGS = {
  assembleEnd: 2600,
  admireEnd: 4100,
  scatterEnd: 5150,
  morphEnd: 6750,
  fadeEnd: INTRO_TOTAL_MS,
} as const;

export function getIntroPhase(elapsedMs: number): IntroPhase {
  if (elapsedMs < PHASE_TIMINGS.assembleEnd) return 'assemble';
  if (elapsedMs < PHASE_TIMINGS.admireEnd) return 'admire';
  if (elapsedMs < PHASE_TIMINGS.scatterEnd) return 'scatter';
  if (elapsedMs < PHASE_TIMINGS.morphEnd) return 'morph';
  if (elapsedMs < PHASE_TIMINGS.fadeEnd) return 'fadeout';
  return 'done';
}

export function smoothstep(t: number): number {
  const c = t < 0 ? 0 : t > 1 ? 1 : t;
  return c * c * (3 - 2 * c);
}

export function easeOutCubic(t: number): number {
  const c = t < 0 ? 0 : t > 1 ? 1 : t;
  return 1 - Math.pow(1 - c, 3);
}

export function easeInOutCubic(t: number): number {
  const c = t < 0 ? 0 : t > 1 ? 1 : t;
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

// Fast seeded PRNG (Mulberry32) matching deterministic feel of np.random.default_rng(7)
export function createRng(seed = 7): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function gaussian(rng: () => number): number {
  const u1 = Math.max(1e-7, rng());
  const u2 = rng();
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
}

function clampByte(n: number): number {
  return n < 0 ? 0 : n > 255 ? 255 : Math.round(n);
}

function mixRgb(
  a: [number, number, number],
  b: [number, number, number],
  t: number,
): [number, number, number] {
  const c = t < 0 ? 0 : t > 1 ? 1 : t;
  return [a[0] + (b[0] - a[0]) * c, a[1] + (b[1] - a[1]) * c, a[2] + (b[2] - a[2]) * c];
}

function makeBasis(axis: Vec3): [Vec3, Vec3, Vec3] {
  const yLen = Math.hypot(axis.x, axis.y, axis.z) || 1;
  const y: Vec3 = {x: axis.x / yLen, y: axis.y / yLen, z: axis.z / yLen};

  // Cross y with [0, 0, 1] -> [y.y, -y.x, 0]
  let xx = y.y;
  let xy = -y.x;
  let xz = 0;
  let xLen = Math.hypot(xx, xy, xz);
  if (xLen < 1e-4) {
    xx = 1;
    xy = 0;
    xz = 0;
    xLen = 1;
  }
  const x: Vec3 = {x: xx / xLen, y: xy / xLen, z: xz / xLen};

  // z = cross(x, y)
  const z: Vec3 = {
    x: x.y * y.z - x.z * y.y,
    y: x.z * y.x - x.x * y.z,
    z: x.x * y.y - x.y * y.x,
  };
  return [x, y, z];
}

function applyBasis(
  lx: number,
  ly: number,
  lz: number,
  basis: [Vec3, Vec3, Vec3],
  center: Vec3,
): [number, number, number] {
  const [bx, by, bz] = basis;
  return [
    lx * bx.x + ly * by.x + lz * bz.x + center.x,
    lx * bx.y + ly * by.y + lz * bz.y + center.y,
    lx * bx.z + ly * by.z + lz * bz.z + center.z,
  ];
}

function sampleEnvelopePoint(rng: () => number): {x: number; y: number; color: [number, number, number]} {
  // Normalized envelope box: x in [-0.5, 0.5], y in [-0.5, 0.5]
  // Note: y positive is DOWN in Canvas 2D coordinates here.
  const r = rng();

  // 1. Crisp berry-rose wax seal at center-ish (slightly above mid like our real envelope)
  if (r < 0.14) {
    const angle = rng() * Math.PI * 2;
    const rad = Math.sqrt(rng()) * 0.088;
    // Slight heart/seal highlight
    const isRim = rad > 0.068;
    return {
      x: Math.cos(angle) * rad,
      y: -0.02 + Math.sin(angle) * rad * 1.25,
      color: isRim ? [232, 92, 138] : [180, 35, 87],
    };
  }

  // 2. Vintage gold postage stamp rectangle in upper-right corner
  if (r < 0.20) {
    const sx = 0.29 + rng() * 0.13;
    const sy = -0.37 + rng() * 0.20;
    const onEdge = sx < 0.306 || sx > 0.404 || sy < -0.354 || sy > -0.186;
    return {
      x: sx,
      y: sy,
      color: onEdge ? [202, 156, 86] : [250, 232, 238],
    };
  }

  // 3. Outer envelope border outline
  if (r < 0.44) {
    const edge = Math.floor(rng() * 4);
    const jitter = (rng() - 0.5) * 0.018;
    if (edge === 0) return {x: -0.5 + rng(), y: -0.5 + jitter, color: [224, 155, 180]};
    if (edge === 1) return {x: -0.5 + rng(), y: 0.5 + jitter, color: [224, 155, 180]};
    if (edge === 2) return {x: -0.5 + jitter, y: -0.5 + rng(), color: [224, 155, 180]};
    return {x: 0.5 + jitter, y: -0.5 + rng(), color: [224, 155, 180]};
  }

  // 4. Envelope top flap triangular creases (exact V pointing to center)
  if (r < 0.62) {
    const t = rng();
    const leftSide = rng() < 0.5;
    const jitter = (rng() - 0.5) * 0.018;
    return {
      x: leftSide ? -0.5 + 0.5 * t : 0.5 - 0.5 * t,
      y: -0.5 + 0.54 * t + jitter,
      color: [212, 118, 152],
    };
  }

  // 5. Lower diagonal envelope seams
  if (r < 0.74) {
    const t = rng();
    const leftSide = rng() < 0.5;
    const jitter = (rng() - 0.5) * 0.018;
    return {
      x: leftSide ? -0.5 + 0.5 * t : 0.5 - 0.5 * t,
      y: 0.5 - 0.49 * t + jitter,
      color: [232, 180, 198],
    };
  }

  // 6. Soft blush-ivory stationery interior fill
  return {
    x: -0.49 + rng() * 0.98,
    y: -0.49 + rng() * 0.98,
    color: [255, 240, 245],
  };
}

export function generateBouquetCloud(seed = 7): BouquetCloud {
  const rng = createRng(seed);
  const px: number[] = [];
  const py: number[] = [];
  const pz: number[] = [];
  const cr: number[] = [];
  const cg: number[] = [];
  const cb: number[] = [];

  const pushPoint = (
    x: number,
    y: number,
    z: number,
    rgb: [number, number, number],
  ) => {
    const shade = 0.93 + rng() * 0.14;
    px.push(x);
    py.push(y);
    pz.push(z);
    cr.push(clampByte(rgb[0] * shade));
    cg.push(clampByte(rgb[1] * shade));
    cb.push(clampByte(rgb[2] * shade));
  };

  // --- Tulips (matching guldasta_e57657e8.py) ---
  const tulip = (
    center: Vec3,
    axis: Vec3,
    s: number,
    dark: [number, number, number],
    light: [number, number, number],
  ) => {
    const basis = makeBasis(axis);
    const uSteps = 8;
    const vSteps = 6;
    for (let k = 0; k < 6; k++) {
      const inner = k % 2;
      for (let ui = 0; ui < uSteps; ui++) {
        const u = ui / (uSteps - 1);
        const r = s * (0.62 - 0.08 * inner) * Math.pow(Math.max(0, Math.sin(Math.PI * u * 0.78)), 0.7);
        const spread = 0.72 * Math.sin(Math.PI * u * 0.85 + 0.25);
        for (let vi = 0; vi < vSteps; vi++) {
          const v = -1 + (2 * vi) / (vSteps - 1);
          const a = (k * Math.PI) / 3 + v * spread;
          const h = s * (1.25 * u - 0.12 * v * v * u);
          const [wx, wy, wz] = applyBasis(r * Math.cos(a), h, r * Math.sin(a), basis, center);
          const tone = u - 0.25 * Math.abs(v) * (1 - u) + 0.12 * Math.pow(v, 8);
          pushPoint(wx, wy, wz, mixRgb(dark, light, tone));
        }
      }
    }
  };

  // --- Daisies (matching guldasta_e57657e8.py) ---
  const daisy = (center: Vec3, axis: Vec3, s: number) => {
    const basis = makeBasis(axis);
    const petals = 16;
    const uSteps = 5;
    const vSteps = 2;
    for (let k = 0; k < petals; k++) {
      const a = (k * 2 * Math.PI) / petals + (rng() - 0.5) * 0.1;
      const cosA = Math.cos(a);
      const sinA = Math.sin(a);
      for (let ui = 0; ui < uSteps; ui++) {
        const u = 0.14 + (0.86 * ui) / (uSteps - 1);
        const r = s * u;
        const wAmp = s * 0.13 * Math.sin(Math.PI * Math.pow(u, 0.8));
        for (let vi = 0; vi < vSteps; vi++) {
          const v = vi === 0 ? -0.65 : 0.65;
          const w = v * wAmp;
          const lx = r * cosA - w * sinA;
          const lz = r * sinA + w * cosA;
          const ly = s * (0.16 * Math.sin(Math.PI * u) + 0.03 * (k % 2)) + 0.02 * v * v;
          const [wx, wy, wz] = applyBasis(lx, ly, lz, basis, center);
          pushPoint(wx, wy, wz, mixRgb([214, 206, 190], [255, 253, 246], u * 1.4));
        }
      }
    }
    // Golden center dome
    for (let i = 0; i < 65; i++) {
      const q = rng();
      const a = rng() * Math.PI * 2;
      const r = s * 0.25 * Math.sqrt(q);
      const [wx, wy, wz] = applyBasis(
        r * Math.cos(a),
        s * 0.2 * (1 - q) + 0.02,
        r * Math.sin(a),
        basis,
        center,
      );
      pushPoint(wx, wy, wz, mixRgb([255, 205, 40], [205, 125, 10], q));
    }
  };

  // --- Leaves ---
  const leaf = (center: Vec3, axis: Vec3, s: number) => {
    const basis = makeBasis(axis);
    const uSteps = 7;
    const vSteps = 4;
    for (let ui = 0; ui < uSteps; ui++) {
      const u = ui / (uSteps - 1);
      const wMax = s * 0.2 * Math.sin(Math.PI * Math.pow(u, 0.7));
      for (let vi = 0; vi < vSteps; vi++) {
        const v = -1 + (2 * vi) / (vSteps - 1);
        const w = v * wMax;
        const [wx, wy, wz] = applyBasis(
          w,
          s * u,
          0.3 * s * u * u + 0.5 * Math.abs(w),
          basis,
          center,
        );
        const vein = Math.exp(-Math.pow(v / 0.16, 2));
        pushPoint(wx, wy, wz, mixRgb([28, 78, 48], [112, 160, 90], u * 0.6 + 0.5 * vein));
      }
    }
  };

  // --- Wrapping paper cone ---
  const paper = (
    r0: number,
    r1: number,
    y0: number,
    y1: number,
    col: [number, number, number],
    gap: number,
    uSteps: number,
    aSteps: number,
  ) => {
    for (let ui = 0; ui < uSteps; ui++) {
      const u = ui / (uSteps - 1);
      const u9 = Math.pow(u, 0.9);
      const u3 = u * u * u;
      const u5 = u3 * u * u;
      for (let ai = 0; ai < aSteps; ai++) {
        const a = (ai / aSteps) * Math.PI * 2;
        const pleat = Math.sin(a * 22);
        const r = r0 + (r1 - r0) * u9 + 0.035 * pleat * u;
        const front = Math.max(Math.sin(a), 0);
        const y = y0 + (y1 - y0) * u + u5 * (0.12 * Math.sin(a * 7)) - gap * front * u3;
        const mult = 0.72 + 0.16 * pleat + 0.2 * u;
        pushPoint(r * Math.cos(a), y, r * Math.sin(a), [
          col[0] * mult,
          col[1] * mult,
          col[2] * mult,
        ]);
      }
    }
  };

  // --- Lilac ribbon & bow ---
  const ribbon = () => {
    const col: [number, number, number] = [196, 166, 232];
    const tSteps = 56;
    for (let i = 0; i < tSteps; i++) {
      const t = (i / tSteps) * Math.PI * 2;
      for (const w of [-0.7, 0, 0.7]) {
        pushPoint(0.31 * Math.cos(t), -1.25 + 0.07 * w, 0.31 * Math.sin(t), col);
      }
      for (const s of [-1, 1]) {
        for (const w of [-0.6, 0.6]) {
          pushPoint(
            s * 0.42 * Math.sin(t / 2),
            -1.25 + 0.17 * Math.sin(t) + 0.07 * w * Math.sin(t / 2),
            0.36 + 0.06 * Math.sin(t / 2),
            col,
          );
        }
      }
    }
    for (const s of [-1, 1]) {
      for (let i = 0; i < 24; i++) {
        const q = i / 23;
        for (const w of [-0.6, 0, 0.6]) {
          pushPoint(s * (0.05 + 0.28 * q) + 0.06 * w, -1.3 - 0.6 * q, 0.37 + 0.1 * q, col);
        }
      }
    }
  };

  // Compose 46 flowers on golden-angle spiral dome
  const HUB: Vec3 = {x: 0, y: -0.35, z: 0};
  const N = 46;
  const palettes: Array<[[number, number, number], [number, number, number]]> = [
    [[150, 20, 55], [250, 90, 120]],
    [[225, 95, 40], [255, 200, 110]],
    [[140, 70, 170], [235, 180, 240]],
    [[215, 80, 130], [255, 215, 225]],
  ];

  for (let i = 0; i < N; i++) {
    const y = 1 - ((i + 0.5) / N) * 0.8;
    const a = i * 2.39996;
    const sinTheta = Math.sqrt(Math.max(0, 1 - y * y));
    const d: Vec3 = {x: sinTheta * Math.cos(a), y, z: sinTheta * Math.sin(a)};
    const pos: Vec3 = {
      x: HUB.x + d.x * 1.35,
      y: HUB.y + d.y * 1.3,
      z: HUB.z + d.z * 1.25,
    };

    if (i % 3 === 1) {
      daisy(pos, {x: d.x, y: d.y + 0.25, z: d.z + 0.25}, 0.3);
    } else {
      const [dark, light] = palettes[i % 4];
      tulip(
        {x: pos.x - d.x * 0.18, y: pos.y - d.y * 0.18, z: pos.z - d.z * 0.18},
        {x: d.x, y: d.y + 0.5, z: d.z},
        0.36,
        dark,
        light,
      );
    }

    leaf(
      {x: HUB.x + d.x * 0.55, y: HUB.y + d.y * 0.55, z: HUB.z + d.z * 0.55},
      {
        x: d.x + (rng() - 0.5) * 0.5,
        y: d.y + (rng() - 0.5) * 0.5,
        z: d.z + (rng() - 0.5) * 0.5,
      },
      0.85,
    );
  }

  paper(0.27, 1.45, -1.3, 0.25, [232, 205, 170], 0.6, 16, 68);
  paper(0.26, 1.25, -1.3, 0.35, [250, 240, 225], 0.7, 14, 62);
  paper(0.3, 0.5, -1.3, -2.15, [220, 192, 158], 0, 8, 42);
  ribbon();

  const count = px.length;
  const target = new Float32Array(count * 3);
  const start = new Float32Array(count * 3);
  const scatterDir = new Float32Array(count * 3);
  const delay = new Float32Array(count);
  const color = new Uint8Array(count * 3);
  const letterColor = new Uint8Array(count * 3);
  const letterTargetX = new Float32Array(count);
  const letterTargetY = new Float32Array(count);
  const sparkle = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const i3 = i * 3;
    const x = px[i];
    const y = py[i];
    const z = pz[i];

    target[i3] = x;
    target[i3 + 1] = y;
    target[i3 + 2] = z;

    // Swirl start position from lower-left sky like guldasta.py
    start[i3] = gaussian(rng) * 0.9 - 4.4;
    start[i3 + 1] = gaussian(rng) * 0.9 + 1.4;
    start[i3 + 2] = gaussian(rng) * 0.9;

    // Stagger bottom-to-top arrival
    const normY = Math.max(0, Math.min(1, (y + 2.2) / 4));
    delay[i] = normY * 0.42 + rng() * 0.16;

    // Explosive scatter vector radially outward from bouquet center
    const dist = Math.hypot(x, y + 0.35, z) || 0.5;
    const burstSpeed = 2.6 + rng() * 4.4;
    scatterDir[i3] = (x / dist) * burstSpeed + (rng() - 0.5) * 1.8;
    scatterDir[i3 + 1] = ((y + 0.35) / dist) * burstSpeed + (rng() - 0.5) * 1.8;
    scatterDir[i3 + 2] = (z / dist) * burstSpeed + (rng() - 0.5) * 2.2;

    color[i3] = cr[i];
    color[i3 + 1] = cg[i];
    color[i3 + 2] = cb[i];

    const envSample = sampleEnvelopePoint(rng);
    letterTargetX[i] = envSample.x;
    letterTargetY[i] = envSample.y;
    letterColor[i3] = clampByte(envSample.color[0]);
    letterColor[i3 + 1] = clampByte(envSample.color[1]);
    letterColor[i3 + 2] = clampByte(envSample.color[2]);

    sparkle[i] = 0.72 + rng() * 0.65;
  }

  return {
    count,
    target,
    start,
    scatterDir,
    delay,
    color,
    letterColor,
    letterTargetX,
    letterTargetY,
    sparkle,
  };
}

export function projectBouquetPoint(
  x: number,
  y: number,
  z: number,
  yaw: number,
  zoom: number,
  width: number,
  height: number,
): {sx: number; sy: number; rz: number} {
  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);
  const rx = x * cosY + z * sinY;
  const rz0 = -x * sinY + z * cosY;

  // Slight overhead tilt (matches guldasta.py)
  const ry = y * 0.97 - rz0 * 0.243;
  const rz = rz0 * 0.97 + y * 0.243;

  const baseScale = Math.min(width, height * 0.68);
  const focal = (1.68 * baseScale * zoom) / Math.max(1.2, 7 - rz);
  return {
    sx: width * 0.5 + rx * focal,
    sy: height * 0.44 - (ry + 0.08) * focal,
    rz,
  };
}
