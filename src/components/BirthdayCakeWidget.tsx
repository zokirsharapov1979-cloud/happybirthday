import {useState} from 'react';
import {Flame, RotateCcw, Sparkles} from 'lucide-react';
import {
  areAllCandlesOut,
  CANDLE_WISHES,
  countLitCandles,
  getCandleWish,
} from '../utils/cardLogic';
import {triggerHapticFeedback} from '../utils/haptics';

interface BirthdayCakeWidgetProps {
  candles: boolean[];
  activeWishIndex: number | null;
  onTapCandle: (index: number) => void;
  onRelight: () => void;
}

const CANDLE_POSITIONS = [
  {left: '26%', height: 42, stripe: '#E489AB'},
  {left: '38%', height: 50, stripe: '#C9984D'},
  {left: '50%', height: 56, stripe: '#B42357'},
  {left: '62%', height: 50, stripe: '#C9984D'},
  {left: '74%', height: 42, stripe: '#E489AB'},
];

export function BirthdayCakeWidget({
  candles,
  activeWishIndex,
  onTapCandle,
  onRelight,
}: BirthdayCakeWidgetProps) {
  const [pulseCount, setPulseCount] = useState(0);
  const litCount = countLitCandles(candles);
  const allOut = areAllCandlesOut(candles);
  const activeWish = getCandleWish(activeWishIndex);

  const handleCandleClick = (index: number) => {
    triggerHapticFeedback();
    setPulseCount((c) => c + 1);
    onTapCandle(index);
  };

  return (
    <section
      aria-label="Tap the candles to reveal birthday wishes"
      className="stationery-shadow mx-auto flex h-full w-full flex-col justify-between rounded-2xl border border-[#E5C1CE] bg-[#FFF8FA] p-7 sm:p-9"
    >
      <div>
        <p className="font-mono text-xs tracking-[0.16em] text-[#7A4A5E] uppercase">
          Make a Wish
        </p>
        <h2 className="font-display mt-2 text-2xl font-medium tracking-[-0.015em] text-[#3B1D2A] sm:text-3xl">
          Tap the candles
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[#704356]">
          Each flame holds a special wish for you. Tap one candle at a time to read it.
        </p>
      </div>

      {/* Dedicated Wish Display Stage directly above the cake */}
      <div
        aria-live="polite"
        className="relative mt-6 flex min-h-[108px] items-center justify-center rounded-xl border border-[#EED2DC] bg-gradient-to-b from-[#FFF3F7] to-[#FFFFFF] px-5 py-4 text-center"
      >
        {activeWish ? (
          <div
            key={`${activeWish.id}-${pulseCount}`}
            className="animate-wish-reveal relative z-10 w-full"
          >
            <div className="mb-1.5 inline-flex items-center gap-1.5 font-mono text-[11px] tracking-[0.16em] text-[#B42357] uppercase">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {activeWish.label} / {String(CANDLE_WISHES.length).padStart(2, '0')}
              </span>
            </div>
            <p className="font-display text-lg leading-snug font-medium text-[#3B1D2A] sm:text-[1.2rem]">
              {activeWish.text}
            </p>
          </div>
        ) : (
          <p className="text-sm text-[#8A5A6D] italic">
            Tap any lit candle below to unlock its wish…
          </p>
        )}

        {activeWish && (
          <span
            key={`glow-${pulseCount}`}
            aria-hidden="true"
            className="animate-wish-glow pointer-events-none absolute inset-0 rounded-xl border border-[#DF82A6]/70"
          />
        )}
      </div>

      {/* Interactive SVG Cake + Accessible Candle Buttons */}
      <div className="relative mx-auto mt-4 flex w-full max-w-[300px] flex-col items-center">
        {/* Candle row */}
        <div className="relative z-10 -mb-7 h-28 w-full">
          {candles.map((isLit, index) => {
            const spec = CANDLE_POSITIONS[index] ?? CANDLE_POSITIONS[0];
            const isActive = activeWishIndex === index;
            return (
              <button
                key={index}
                type="button"
                onClick={() => handleCandleClick(index)}
                aria-label={
                  isLit
                    ? `Tap candle ${index + 1} to reveal wish ${index + 1}`
                    : `Show wish ${index + 1} again`
                }
                aria-pressed={!isLit}
                style={{left: spec.left}}
                className="group absolute bottom-0 flex -translate-x-1/2 cursor-pointer flex-col items-center rounded-md px-1.5 pt-8 pb-0 focus-visible:ring-2 focus-visible:ring-[#B42357] focus-visible:outline-none"
              >
                {/* Flame or smoke wisp */}
                <span className="relative mb-0.5 flex h-7 w-5 items-end justify-center">
                  {isLit ? (
                    <span className="animate-flame absolute bottom-0 left-1/2 h-6 w-3.5 rounded-full bg-gradient-to-t from-[#F59E0B] via-[#FDE047] to-[#FFFBEB] shadow-[0_0_16px_rgba(245,158,11,0.65)] transition-transform group-hover:scale-110" />
                  ) : (
                    <span
                      key={isActive ? `smoke-${pulseCount}` : `smoke-${index}`}
                      aria-hidden="true"
                      className="animate-smoke h-3 w-3 rounded-full bg-[#B99AA7]/60 blur-[1.5px]"
                    />
                  )}
                </span>

                {/* Wick */}
                <span aria-hidden="true" className="h-2 w-[2px] bg-[#4A2A37]" />

                {/* Wax cylinder */}
                <span
                  aria-hidden="true"
                  style={{
                    height: `${spec.height}px`,
                    backgroundImage: `repeating-linear-gradient(135deg, #FFFFFF 0px, #FFFFFF 6px, ${spec.stripe} 6px, ${spec.stripe} 10px)`,
                  }}
                  className={`w-3.5 rounded-t-sm border transition-transform duration-200 group-hover:-translate-y-0.5 ${
                    isActive
                      ? 'border-[#B42357] shadow-[0_0_0_2px_rgba(180,35,87,0.2)]'
                      : 'border-[#E5C6D2] shadow-xs'
                  }`}
                />
              </button>
            );
          })}
        </div>

        {/* Layered Cake Illustration */}
        <svg
          aria-hidden="true"
          viewBox="0 0 300 128"
          className="-mt-1 w-full overflow-visible"
        >
          {/* Soft pedestal shadow */}
          <ellipse cx="150" cy="116" rx="126" ry="9" fill="rgba(120, 42, 74, 0.12)" />
          {/* Ceramic cake plate */}
          <ellipse cx="150" cy="108" rx="132" ry="12" fill="#FFFFFF" stroke="#E5C8D3" strokeWidth="1.5" />
          <ellipse cx="150" cy="105" rx="112" ry="8" fill="#FCECF1" />

          {/* Bottom sponge layer */}
          <path
            d="M44 58 L256 58 L256 96 C256 104 44 104 44 96 Z"
            fill="#F4BDD1"
            stroke="#DC98B2"
            strokeWidth="1.2"
          />
          {/* Middle cream ribbon */}
          <path d="M44 74 Q150 84 256 74" fill="none" stroke="#FFF8FA" strokeWidth="6" />

          {/* Top frosting layer */}
          <path
            d="M48 34 L252 34 L252 60 C236 69 224 55 210 62 C194 70 182 54 166 64 C150 72 134 55 118 63 C102 70 90 54 74 62 C62 68 54 62 48 60 Z"
            fill="#FFF8FA"
            stroke="#E7C2CF"
            strokeWidth="1.2"
          />
          {/* Cake top surface */}
          <ellipse cx="150" cy="34" rx="102" ry="14" fill="#FFFDFE" stroke="#E7C2CF" strokeWidth="1.2" />
          {/* Decorative berry pearls neatly along the frosting edge (clear of candle bases) */}
          <circle cx="62" cy="51" r="3.6" fill="#C63869" />
          <circle cx="96" cy="57" r="3.2" fill="#DFA75A" />
          <circle cx="150" cy="59" r="3.6" fill="#C63869" />
          <circle cx="204" cy="57" r="3.2" fill="#DFA75A" />
          <circle cx="238" cy="51" r="3.6" fill="#C63869" />
        </svg>
      </div>

      {/* Action Footer */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#EDD3DC] pt-5">
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#7A4A5E]">
          <Flame
            className={`h-4 w-4 ${allOut ? 'text-[#B99AA7]' : 'text-[#D97706]'}`}
            aria-hidden="true"
          />
          {allOut ? 'All 5 wishes unlocked' : `${litCount} lit · tap to reveal`}
        </span>

        {litCount < candles.length && (
          <button
            type="button"
            onClick={onRelight}
            className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap shrink-0 rounded-full border border-[#DFB7C6] bg-[#FFF8FA] px-4 py-2 text-xs font-medium text-[#5A2D40] transition-colors hover:border-[#B42357] hover:text-[#B42357] focus-visible:ring-2 focus-visible:ring-[#B42357] focus-visible:outline-none"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Relight Candles
          </button>
        )}
      </div>
    </section>
  );
}
