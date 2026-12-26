import {useState} from 'react';
import {RotateCcw, Send, Sparkles} from 'lucide-react';
import {LETTER_PARAGRAPHS} from '../utils/cardLogic';

interface LetterViewProps {
  onCelebrate: () => void;
  onRefold: () => void;
}

const CREST_SRC = '/src/assets/images/letter_botanical_crest_1798186770523.jpg';
const STAMP_SRC = '/src/assets/images/postage_stamp_art_1798186769290.jpg';

export function LetterView({onCelebrate, onRefold}: LetterViewProps) {
  const [crestFailed, setCrestFailed] = useState(false);
  const [stampFailed, setStampFailed] = useState(false);

  return (
    <article
      aria-label="Birthday letter from Doniyor"
      className="animate-letter-emerge letter-paper stationery-shadow relative mx-auto w-full max-w-2xl overflow-hidden rounded-2xl border border-[#E5C1CE] px-7 py-10 sm:px-12 sm:py-14"
    >
      {/* Subtle decorative airmail top trim */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-1.5 opacity-80"
        style={{
          background:
            'repeating-linear-gradient(135deg, #D985A5 0px, #D985A5 14px, #FFF8FA 14px, #FFF8FA 22px, #C69C5D 22px, #C69C5D 36px, #FFF8FA 36px, #FFF8FA 44px)',
        }}
      />

      {/* Header row with quiet airmail metadata + vintage stamp */}
      <div className="flex items-start justify-between gap-6 border-b border-[#EDD3DC] pb-6">
        <div>
          <p className="font-mono text-xs tracking-[0.16em] text-[#7A4A5E] uppercase">
            Birthday Edition · Personal Note
          </p>
          <p className="mt-1.5 font-mono text-xs text-[#8A5A6D]">
            Sent with warmth · Across borders
          </p>
        </div>

        <div className="shrink-0 overflow-hidden border border-[#DEC294] bg-[#FFF8FA] p-1 shadow-xs">
          {!stampFailed ? (
            <img
              src={STAMP_SRC}
              alt="International airmail peony and paper airplane stamp"
              referrerPolicy="no-referrer"
              onError={() => setStampFailed(true)}
              className="h-14 w-14 object-cover"
            />
          ) : (
            <div className="flex h-14 w-14 items-center justify-center bg-[#FCECF1] text-[#B42357]">
              <Send className="h-5 w-5" />
            </div>
          )}
        </div>
      </div>

      {/* Watercolor botanical floral crest */}
      <div className="my-5 flex justify-center">
        {!crestFailed ? (
          <div className="h-32 w-80 overflow-hidden sm:h-36 sm:w-96">
            <img
              src={CREST_SRC}
              alt="Delicate blush rose and silk ribbon watercolor crest"
              referrerPolicy="no-referrer"
              onError={() => setCrestFailed(true)}
              className="h-full w-full scale-[1.2] object-cover brightness-[1.06] contrast-[1.04] mix-blend-multiply [mask-image:radial-gradient(ellipse_62%_58%_at_50%_50%,black_45%,transparent_98%)]"
            />
          </div>
        ) : (
          <div aria-hidden="true" className="h-px w-24 bg-[#DEC294]" />
        )}
      </div>

      {/* Letter title & salutation */}
      <header className="text-center">
        <h1 className="font-display text-[clamp(2rem,4vw,2.75rem)] leading-[1.15] font-medium tracking-[-0.02em] text-[#3B1D2A] [text-wrap:balance]">
          Happy <em className="font-normal text-[#B42357] italic">Birthday</em>
        </h1>
        <p className="mt-3 font-display text-lg text-[#7A4358] italic">
          Dear Friend,
        </p>
      </header>

      {/* Main message body */}
      <div className="mx-auto mt-8 max-w-[58ch] space-y-5 text-[16px] leading-[1.82] text-[#3B1D2A]">
        {LETTER_PARAGRAPHS.map((paragraph, index) => (
          <p
            key={index}
            className={
              index === 0
                ? 'first-letter:float-left first-letter:mr-2.5 first-letter:mt-1 first-letter:font-display first-letter:text-5xl first-letter:leading-[0.88] first-letter:font-medium first-letter:text-[#B42357]'
                : ''
            }
          >
            {paragraph}
          </p>
        ))}

        {/* Small Russian birthday wish nod */}
        <p className="pt-2 font-display text-lg font-medium text-[#B42357] italic">
          С Днём Рождения!{' '}
          <span className="ml-1 font-sans text-sm font-normal text-[#7A4A5E] not-italic">
            — Happy Birthday in your language
          </span>
        </p>
      </div>

      {/* Closing & signature */}
      <footer className="mt-10 flex flex-col gap-6 border-t border-[#EDD3DC] pt-7 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm text-[#704356]">With respect,</p>
          <p className="mt-1 text-sm text-[#704356]">Your friend,</p>
          <p className="font-display mt-1 text-3xl font-medium tracking-[-0.02em] text-[#3B1D2A] italic">
            Doniyor
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={onCelebrate}
            className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap shrink-0 rounded-full bg-[#B42357] px-5 py-2.5 text-sm font-medium text-[#FFF8FA] transition-colors duration-200 hover:bg-[#8E1A43] focus-visible:ring-2 focus-visible:ring-[#B42357] focus-visible:ring-offset-2 focus-visible:outline-none"
          >
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            Celebrate Again
          </button>
          <button
            type="button"
            onClick={onRefold}
            className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap shrink-0 rounded-full border border-[#DFB7C6] bg-[#FFF8FA] px-4 py-2.5 text-sm font-medium text-[#5A2D40] transition-colors duration-200 hover:border-[#B42357] hover:text-[#B42357] focus-visible:ring-2 focus-visible:ring-[#B42357] focus-visible:ring-offset-2 focus-visible:outline-none"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Fold Letter
          </button>
        </div>
      </footer>
    </article>
  );
}
