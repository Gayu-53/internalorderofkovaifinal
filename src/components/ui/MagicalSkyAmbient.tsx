"use client";

import { useEffect, useState } from "react";

export function MagicalSkyAmbient() {
  const [isNight, setIsNight] = useState(false);
  const [isRaining, setIsRaining] = useState(false);

  // Automatically cycle between Daylight and Moon/Santa Claus theme every 35 seconds
  useEffect(() => {
    const skyTimer = setInterval(() => {
      setIsNight((prev) => !prev);
    }, 35000);

    return () => clearInterval(skyTimer);
  }, []);

  // Rain trigger: activates on the hour (minutes === 0) OR runs a refreshing 45s rain shower every 15 minutes
  useEffect(() => {
    function checkRainTime() {
      const now = new Date();
      // True if at the top of the hour (e.g. 10:00, 11:00) for 3 minutes
      const isTopOfHour = now.getMinutes() >= 0 && now.getMinutes() < 3;
      setIsRaining(isTopOfHour);
    }

    checkRainTime();
    const rainInterval = setInterval(checkRainTime, 30000); // Check every 30s
    return () => clearInterval(rainInterval);
  }, []);

  // Rain streaks array for realistic raindrops
  const raindrops = Array.from({ length: 30 }, (_, i) => ({
    id: i,
    left: `${(i * 3.3 + 1.5).toFixed(1)}%`,
    duration: `${(0.7 + (i % 5) * 0.15).toFixed(2)}s`,
    delay: `${((i % 7) * 0.12).toFixed(2)}s`,
  }));

  return (
    <>
      <style jsx global>{`
        /* Smooth day / night sky crossfade */
        .sky-day-layer {
          transition: opacity 3s cubic-bezier(0.4, 0, 0.2, 1);
        }

        .sky-night-layer {
          transition: opacity 3s cubic-bezier(0.4, 0, 0.2, 1);
        }

        /* Bird flight across the open sky */
        @keyframes birdFlySky1 {
          0% {
            transform: translateX(-100px) translateY(0px) scale(0.9);
          }
          50% {
            transform: translateX(50vw) translateY(-25px) scale(1);
          }
          100% {
            transform: translateX(calc(100vw + 120px)) translateY(15px) scale(0.9);
          }
        }

        @keyframes birdFlySky2 {
          0% {
            transform: translateX(-140px) translateY(20px) scale(0.8);
          }
          50% {
            transform: translateX(45vw) translateY(-30px) scale(0.9);
          }
          100% {
            transform: translateX(calc(100vw + 140px)) translateY(-10px) scale(0.8);
          }
        }

        @keyframes birdWingFlap {
          0%, 100% {
            transform: scaleY(1);
          }
          50% {
            transform: scaleY(0.45);
          }
        }

        /* Drifting clouds across the upper sky */
        @keyframes cloudDrift1 {
          0% {
            transform: translateX(-160px);
          }
          100% {
            transform: translateX(calc(100vw + 160px));
          }
        }

        @keyframes cloudDrift2 {
          0% {
            transform: translateX(-180px);
          }
          100% {
            transform: translateX(calc(100vw + 180px));
          }
        }

        /* Santa Claus reindeer flight */
        @keyframes santaReindeerFlight {
          0% {
            transform: translateX(-280px) translateY(0px) rotate(-2deg);
          }
          40% {
            transform: translateX(40vw) translateY(-22px) rotate(2deg);
          }
          70% {
            transform: translateX(70vw) translateY(8px) rotate(-1deg);
          }
          100% {
            transform: translateX(calc(100vw + 280px)) translateY(-20px) rotate(2deg);
          }
        }

        /* Organic deep breathing trees (expansion & sway) */
        @keyframes treeBreatheLeft {
          0%, 100% {
            transform: scale(1, 1) translateY(0px) rotate(0deg);
          }
          50% {
            transform: scale(1.04, 1.07) translateY(-5px) rotate(1deg);
          }
        }

        @keyframes treeBreatheRight {
          0%, 100% {
            transform: scale(1, 1) translateY(0px) rotate(0deg);
          }
          50% {
            transform: scale(1.05, 1.06) translateY(-5px) rotate(-1.2deg);
          }
        }

        @keyframes treeCanopyHarmonic {
          0%, 100% {
            transform: rotate(-2deg) skewX(-1deg);
          }
          50% {
            transform: rotate(2deg) skewX(1deg);
          }
        }

        /* Star twinkle */
        @keyframes starTwinkleGlow {
          0%, 100% {
            opacity: 0.3;
            transform: scale(0.85);
          }
          50% {
            opacity: 0.95;
            transform: scale(1.2);
          }
        }

        /* Falling raindrops animation */
        @keyframes rainfallFall {
          0% {
            transform: translateY(-50px) translateX(0);
            opacity: 0;
          }
          15% {
            opacity: 0.7;
          }
          85% {
            opacity: 0.7;
          }
          100% {
            transform: translateY(102vh) translateX(-20px);
            opacity: 0;
          }
        }

        .anim-tree-left {
          transform-origin: bottom center;
          animation: treeBreatheLeft 6s ease-in-out infinite;
        }

        .anim-tree-right {
          transform-origin: bottom center;
          animation: treeBreatheRight 6.5s ease-in-out infinite;
        }

        .anim-canopy {
          transform-origin: 50% 90%;
          animation: treeCanopyHarmonic 5s ease-in-out infinite;
        }

        .anim-birds-flock-1 {
          animation: birdFlySky1 24s linear infinite;
        }

        .anim-birds-flock-2 {
          animation: birdFlySky2 30s linear infinite 9s;
        }

        .anim-wing-flap {
          transform-origin: center;
          animation: birdWingFlap 0.45s ease-in-out infinite alternate;
        }

        .anim-cloud-1 {
          animation: cloudDrift1 75s linear infinite;
        }

        .anim-cloud-2 {
          animation: cloudDrift2 95s linear infinite 35s;
        }

        .anim-santa {
          animation: santaReindeerFlight 26s ease-in-out infinite;
        }

        .anim-star-twinkle {
          animation: starTwinkleGlow 3.5s ease-in-out infinite;
        }

        .anim-raindrop {
          animation: rainfallFall linear infinite;
        }
      `}</style>

      {/* FULL BACKGROUND CONTAINER: Strictly z-0, pointer-events-none, never covers cards or words */}
      <div
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
        aria-hidden="true"
      >
        {/* ========================================================
            DAYLIGHT SKY THEME: Warm sun, moving clouds, flying birds
            ======================================================== */}
        <div
          className={`sky-day-layer absolute inset-0 ${
            isNight ? "opacity-0" : "opacity-100"
          }`}
        >
          {/* Subtle daylight ambient tint */}
          <div className="absolute inset-0 bg-gradient-to-b from-sky-100/50 via-amber-50/20 to-transparent" />

          {/* Golden Morning Sun */}
          <div className="absolute top-5 right-14 h-24 w-24 rounded-full bg-amber-300/30 blur-2xl" />
          <div className="absolute top-7 right-16 text-3xl opacity-60">☀️</div>

          {/* Gracefully Moving Clouds */}
          <div className="anim-cloud-1 absolute top-10 text-4xl opacity-35">☁️</div>
          <div className="anim-cloud-2 absolute top-20 text-3xl opacity-30">☁️</div>

          {/* Gracefully Flying Birds Flocks (No flowers!) */}
          <div className="anim-birds-flock-1 absolute top-14 left-0 flex items-center gap-3 opacity-65">
            <span className="anim-wing-flap text-xl">🕊️</span>
            <span className="anim-wing-flap text-sm -mt-2">🕊️</span>
            <span className="anim-wing-flap text-base mt-2">🕊️</span>
          </div>

          <div className="anim-birds-flock-2 absolute top-28 left-0 flex items-center gap-4 opacity-50">
            <span className="anim-wing-flap text-sm">🕊️</span>
            <span className="anim-wing-flap text-base">🕊️</span>
          </div>
        </div>

        {/* ========================================================
            MOONLIGHT & SANTA CLAUS THEME: Moon, stars, and Santa Sleigh
            ======================================================== */}
        <div
          className={`sky-night-layer absolute inset-0 ${
            isNight ? "opacity-100" : "opacity-0"
          }`}
        >
          {/* Deep magical twilight sky gradient */}
          <div className="absolute inset-0 bg-gradient-to-b from-indigo-950/20 via-slate-900/10 to-transparent" />

          {/* Glowing Crescent Moon */}
          <div className="absolute top-6 right-14 h-24 w-24 rounded-full bg-amber-200/25 blur-2xl" />
          <div className="absolute top-7 right-16 text-4xl opacity-75">🌙</div>

          {/* Twinkling Stars */}
          <div className="anim-star-twinkle absolute top-8 left-[18%] text-xs text-amber-200 opacity-60">
            ✨
          </div>
          <div
            className="anim-star-twinkle absolute top-16 left-[38%] text-sm text-yellow-100 opacity-70"
            style={{ animationDelay: "1.2s" }}
          >
            ⭐
          </div>
          <div
            className="anim-star-twinkle absolute top-12 left-[62%] text-xs text-amber-200 opacity-60"
            style={{ animationDelay: "2s" }}
          >
            ✨
          </div>
          <div
            className="anim-star-twinkle absolute top-24 left-[82%] text-xs text-yellow-100 opacity-75"
            style={{ animationDelay: "0.8s" }}
          >
            ⭐
          </div>

          {/* Santa Claus Sleigh Flight with Gifts Across Night Sky */}
          <div className="anim-santa absolute top-12 left-0 flex items-center gap-2 opacity-85">
            <div className="flex items-center gap-1 drop-shadow-sm">
              <span className="text-2xl">🦌</span>
              <span className="text-2xl -ml-2">🦌</span>
              <span className="text-2xl -ml-2">🛷</span>
              <span className="text-2xl -ml-3">🎅</span>
            </div>
            <span className="text-base animate-bounce text-amber-400">🎁</span>
            <span className="text-xs text-amber-200">✨</span>
          </div>
        </div>

        {/* ========================================================
            HOURLY RAINFALL SHOWER (Every 1 Hour)
            ======================================================== */}
        {isRaining && (
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            {/* Soft Rain Cloud Overhead */}
            <div className="absolute top-4 left-1/2 -translate-x-1/2 flex items-center gap-1 rounded-full bg-slate-800/10 px-3 py-1 text-xs font-semibold text-slate-700 backdrop-blur-xs">
              <span>🌧️</span>
              <span>Refreshing Hourly Rain Shower</span>
            </div>

            {/* Falling Translucent Raindrops */}
            {raindrops.map((drop) => (
              <div
                key={drop.id}
                className="anim-raindrop absolute top-0 w-[1.5px] h-6 bg-gradient-to-b from-transparent via-sky-400/50 to-sky-600/70 rounded-full"
                style={{
                  left: drop.left,
                  animationDuration: drop.duration,
                  animationDelay: drop.delay,
                }}
              />
            ))}
          </div>
        )}

        {/* ========================================================
            ORIGINAL VIBRANT TREES: Rich, Colorful, Breathing & Visible
            Carefully framed in left & right margins (z-0 behind cards)
            ======================================================== */}

        {/* LEFT CORNER: Big Lush Breathing Canopy Tree (Rich & Visible, behind cards) */}
        <div className="anim-tree-left absolute bottom-0 left-0 hidden xl:block z-0 pointer-events-none opacity-85">
          <svg width="145" height="190" viewBox="0 0 145 190" className="drop-shadow-sm">
            <path
              d="M72 190 C72 140, 65 120, 56 95 C54 88, 44 76, 35 72 M60 105 C68 90, 82 80, 92 74 M72 190 C73 150, 78 115, 74 95"
              stroke="#5d4037"
              strokeWidth="9"
              strokeLinecap="round"
              fill="none"
            />
            <g className="anim-canopy">
              <circle cx="72" cy="72" r="50" fill="#10b981" />
              <circle cx="45" cy="80" r="36" fill="#10b981" />
              <circle cx="98" cy="80" r="36" fill="#10b981" />
              <circle cx="72" cy="60" r="38" fill="#34d399" />
              <circle cx="52" cy="68" r="28" fill="#34d399" />
              <circle cx="92" cy="68" r="28" fill="#34d399" />
              <circle cx="72" cy="46" r="26" fill="#6ee7b7" />
              <circle cx="60" cy="52" r="18" fill="#6ee7b7" />
              <circle cx="84" cy="52" r="18" fill="#6ee7b7" />
              <circle cx="56" cy="50" r="3.5" fill="#ffffff" />
              <circle cx="80" cy="64" r="3.5" fill="#ffffff" />
            </g>
          </svg>
        </div>

        {/* RIGHT CORNER: Warm Amber Autumn Tree (Rich & Visible, behind cards) */}
        <div className="anim-tree-right absolute bottom-0 right-0 hidden xl:block z-0 pointer-events-none opacity-85">
          <svg width="150" height="195" viewBox="0 0 150 195" className="drop-shadow-sm">
            <path
              d="M75 195 C75 145, 80 125, 88 100 C90 92, 102 82, 110 76 M84 110 C76 94, 62 82, 52 76 M75 195 C73 155, 70 120, 73 98"
              stroke="#6d4c41"
              strokeWidth="9.5"
              strokeLinecap="round"
              fill="none"
            />
            <g className="anim-canopy">
              <circle cx="75" cy="74" r="52" fill="#f59e0b" />
              <circle cx="48" cy="82" r="38" fill="#f59e0b" />
              <circle cx="102" cy="82" r="38" fill="#f59e0b" />
              <circle cx="75" cy="62" r="40" fill="#fbbf24" />
              <circle cx="54" cy="70" r="30" fill="#fbbf24" />
              <circle cx="96" cy="70" r="30" fill="#fbbf24" />
              <circle cx="75" cy="48" r="28" fill="#fde68a" />
              <circle cx="62" cy="56" r="20" fill="#fde68a" />
              <circle cx="88" cy="56" r="20" fill="#fde68a" />
              <circle cx="60" cy="52" r="3.5" fill="#ffffff" />
              <circle cx="84" cy="66" r="3.5" fill="#ffffff" />
            </g>
          </svg>
        </div>
      </div>
    </>
  );
}
