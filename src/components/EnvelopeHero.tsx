import {useState} from 'react';
import {Send} from 'lucide-react';

interface EnvelopeHeroProps {
  isOpening: boolean;
  onOpen: () => void;
}

const STAMP_SRC = '/src/assets/images/postage_stamp_art_1798186769290.jpg';

const AMBIENT_PETALS = [
  {left: '8%', delay: '0s', duration: '15s', drift: '40px', size: 12},
  {left: '21%', delay: '3.2s', duration: '18s', drift: '-32px', size: 10},
  {left: '37%', delay: '7.5s', duration: '17s', drift: '28px', size: 11},
  {left: '64%', delay: '1.8s', duration: '16s', drift: '-38px', size: 13},
  {left: '79%', delay: '5.6s', duration: '19s', drift: '36px', size: 10},
  {left: '91%', delay: '9.1s', duration: '16s', drift: '-42px', size: 12},
];

export function EnvelopeHero({isOpening, onOpen}: EnvelopeHeroProps) {
  const [stampFailed, setStampFailed] = useState(false);

  return (
    <section
      aria-label="Birthday envelope greeting"
      className="relative flex min-h-[calc(100vh-5rem)] w-full flex-col items-center justify-center px-6 py-10"
    >
      {/* Gentle drifting rose petals */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
        {AMBIENT_PETALS.map((petal, idx) => (
          <span
            key={idx}
            className="animate-petal absolute top-0 rounded-full bg-[#E898B6]/55"
            style={
              {
                left: petal.left,
                width: `${petal.size}px`,
                height: `${petal.size * 0.65}px`,
                '--delay': petal.delay,
                '--duration': petal.duration,
                '--drift-x': petal.drift,
              } as React.CSSProperties
            }
          />
        ))}
      </div>

      {/* Greeting Header */}
      <div className="relative z-10 mb-10 text-center md:mb-12">
        <p className="mb-3 font-mono text-xs tracking-[0.2em] text-[#7A4358] uppercase">
          Birthday Keepsake · Special Delivery
        </p>
        <h1 className="font-display text-[clamp(2.75rem,6vw,4.75rem)] leading-[1.06] font-medium tracking-[-0.02em] text-[#3B1D2A] [text-wrap:balance]">
          Happy <em className="font-normal text-[#B42357] italic">Birthday</em>
        </h1>
        <p className="mx-auto mt-4 max-w-md text-base leading-relaxed text-[#6E4054]">
          A pink birthday note traveled a long way to find you today. Tap the card below to break the seal.
        </p>
      </div>

      {/* Center Interactive Sealed Card / Envelope */}
      <div className="relative z-10 w-full max-w-[440px]">
        <button
          type="button"
          onClick={onOpen}
          disabled={isOpening}
          aria-label="Open A Card For You birthday letter"
          className="envelope-stage group relative block w-full cursor-pointer rounded-2xl text-left focus-visible:ring-2 focus-visible:ring-[#B42357] focus-visible:ring-offset-4 focus-visible:ring-offset-[#FCE8EE] focus-visible:outline-none disabled:cursor-default"
        >
          {/* Outer Envelope Body */}
          <div className="stationery-shadow relative aspect-[1.48/1] w-full overflow-hidden rounded-2xl border border-[#DFB7C6] bg-[#FFF8FA] transition-transform duration-200 ease-out group-hover:-translate-y-1">
            {/* Subtle peeking stationery slip when opening */}
            <div
              className={`envelope-slip absolute inset-x-5 top-5 bottom-4 flex flex-col items-center justify-center rounded-xl border border-[#EED2DC] bg-[#FFFFFF] px-6 text-center shadow-sm ${
                isOpening ? '-translate-y-24 opacity-100' : 'translate-y-0 opacity-95'
              }`}
            >
              <span className="font-display text-lg font-medium text-[#3B1D2A] italic">
                Made just for you
              </span>
            </div>

            {/* Inner envelope side diagonal shading */}
            <svg
              aria-hidden="true"
              viewBox="0 0 440 297"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 h-full w-full"
            >
              <polygon points="0,0 220,162 0,297" fill="#FBE8EF" />
              <polygon points="440,0 220,162 440,297" fill="#F9E1EA" />
              <polygon points="0,297 220,148 440,297" fill="#FFF2F6" />
              <line x1="0" y1="0" x2="220" y2="162" stroke="#E5C0CE" strokeWidth="1.2" />
              <line x1="440" y1="0" x2="220" y2="162" stroke="#E5C0CE" strokeWidth="1.2" />
              <line x1="0" y1="297" x2="220" y2="148" stroke="#E5C0CE" strokeWidth="1.2" />
              <line x1="440" y1="297" x2="220" y2="148" stroke="#E5C0CE" strokeWidth="1.2" />
            </svg>

            {/* Decorative airmail corner stripes (subtle pink/berry/gold) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-1.5 opacity-75"
              style={{
                background:
                  'repeating-linear-gradient(135deg, #D985A5 0px, #D985A5 12px, #FFF8FA 12px, #FFF8FA 20px, #C69C5D 20px, #C69C5D 32px, #FFF8FA 32px, #FFF8FA 40px)',
              }}
            />

            {/* Top Flap */}
            <div
              className={`envelope-flap pointer-events-none absolute inset-x-0 top-0 h-[58%] ${
                isOpening ? 'envelope-flap-open z-10' : 'z-20'
              }`}
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 440 172"
                preserveAspectRatio="none"
                className="h-full w-full drop-shadow-[0_6px_12px_rgba(125,20,58,0.12)]"
              >
                <polygon
                  points="0,0 440,0 220,168"
                  fill="#FDF0F5"
                  stroke="#E0B6C6"
                  strokeWidth="1.2"
                />
              </svg>
            </div>

            {/* Vintage Postage Stamp in upper right */}
            <div className="pointer-events-none absolute top-5 right-5 z-30 h-16 w-14 overflow-hidden border border-[#DEC294] bg-[#FFF8FA] p-1 shadow-sm transition-transform duration-200 group-hover:rotate-1">
              {!stampFailed ? (
                <img
                  src={STAMP_SRC}
                  alt="Vintage airmail postage stamp"
                  referrerPolicy="no-referrer"
                  onError={() => setStampFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-[#FCECF1] text-[#B42357]">
                  <Send className="h-5 w-5" />
                </div>
              )}
            </div>

            {/* Subtle postmark text bottom left */}
            <div className="pointer-events-none absolute bottom-5 left-6 z-30">
              <p className="font-mono text-[11px] tracking-[0.14em] text-[#7A4A5E] uppercase">
                From · Doniyor
              </p>
              <p className="mt-0.5 font-mono text-[11px] tracking-[0.08em] text-[#8A5A6D]">
                Special Delivery
              </p>
            </div>

            {/* Center Label Paper Strip & Wax Seal */}
            <div
              className={`pointer-events-none absolute inset-0 z-30 flex flex-col items-center justify-center transition-all duration-300 ${
                isOpening ? 'scale-95 opacity-0' : 'opacity-100'
              }`}
            >
              {/* Crisp raised wax seal at the flap tip */}
              <div className="wax-seal-btn mb-3 flex h-14 w-14 items-center justify-center rounded-full border border-[#F2A9C3]/60 text-[#FFF8FA] transition-transform duration-200 group-hover:scale-105">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  className="h-6 w-6 fill-current"
                >
                  <path d="M12 20.4c-.3 0-.6-.1-.8-.3l-1.1-1C5.4 14.9 2.5 12.2 2.5 8.8 2.5 6.2 4.6 4.2 7.2 4.2c1.5 0 2.9.7 3.8 1.8.9-1.1 2.3-1.8 3.8-1.8 2.6 0 4.7 2 4.7 4.6 0 3.4-2.9 6.1-7.6 10.3l-1.1 1c-.2.2-.5.3-.8.3z" />
                </svg>
              </div>

              {/* "A Card For You" label right on the front paper */}
              <div className="rounded-lg border border-[#E7C2CF] bg-[#FFF8FA]/95 px-5 py-2 text-center shadow-sm backdrop-blur-xs">
                <span className="font-display text-lg font-medium tracking-[-0.01em] text-[#3B1D2A]">
                  A Card For You
                </span>
              </div>
            </div>
          </div>
        </button>

        {/* Quiet clear action hint below the envelope */}
        <div className="mt-7 flex items-center justify-center gap-2 text-sm text-[#704356]">
          <button
            type="button"
            onClick={onOpen}
            disabled={isOpening}
            className="cursor-pointer whitespace-nowrap shrink-0 rounded-full bg-[#B42357] px-6 py-2.5 text-sm font-medium text-[#FFF8FA] shadow-[0_8px_20px_-8px_rgba(180,35,87,0.55)] transition-all duration-200 hover:bg-[#8E1A43] focus-visible:ring-2 focus-visible:ring-[#B42357] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FCE8EE] focus-visible:outline-none disabled:opacity-60"
          >
            {isOpening ? 'Opening Letter…' : 'Open Letter'}
          </button>
        </div>
      </div>
    </section>
  );
}
