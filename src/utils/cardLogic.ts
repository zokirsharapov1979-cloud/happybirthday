export type CardView = 'sealed' | 'opening' | 'opened';

export interface KeepsakePhrase {
  id: string;
  russian: string;
  pronunciation: string;
  english: string;
  note: string;
}

export interface WishReaction {
  id: string;
  label: string;
  message: string;
}

export interface CandleWish {
  id: number;
  label: string;
  text: string;
}

export const TOTAL_CANDLES = 5;

export const CANDLE_WISHES: CandleWish[] = [
  {
    id: 1,
    label: 'Wish 01',
    text: 'May you meet the exact man you’ve always dreamed of.',
  },
  {
    id: 2,
    label: 'Wish 02',
    text: 'May you become truly wealthy and live in abundance.',
  },
  {
    id: 3,
    label: 'Wish 03',
    text: 'May you graduate from university with a 5.0 GPA.',
  },
  {
    id: 4,
    label: 'Wish 04',
    text: 'May you always have more than enough money.',
  },
  {
    id: 5,
    label: 'Wish 05',
    text: 'One day, we will meet in person.',
  },
];

export function getCandleWish(index: number | null): CandleWish | null {
  if (index === null || index < 0 || index >= CANDLE_WISHES.length) {
    return null;
  }
  return CANDLE_WISHES[index];
}

export const KEEPSAKE_PHRASES: KeepsakePhrase[] = [
  {
    id: 'bday',
    russian: 'С Днём Рождения!',
    pronunciation: 'S Dnyom Rozh-de-ni-ya',
    english: 'Happy Birthday!',
    note: 'The first Russian phrase I wanted to wish you properly today.',
  },
  {
    id: 'thanks',
    russian: 'Спасибо за терпение!',
    pronunciation: 'Spa-si-ba za ter-pe-ni-ye',
    english: 'Thank you for your patience!',
    note: 'For helping me learn new words without ever making it feel difficult.',
  },
  {
    id: 'dreams',
    russian: 'Пусть сбудутся все мечты!',
    pronunciation: 'Pust zbu-dut-sya vse mech-ty',
    english: 'May all your dreams come true!',
    note: 'Wishing you bold adventures and bright mornings ahead.',
  },
  {
    id: 'someday',
    russian: 'Может быть, однажды!',
    pronunciation: 'Mo-zhet byt, od-nazh-dy',
    english: 'Maybe one day!',
    note: 'Whether we meet across a coffee table or just stay friends online — thank you.',
  },
];

export const LETTER_PARAGRAPHS: string[] = [
  'You are my very first international friend, and that means more to me than you might realize. Maybe one day our paths will cross and we will meet in person — or maybe we won’t. Either way, I am genuinely grateful that our worlds crossed at all.',
  'Thank you so much for teaching me Russian and for sharing your time with me. Every new word I learn reminds me that friendship has no borders.',
  'Happy Birthday! I wish you good health, quiet joy, and the courage to achieve every single one of your dreams.',
];

export function createInitialCandles(count: number = TOTAL_CANDLES): boolean[] {
  return Array.from({length: Math.max(0, count)}, () => true);
}

export function toggleCandleAt(candles: boolean[], index: number): boolean[] {
  if (index < 0 || index >= candles.length) {
    return candles;
  }
  return candles.map((lit, i) => (i === index ? !lit : lit));
}

export function extinguishCandleAt(candles: boolean[], index: number): boolean[] {
  if (index < 0 || index >= candles.length || !candles[index]) {
    return candles;
  }
  return candles.map((lit, i) => (i === index ? false : lit));
}

export function blowOutAllCandles(candles: boolean[]): boolean[] {
  return candles.map(() => false);
}

export function countLitCandles(candles: boolean[]): number {
  return candles.reduce((sum, lit) => sum + (lit ? 1 : 0), 0);
}

export function areAllCandlesOut(candles: boolean[]): boolean {
  return candles.length > 0 && countLitCandles(candles) === 0;
}

export function cycleIndex(current: number, length: number, delta: number): number {
  if (length <= 0) {
    return 0;
  }
  return ((current + delta) % length + length) % length;
}

export function shouldAutostartOpened(search: string): boolean {
  if (!search) {
    return false;
  }
  const params = new URLSearchParams(search.startsWith('?') ? search.slice(1) : search);
  return params.get('autostart') === '1';
}

export interface ConfettiPieceSpec {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rotation: number;
  vr: number;
  color: string;
  shape: 'petal' | 'ribbon' | 'circle';
  opacity: number;
}

export const CELEBRATION_COLORS = [
  '#E05689',
  '#F5A9C4',
  '#B42357',
  '#D9A75A',
  '#FBE0E9',
  '#C97A9A',
];

export function createBurstPieces(
  originX: number,
  originY: number,
  count: number,
  rng: () => number = Math.random,
): ConfettiPieceSpec[] {
  const shapes: ConfettiPieceSpec['shape'][] = ['petal', 'ribbon', 'circle'];
  return Array.from({length: Math.max(0, count)}, () => {
    const angle = -Math.PI * 0.88 + rng() * Math.PI * 0.76;
    const speed = 3.2 + rng() * 6.8;
    return {
      x: originX + (rng() - 0.5) * 28,
      y: originY + (rng() - 0.5) * 16,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - rng() * 2.2,
      size: 6 + rng() * 7,
      rotation: rng() * Math.PI * 2,
      vr: (rng() - 0.5) * 0.16,
      color: CELEBRATION_COLORS[Math.floor(rng() * CELEBRATION_COLORS.length)],
      shape: shapes[Math.floor(rng() * shapes.length)],
      opacity: 0.92,
    };
  });
}
