"use client";

import { useEffect, useState } from "react";

export function MagicalSkyAmbient() {
  // Theme state: "day" | "moon"
  const [isNight, setIsNight] = useState(false);

  // Automatically cycle between Daylight and Moon/Santa Claus theme every 30 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setIsNight((prev) => !prev);
    }, 30000);
    return () => clearInterval(timer);
  }, []);

  return (
    <>
      <style jsx global>{`
        /* Smooth day / night sky crossfade */
        .ambient-sky-day {
          transition: opacity 3s ease-in-out;
        }

        .ambient-sky-night {
          transition: opacity 3s ease-in-out;
        }

        /* Bird flight across the sky */
        @keyframes birdFlyAcross1 {
          0% {
            transform: translateX(-80px) translateY(0px) scale(0.9);
          }
          50% {
            transform: translateX(50vw) translateY(-25px) scale(1.05);
          }
          100% {
            transform: translateX(calc(100vw + 100px)) translateY(10px) scale(0.9);
          }
        }

        @keyframes birdFlyAcross2 {
          0% {
            transform: translateX(-120px) translateY(20px) scale(0.75);
          }
          50% {
            transform: translateX(45vw) translateY(-35px) scale(0.85);
          }
          100% {
            transform: translateX(calc(100vw + 120px)) translateY(-10px) scale(0.75);
          }
        }

        @keyframes birdWingFlap {
          0%, 100% {
            transform: scaleY(1);
          }
          50% {
            transform: scaleY(0.4);
          }
        }

        /* Santa Claus sleigh flight with reindeers */
        @keyframes santaFlightAcross {
          0% {
            transform: translateX(-260px) translateY(0px) rotate(-3deg);
          }
          40% {
            transform: translateX(40vw) translateY(-20px) rotate(2deg);
          }
          70% {
            transform: translateX(70vw) translateY(10px) rotate(-1deg);
          }
          100% {
            transform: translateX(calc(100vw + 260px)) translateY(-25px) rotate(3deg);
          }
        }

        /* Santa gift drop parachute */
        @keyframes giftFloatDown {
          0% {
            opacity: 0;
            transform: translateY(0px) scale(0.6);
          }
          20% {
            opacity: 0.9;
          }
          85% {
            opacity: 0.8;
          }
          100% {
            opacity: 0;
            transform: translateY(180px) scale(1);
          }
        }

        /* Mighty Raju flying across in the background */
        @keyframes mightyRajuZoom {
          0% {
            transform: translateX(-150px) translateY(60px) rotate(12deg) scale(0.85);
          }
          50% {
            transform: translateX(50vw) translateY(20px) rotate(5deg) scale(0.95);
          }
          100% {
            transform: translateX(calc(100vw + 150px)) translateY(-10px) rotate(8deg) scale(0.85);
          }
        }

        /* Chhota Bheem playful jump in the distant background */
        @keyframes bheemJoyJump {
          0%, 100% {
            transform: translateY(0px) scale(1, 1);
          }
          30% {
            transform: translateY(-24px) scale(0.9, 1.15) rotate(4deg);
          }
          60% {
            transform: translateY(2px) scale(1.1, 0.9) rotate(-3deg);
          }
        }

        /* Background tree breathing motion */
        @keyframes bgTreeBreathe {
          0%, 100% {
            transform: scale(1, 1) translateY(0px);
          }
          50% {
            transform: scale(1.04, 1.06) translateY(-4px);
          }
        }

        /* Star twinkle */
        @keyframes starTwinkle {
          0%, 100% {
            opacity: 0.25;
            transform: scale(0.8);
          }
          50% {
            opacity: 0.9;
            transform: scale(1.2);
          }
        }

        /* Drifting clouds */
        @keyframes cloudDriftSlow {
          0% {
            transform: translateX(-150px);
          }
          100% {
            transform: translateX(calc(100vw + 150px));
          }
        }

        .anim-bird-fly-1 {
          animation: birdFlyAcross1 22s linear infinite;
        }

        .anim-bird-fly-2 {
          animation: birdFlyAcross2 28s linear infinite;
          animation-delay: 8s;
        }

        .anim-wing {
          transform-origin: center;
          animation: birdWingFlap 0.5s ease-in-out infinite alternate;
        }

        .anim-santa-flight {
          animation: santaFlightAcross 24s ease-in-out infinite;
        }

        .anim-raju-zoom {
          animation: mightyRajuZoom 32s cubic-bezier(0.4, 0, 0.2, 1) infinite;
          animation-delay: 14s;
        }

        .anim-bheem-jump {
          animation: bheemJoyJump 4.5s ease-in-out infinite;
        }

        .anim-tree-breathe {
          transform-origin: bottom center;
          animation: bgTreeBreathe 6s ease-in-out infinite;
        }

        .anim-cloud {
          animation: cloudDriftSlow 65s linear infinite;
        }

        .anim-star-1 {
          animation: starTwinkle 3.2s ease-in-out infinite;
        }

        .anim-star-2 {
          animation: starTwinkle 4.4s ease-in-out infinite 1.5s;
        }
      `}</style>

      {/* FULLSCREEN BACKGROUND CONTAINER: strictly z-0, pointer-events-none, never obscures text */}
      <div
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
        aria-hidden="true"
      >
        {/* ========================================================
            DAYLIGHT SKY THEME: Gentle sun, clouds, and flying birds
            ======================================================== */}
        <div
          className={`ambient-sky-day absolute inset-0 ${
            isNight ? "opacity-0" : "opacity-100"
          }`}
        >
          {/* Subtle soft daylight gradient */}
          <div className="absolute inset-0 bg-gradient-to-b from-sky-100/40 via-amber-50/20 to-transparent" />

          {/* Golden Morning Sun in distant corner */}
          <div className="absolute top-4 right-12 h-20 w-20 rounded-full bg-amber-300/25 blur-xl" />
          <div className="absolute top-6 right-14 text-3xl opacity-45">☀️</div>

          {/* Gentle Drifting Cloud */}
          <div className="anim-cloud absolute top-10 text-4xl opacity-30">☁️</div>
          <div
            className="anim-cloud absolute top-20 text-3xl opacity-25"
            style={{ animationDuration: "85s", animationDelay: "25s" }}
          >
            ☁️
          </div>

          {/* Graceful Flying Birds Flock */}
          <div className="anim-bird-fly-1 absolute top-14 left-0 opacity-55 flex items-center gap-3">
            <span className="anim-wing text-xl">🕊️</span>
            <span className="anim-wing text-sm -mt-2">🕊️</span>
            <span className="anim-wing text-base mt-2">🕊️</span>
          </div>

          <div className="anim-bird-fly-2 absolute top-28 left-0 opacity-40 flex items-center gap-4">
            <span className="anim-wing text-sm">🕊️</span>
            <span className="anim-wing text-base">🕊️</span>
          </div>

          {/* Mighty Raju cameo zooming gently through high daylight sky */}
          <div className="anim-raju-zoom absolute top-16 left-0 opacity-70">
            <div className="flex items-center gap-1.5 rounded-full bg-white/70 px-2.5 py-1 shadow-2xs backdrop-blur-xs">
              <span className="text-xl">🦸‍♂️</span>
              <span className="text-[10px] font-extrabold text-blue-800 tracking-tight">
                Mighty Raju
              </span>
              <span className="text-[10px] text-amber-500">✨</span>
            </div>
          </div>
        </div>

        {/* ========================================================
            MOON & SANTA CLAUS THEME: Moon, stars, and Santa Sleigh
            ======================================================== */}
        <div
          className={`ambient-sky-night absolute inset-0 ${
            isNight ? "opacity-100" : "opacity-0"
          }`}
        >
          {/* Deep magical twilight sky gradient */}
          <div className="absolute inset-0 bg-gradient-to-b from-indigo-950/25 via-slate-900/10 to-transparent" />

          {/* Glowing Crescent Moon */}
          <div className="absolute top-5 right-12 h-20 w-20 rounded-full bg-amber-200/20 blur-xl" />
          <div className="absolute top-6 right-14 text-4xl opacity-60">🌙</div>

          {/* Twinkling Stars in background */}
          <div className="anim-star-1 absolute top-8 left-[15%] text-xs text-amber-200 opacity-60">
            ✨
          </div>
          <div className="anim-star-2 absolute top-16 left-[35%] text-sm text-amber-100 opacity-70">
            ⭐
          </div>
          <div className="anim-star-1 absolute top-10 left-[60%] text-xs text-amber-200 opacity-60">
            ✨
          </div>
          <div className="anim-star-2 absolute top-24 left-[80%] text-xs text-yellow-100 opacity-70">
            ⭐
          </div>

          {/* Santa Claus with Reindeer Sleigh flying across the starry sky delivering gifts */}
          <div className="anim-santa-flight absolute top-12 left-0 flex items-center gap-2 opacity-85">
            <div className="flex items-center gap-1 drop-shadow-sm">
              <span className="text-2xl">🦌</span>
              <span className="text-2xl -ml-2">🦌</span>
              <span className="text-2xl -ml-2">🛷</span>
              <span className="text-2xl -ml-3">🎅</span>
            </div>
            {/* Gifting balloons/parachutes */}
            <span className="text-base animate-bounce text-amber-400">🎁</span>
            <span className="text-xs text-amber-200">✨</span>
          </div>
        </div>

        {/* ========================================================
            SAFE BACKGROUND CORNERS: Breathing Trees & Chhota Bheem
            Strictly in background (low opacity, doesn't hide text)
            ======================================================== */}

        {/* Distant Left Background Tree (Breathing, 30% Opacity) */}
        <div className="anim-tree-breathe absolute bottom-2 -left-6 z-0 opacity-25 hidden lg:block">
          <svg width="120" height="150" viewBox="0 0 120 150">
            <path
              d="M60 150 C60 110, 55 95, 48 75 C45 68, 38 60, 32 55 M54 85 C60 72, 70 65, 78 60"
              stroke="#5d4037"
              strokeWidth="8"
              strokeLinecap="round"
              fill="none"
            />
            <circle cx="60" cy="55" r="42" fill="#10b981" />
            <circle cx="38" cy="62" r="30" fill="#34d399" />
            <circle cx="82" cy="62" r="30" fill="#34d399" />
            <circle cx="60" cy="42" r="28" fill="#6ee7b7" />
          </svg>
        </div>

        {/* Distant Right Background Tree with Chhota Bheem Cameo */}
        <div className="absolute bottom-2 -right-4 z-0 opacity-30 hidden lg:block">
          <div className="anim-tree-breathe relative">
            <svg width="130" height="160" viewBox="0 0 130 160">
              <path
                d="M65 160 C65 120, 70 100, 78 80 M72 90 C64 78, 54 70, 46 65"
                stroke="#6d4c41"
                strokeWidth="8"
                strokeLinecap="round"
                fill="none"
              />
              <circle cx="65" cy="60" r="44" fill="#f59e0b" />
              <circle cx="42" cy="68" r="32" fill="#fbbf24" />
              <circle cx="88" cy="68" r="32" fill="#fbbf24" />
              <circle cx="65" cy="45" r="30" fill="#fde68a" />
            </svg>
          </div>
        </div>

        {/* Chhota Bheem playful cameo resting safely in bottom background corner */}
        <div className="anim-bheem-jump absolute bottom-3 right-6 z-0 opacity-70 hidden md:flex items-center gap-1.5 rounded-2xl bg-white/60 px-3 py-1.5 shadow-2xs backdrop-blur-xs">
          <span className="text-2xl">👦🏽</span>
          <div>
            <p className="text-[10px] font-extrabold text-amber-900 leading-none">
              Chhota Bheem
            </p>
            <p className="text-[9px] font-bold text-amber-600 mt-0.5">
              Laddus & Joy! 🍘
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
