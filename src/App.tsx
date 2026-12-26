import {useEffect, useRef, useState} from 'react';
import {Flower2, Volume2, VolumeX} from 'lucide-react';
import {BirthdayCakeWidget} from './components/BirthdayCakeWidget';
import {BouquetIntro} from './components/BouquetIntro';
import {ConfettiCanvas} from './components/ConfettiCanvas';
import {EnvelopeHero} from './components/EnvelopeHero';
import {FriendshipExtras} from './components/FriendshipExtras';
import {LetterView} from './components/LetterView';
import {
  areAllCandlesOut,
  type CardView,
  createInitialCandles,
  extinguishCandleAt,
  shouldAutostartOpened,
} from './utils/cardLogic';
import {melodyPlayer} from './utils/melodyPlayer';

const BACKDROP_SRC = '/src/assets/images/blush_paper_backdrop_1798186770362.jpg';

export default function App() {
  const [showIntro, setShowIntro] = useState<boolean>(() => {
    if (typeof window === 'undefined') {
      return false;
    }
    if (shouldAutostartOpened(window.location.search)) {
      return false;
    }
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      return false;
    }
    return true;
  });
  const [introKey, setIntroKey] = useState(0);
  const [revealUnderlay, setRevealUnderlay] = useState<boolean>(() => !showIntro);

  const [view, setView] = useState<CardView>(() =>
    typeof window !== 'undefined' && shouldAutostartOpened(window.location.search)
      ? 'opened'
      : 'sealed',
  );
  const [candles, setCandles] = useState<boolean[]>(() => createInitialCandles());
  const [activeWishIndex, setActiveWishIndex] = useState<number | null>(null);
  const [burstKey, setBurstKey] = useState(0);
  const [burstOrigin, setBurstOrigin] = useState({xRatio: 0.5, yRatio: 0.48});
  const [isPlayingMusic, setIsPlayingMusic] = useState(false);
  const [backdropFailed, setBackdropFailed] = useState(false);
  const openTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (openTimerRef.current !== null) {
        window.clearTimeout(openTimerRef.current);
      }
      melodyPlayer.stop();
    };
  }, []);

  const triggerBurst = (xRatio = 0.5, yRatio = 0.45) => {
    setBurstOrigin({xRatio, yRatio});
    setBurstKey((prev) => prev + 1);
  };

  const handleOpenCard = () => {
    if (view !== 'sealed') {
      return;
    }
    setView('opening');
    triggerBurst(0.5, 0.5);

    openTimerRef.current = window.setTimeout(() => {
      setView('opened');
      window.scrollTo({top: 0, behavior: 'smooth'});
    }, 680);
  };

  const handleRefold = () => {
    if (openTimerRef.current !== null) {
      window.clearTimeout(openTimerRef.current);
      openTimerRef.current = null;
    }
    setView('sealed');
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const handleReplayIntro = () => {
    if (openTimerRef.current !== null) {
      window.clearTimeout(openTimerRef.current);
      openTimerRef.current = null;
    }
    setView('sealed');
    setRevealUnderlay(false);
    setIntroKey((k) => k + 1);
    setShowIntro(true);
    window.scrollTo({top: 0});
  };

  const handleTapCandle = (index: number) => {
    setActiveWishIndex(index);
    setCandles((current) => {
      const next = extinguishCandleAt(current, index);
      if (next !== current && areAllCandlesOut(next)) {
        triggerBurst(0.32, 0.56);
      }
      return next;
    });
  };

  const handleRelight = () => {
    setCandles(createInitialCandles());
    setActiveWishIndex(null);
  };

  const handleToggleMusic = () => {
    if (isPlayingMusic) {
      melodyPlayer.stop();
      setIsPlayingMusic(false);
    } else {
      setIsPlayingMusic(true);
      melodyPlayer.start(() => {
        setIsPlayingMusic(false);
      });
    }
  };

  return (
    <div
      data-view={showIntro ? 'intro' : view}
      className="relative min-h-screen w-full overflow-x-hidden bg-gradient-to-b from-[#FCEBF0] via-[#F9DAE5] to-[#F6CFDE] text-[#3B1D2A]"
    >
      {/* Handmade blush pink cotton paper backdrop */}
      {!backdropFailed && (
        <img
          src={BACKDROP_SRC}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          onError={() => setBackdropFailed(true)}
          className="pointer-events-none fixed inset-0 h-full w-full scale-110 object-cover opacity-80"
        />
      )}

      {/* Soft rose luminous tint so contrast stays crisp everywhere */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_50%_38%,rgba(255,244,248,0.45)_0%,rgba(247,204,221,0.38)_100%)]"
      />

      {/* Confetti / rose petals layer */}
      <ConfettiCanvas burstKey={burstKey} origin={burstOrigin} />

      {/* Opening 3D Flower Bouquet -> Scatter -> Morph into Letter Intro */}
      {showIntro && (
        <BouquetIntro
          key={introKey}
          onStartReveal={() => setRevealUnderlay(true)}
          onComplete={() => {
            setRevealUnderlay(true);
            setShowIntro(false);
          }}
        />
      )}

      {/* App Shell (fades smoothly underneath as the bouquet particles form our envelope) */}
      <div
        className={`relative z-10 transition-opacity duration-500 ${
          showIntro && !revealUnderlay ? 'pointer-events-none opacity-0' : 'opacity-100'
        }`}
      >
        {/* Minimal unobtrusive top bar */}
        <header className="relative z-20 mx-auto flex max-w-5xl items-center justify-between gap-4 px-6 py-5">
          <span className="font-display whitespace-nowrap shrink-0 text-lg font-medium tracking-[-0.01em] text-[#3B1D2A]">
            For You
          </span>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleReplayIntro}
              aria-label="Replay flower bouquet intro"
              className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap shrink-0 rounded-full border border-[#DFB7C6] bg-[#FFF8FA]/85 px-3.5 py-2 text-xs font-medium text-[#5A2D40] backdrop-blur-xs transition-colors hover:border-[#B42357] hover:text-[#B42357] focus-visible:ring-2 focus-visible:ring-[#B42357] focus-visible:outline-none"
            >
              <Flower2 className="h-4 w-4 text-[#B42357]" aria-hidden="true" />
              <span className="hidden sm:inline">Replay Flowers</span>
            </button>

            <button
              type="button"
              onClick={handleToggleMusic}
              aria-label={isPlayingMusic ? 'Stop birthday melody' : 'Play birthday melody'}
              aria-pressed={isPlayingMusic}
              className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap shrink-0 rounded-full border border-[#DFB7C6] bg-[#FFF8FA]/85 px-3.5 py-2 text-xs font-medium text-[#5A2D40] backdrop-blur-xs transition-colors hover:border-[#B42357] hover:text-[#B42357] focus-visible:ring-2 focus-visible:ring-[#B42357] focus-visible:outline-none"
            >
              {isPlayingMusic ? (
                <Volume2 className="h-4 w-4 text-[#B42357]" aria-hidden="true" />
              ) : (
                <VolumeX className="h-4 w-4" aria-hidden="true" />
              )}
              <span>{isPlayingMusic ? 'Stop Melody' : 'Play Melody'}</span>
            </button>
          </div>
        </header>

        {/* Main Content */}
        <main className="relative z-10 w-full">
          {view !== 'opened' ? (
            <EnvelopeHero isOpening={view === 'opening'} onOpen={handleOpenCard} />
          ) : (
            <div className="mx-auto max-w-5xl space-y-10 px-6 pt-4 pb-16 sm:space-y-12 sm:pt-6">
              <LetterView
                onCelebrate={() => triggerBurst(0.5, 0.35)}
                onRefold={handleRefold}
              />

              <div className="mx-auto grid max-w-4xl grid-cols-1 items-stretch gap-6 lg:grid-cols-2">
                <BirthdayCakeWidget
                  candles={candles}
                  activeWishIndex={activeWishIndex}
                  onTapCandle={handleTapCandle}
                  onRelight={handleRelight}
                />
                <FriendshipExtras />
              </div>

              <footer className="pt-2 text-center text-xs text-[#704356]">
                Happy Birthday · From Doniyor
              </footer>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
