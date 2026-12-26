import {useState} from 'react';
import {ChevronLeft, ChevronRight, Globe2, Send} from 'lucide-react';
import {cycleIndex, KEEPSAKE_PHRASES} from '../utils/cardLogic';

const STAMP_SRC = '/src/assets/images/postage_stamp_art_1798186769290.jpg';

export function FriendshipExtras() {
  const [phraseIdx, setPhraseIdx] = useState(0);
  const [stampFailed, setStampFailed] = useState(false);

  const phrase = KEEPSAKE_PHRASES[phraseIdx];

  const handlePrev = () => {
    setPhraseIdx((cur) => cycleIndex(cur, KEEPSAKE_PHRASES.length, -1));
  };

  const handleNext = () => {
    setPhraseIdx((cur) => cycleIndex(cur, KEEPSAKE_PHRASES.length, 1));
  };

  return (
    <div className="flex h-full flex-col gap-6">
      {/* Russian Lesson Thank-You Keepsake Deck */}
      <section
        aria-label="Russian thank-you phrases"
        className="stationery-shadow flex flex-1 flex-col justify-between rounded-2xl border border-[#E5C1CE] bg-[#FFF8FA] p-7 sm:p-9"
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="font-mono text-xs tracking-[0.16em] text-[#7A4A5E] uppercase">
              A Note From Your Student
            </p>
            <h2 className="font-display mt-2 text-2xl font-medium tracking-[-0.015em] text-[#3B1D2A]">
              Words you inspired
            </h2>
          </div>
          <span className="font-mono text-xs text-[#8A5A6D]">
            {String(phraseIdx + 1).padStart(2, '0')} / {String(KEEPSAKE_PHRASES.length).padStart(2, '0')}
          </span>
        </div>

        <div className="my-7 border-y border-[#EDD3DC] py-6">
          <p className="font-display text-[clamp(1.6rem,3vw,2rem)] leading-snug font-medium text-[#B42357]">
            {phrase.russian}
          </p>
          <p className="mt-1.5 font-mono text-xs text-[#8A5A6D]">
            {phrase.pronunciation}
          </p>
          <p className="mt-4 text-base font-semibold text-[#3B1D2A]">
            {phrase.english}
          </p>
          <p className="mt-1.5 text-sm leading-relaxed text-[#704356]">
            {phrase.note}
          </p>
        </div>

        <div className="flex items-center justify-between gap-3">
          <span className="text-xs text-[#8A5A6D]">
            Thank you for teaching me Russian
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous phrase"
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#DFB7C6] bg-[#FFF8FA] text-[#5A2D40] transition-colors hover:border-[#B42357] hover:text-[#B42357] focus-visible:ring-2 focus-visible:ring-[#B42357] focus-visible:outline-none"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next phrase"
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#DFB7C6] bg-[#FFF8FA] text-[#5A2D40] transition-colors hover:border-[#B42357] hover:text-[#B42357] focus-visible:ring-2 focus-visible:ring-[#B42357] focus-visible:outline-none"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      {/* Across the Miles Friendship Postcard */}
      <section
        aria-label="International friendship flight path"
        className="stationery-shadow flex items-center gap-5 rounded-2xl border border-[#E5C1CE] bg-[#FFF8FA] p-6"
      >
        <div className="h-20 w-20 shrink-0 overflow-hidden rounded-lg border border-[#DEC294] bg-[#FCECF1] p-1">
          {!stampFailed ? (
            <img
              src={STAMP_SRC}
              alt="Paper airplane above meridian globe with blush peonies"
              referrerPolicy="no-referrer"
              onError={() => setStampFailed(true)}
              className="h-full w-full rounded object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-[#B42357]">
              <Globe2 className="h-7 w-7" />
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2 text-xs font-mono text-[#7A4A5E] uppercase">
            <span>From Afar</span>
            <span>Irkutsk</span>
          </div>

          <div className="relative my-2 flex h-7 items-center">
            <svg
              aria-hidden="true"
              viewBox="0 0 220 28"
              className="h-full w-full overflow-visible"
              preserveAspectRatio="none"
            >
              <path
                d="M4 22 Q110 -6 216 18"
                fill="none"
                stroke="#D998B0"
                strokeWidth="1.5"
                strokeDasharray="4 5"
              />
              <circle cx="4" cy="22" r="3.5" fill="#B42357" />
              <circle cx="216" cy="18" r="3.5" fill="#B88A44" />
            </svg>
            <Send
              aria-hidden="true"
              className="animate-plane-glide absolute left-1/2 h-4 w-4 -translate-x-1/2 -translate-y-2 text-[#B42357]"
            />
          </div>

          <p className="text-sm text-[#704356]">
            Same sky, different time zones
          </p>
        </div>
      </section>
    </div>
  );
}
