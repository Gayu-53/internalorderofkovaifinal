"use client";

import { useEffect, useState } from "react";

export type TreeTheme = "rainbow" | "sakura" | "emerald" | "autumn";

const THEMES: TreeTheme[] = ["rainbow", "sakura", "emerald", "autumn"];

export function NatureAmbientDecor() {
  const [themeIndex, setThemeIndex] = useState(0);

  // Automatically cycle themes periodically every 25 seconds without clumsy buttons
  useEffect(() => {
    const timer = setInterval(() => {
      setThemeIndex((prev) => (prev + 1) % THEMES.length);
    }, 25000);
    return () => clearInterval(timer);
  }, []);

  const theme = THEMES[themeIndex];

  // Floating drifting petals and leaves
  const driftingItems = [
    { id: 1, char: "🌸", left: "8%", delay: "0s", dur: "14s", size: "text-lg" },
    { id: 2, char: "🍃", left: "22%", delay: "3s", dur: "18s", size: "text-sm" },
    { id: 3, char: "🌺", left: "38%", delay: "7s", dur: "16s", size: "text-base" },
    { id: 4, char: "✨", left: "54%", delay: "1.5s", dur: "12s", size: "text-sm" },
    { id: 5, char: "🌸", left: "68%", delay: "5s", dur: "15s", size: "text-lg" },
    { id: 6, char: "🍂", left: "82%", delay: "9s", dur: "17s", size: "text-base" },
    { id: 7, char: "🌼", left: "93%", delay: "4s", dur: "13s", size: "text-sm" },
  ];

  // Theme palettes for the trees
  const treeColors = {
    rainbow: {
      tree1: { trunk: "#6d4c41", leaf1: "#ec4899", leaf2: "#f472b6", leaf3: "#fbcfe8" },
      tree2: { trunk: "#5d4037", leaf1: "#10b981", leaf2: "#34d399", leaf3: "#a7f3d0" },
      tree3: { trunk: "#4e342e", leaf1: "#f59e0b", leaf2: "#fbbf24", leaf3: "#fde68a" },
      tree4: { trunk: "#543828", leaf1: "#8b5cf6", leaf2: "#a78bfa", leaf3: "#ddd6fe" },
    },
    sakura: {
      tree1: { trunk: "#6d4c41", leaf1: "#f43f5e", leaf2: "#fb7185", leaf3: "#fecdd3" },
      tree2: { trunk: "#5d4037", leaf1: "#ec4899", leaf2: "#f472b6", leaf3: "#fbcfe8" },
      tree3: { trunk: "#4e342e", leaf1: "#db2777", leaf2: "#f472b6", leaf3: "#fdf2f8" },
      tree4: { trunk: "#543828", leaf1: "#e11d48", leaf2: "#fb7185", leaf3: "#ffe4e6" },
    },
    emerald: {
      tree1: { trunk: "#5d4037", leaf1: "#059669", leaf2: "#10b981", leaf3: "#6ee7b7" },
      tree2: { trunk: "#4e342e", leaf1: "#15803d", leaf2: "#22c55e", leaf3: "#86efac" },
      tree3: { trunk: "#6d4c41", leaf1: "#047857", leaf2: "#34d399", leaf3: "#a7f3d0" },
      tree4: { trunk: "#543828", leaf1: "#166534", leaf2: "#4ade80", leaf3: "#bbf7d0" },
    },
    autumn: {
      tree1: { trunk: "#5d4037", leaf1: "#ea580c", leaf2: "#f97316", leaf3: "#fed7aa" },
      tree2: { trunk: "#4e342e", leaf1: "#d97706", leaf2: "#f59e0b", leaf3: "#fef3c7" },
      tree3: { trunk: "#6d4c41", leaf1: "#dc2626", leaf2: "#ef4444", leaf3: "#fecaca" },
      tree4: { trunk: "#543828", leaf1: "#c2410c", leaf2: "#fb923c", leaf3: "#ffedd5" },
    },
  }[theme];

  return (
    <>
      <style jsx global>{`
        /* Smooth gradual color shift for foliage across seasons */
        .tree-canopy-circle {
          transition: fill 2.8s cubic-bezier(0.4, 0, 0.2, 1);
        }

        /* Deep organic breathing for trees (expansion & gentle lift) */
        @keyframes treeBreathingSlow {
          0%, 100% {
            transform: scale(1, 1) translateY(0px) rotate(0deg);
          }
          50% {
            transform: scale(1.05, 1.08) translateY(-6px) rotate(1.2deg);
          }
        }

        @keyframes treeBreathingOpposite {
          0%, 100% {
            transform: scale(1, 1) translateY(0px) rotate(0deg);
          }
          50% {
            transform: scale(1.06, 1.07) translateY(-5px) rotate(-1.4deg);
          }
        }

        /* Canopy wind sway */
        @keyframes canopySwayHarmonic {
          0%, 100% {
            transform: rotate(-2.5deg) skewX(-1.5deg);
          }
          50% {
            transform: rotate(2.5deg) skewX(1.5deg);
          }
        }

        /* Flowers gentle nodding in breeze */
        @keyframes flowerBreeze {
          0%, 100% {
            transform: rotate(-6deg) translateY(0px);
          }
          50% {
            transform: rotate(7deg) translateY(-3px);
          }
        }

        @keyframes flowerBreezeFast {
          0%, 100% {
            transform: rotate(-8deg) scale(1);
          }
          50% {
            transform: rotate(8deg) scale(1.08);
          }
        }

        /* Fluttering butterfly */
        @keyframes butterflyFlight {
          0% {
            transform: translate(0, 0) scale(1) rotate(0deg);
          }
          25% {
            transform: translate(30px, -20px) scale(0.9, 1.1) rotate(15deg);
          }
          50% {
            transform: translate(65px, -5px) scale(1.1, 0.9) rotate(-10deg);
          }
          75% {
            transform: translate(90px, -25px) scale(0.95, 1.05) rotate(12deg);
          }
          100% {
            transform: translate(120px, 0) scale(1) rotate(0deg);
          }
        }

        /* Drifting petals falling gracefully across screen */
        @keyframes driftFalling {
          0% {
            transform: translateY(-40px) translateX(0) rotate(0deg);
            opacity: 0;
          }
          10% {
            opacity: 0.85;
          }
          90% {
            opacity: 0.85;
          }
          100% {
            transform: translateY(105vh) translateX(60px) rotate(360deg);
            opacity: 0;
          }
        }

        .tree-breathe-1 {
          transform-origin: bottom center;
          animation: treeBreathingSlow 5.5s ease-in-out infinite;
        }

        .tree-breathe-2 {
          transform-origin: bottom center;
          animation: treeBreathingOpposite 6.2s ease-in-out infinite;
        }

        .canopy-sway {
          transform-origin: 50% 90%;
          animation: canopySwayHarmonic 4.8s ease-in-out infinite;
        }

        .flower-nod-1 {
          transform-origin: bottom center;
          animation: flowerBreeze 3.2s ease-in-out infinite;
        }

        .flower-nod-2 {
          transform-origin: bottom center;
          animation: flowerBreezeFast 2.6s ease-in-out infinite;
        }

        .butterfly-flutter {
          animation: butterflyFlight 12s ease-in-out infinite alternate;
        }

        .drifting-petal {
          animation: driftFalling linear infinite;
        }
      `}</style>

      {/* Floating Drifting Petals & Leaves Layer (Click-through) */}
      <div className="pointer-events-none fixed inset-0 z-10 overflow-hidden select-none" aria-hidden="true">
        {driftingItems.map((item) => (
          <div
            key={item.id}
            className={`drifting-petal absolute top-0 ${item.size} drop-shadow-xs`}
            style={{
              left: item.left,
              animationDelay: item.delay,
              animationDuration: item.dur,
            }}
          >
            {item.char}
          </div>
        ))}
      </div>

      {/* LEFT SIDE: Colorful Breathing Trees & Blooming Garden Corner */}
      <div
        className="pointer-events-none fixed bottom-0 left-0 z-15 hidden xl:flex flex-col items-start select-none opacity-90 transition-opacity hover:opacity-100"
        aria-hidden="true"
      >
        <div className="relative flex items-end pl-2">
          {/* Tree 1: Big Lush Breathing Canopy Tree */}
          <div className="tree-breathe-1 relative -mb-2 z-10">
            <svg width="135" height="175" viewBox="0 0 135 175" className="drop-shadow-md">
              <path
                d="M67 175 C67 130, 60 110, 52 85 C50 80, 40 70, 32 66 M55 95 C62 80, 75 70, 85 65 M67 175 C68 140, 72 105, 68 85"
                stroke={treeColors.tree1.trunk}
                strokeWidth="9"
                strokeLinecap="round"
                fill="none"
              />
              <g className="canopy-sway">
                <circle cx="67" cy="65" r="46" fill={treeColors.tree1.leaf1} opacity="0.95" className="tree-canopy-circle" />
                <circle cx="42" cy="72" r="34" fill={treeColors.tree1.leaf1} opacity="0.95" className="tree-canopy-circle" />
                <circle cx="92" cy="72" r="34" fill={treeColors.tree1.leaf1} opacity="0.95" className="tree-canopy-circle" />
                <circle cx="67" cy="54" r="36" fill={treeColors.tree1.leaf2} className="tree-canopy-circle" />
                <circle cx="48" cy="62" r="26" fill={treeColors.tree1.leaf2} className="tree-canopy-circle" />
                <circle cx="86" cy="62" r="26" fill={treeColors.tree1.leaf2} className="tree-canopy-circle" />
                <circle cx="67" cy="42" r="24" fill={treeColors.tree1.leaf3} className="tree-canopy-circle" />
                <circle cx="56" cy="48" r="16" fill={treeColors.tree1.leaf3} className="tree-canopy-circle" />
                <circle cx="78" cy="48" r="16" fill={treeColors.tree1.leaf3} className="tree-canopy-circle" />
                <circle cx="52" cy="45" r="3" fill="#ffffff" />
                <circle cx="74" cy="58" r="3.5" fill="#ffffff" />
                <circle cx="62" cy="70" r="3" fill="#ffffff" />
                <circle cx="88" cy="50" r="3.5" fill="#ffffff" />
              </g>
            </svg>
          </div>

          {/* Tree 2: Secondary Breathing Tree */}
          <div className="tree-breathe-2 relative -ml-8 -mb-3 z-5">
            <svg width="105" height="145" viewBox="0 0 105 145" className="drop-shadow-sm">
              <path
                d="M52 145 C52 110, 48 95, 42 75 C40 70, 32 62, 28 58 M46 85 C52 72, 62 65, 70 60"
                stroke={treeColors.tree2.trunk}
                strokeWidth="7"
                strokeLinecap="round"
                fill="none"
              />
              <g className="canopy-sway">
                <circle cx="52" cy="55" r="38" fill={treeColors.tree2.leaf1} className="tree-canopy-circle" />
                <circle cx="32" cy="62" r="28" fill={treeColors.tree2.leaf1} className="tree-canopy-circle" />
                <circle cx="72" cy="62" r="28" fill={treeColors.tree2.leaf1} className="tree-canopy-circle" />
                <circle cx="52" cy="45" r="28" fill={treeColors.tree2.leaf2} className="tree-canopy-circle" />
                <circle cx="40" cy="50" r="20" fill={treeColors.tree2.leaf2} className="tree-canopy-circle" />
                <circle cx="64" cy="50" r="20" fill={treeColors.tree2.leaf2} className="tree-canopy-circle" />
                <circle cx="52" cy="35" r="18" fill={treeColors.tree2.leaf3} className="tree-canopy-circle" />
                <circle cx="45" cy="42" r="2.5" fill="#ffffff" />
                <circle cx="60" cy="40" r="2.5" fill="#ffffff" />
              </g>
            </svg>
          </div>
        </div>

        {/* Garden Flower Mound along the bottom of the tree */}
        <div className="relative -mt-6 ml-1 flex items-end gap-1 text-xl z-20">
          <span className="flower-nod-1">🌻</span>
          <span className="flower-nod-2 -ml-1 text-2xl">🌺</span>
          <span className="flower-nod-1 -ml-1 text-lg">🌸</span>
          <span className="flower-nod-2 -ml-0.5 text-xl">🌷</span>
          <span className="flower-nod-1 -ml-1 text-2xl">🌼</span>
          <span className="flower-nod-2 -ml-1 text-base">🪷</span>
          <span className="butterfly-flutter text-lg">🦋</span>
        </div>
      </div>

      {/* RIGHT SIDE: Colorful Breathing Trees & Blooming Garden Corner */}
      <div
        className="pointer-events-none fixed bottom-0 right-0 z-15 hidden xl:flex flex-col items-end select-none opacity-90 transition-opacity hover:opacity-100"
        aria-hidden="true"
      >
        <div className="relative flex items-end pr-2">
          {/* Tree 3: Secondary Breathing Tree on Right */}
          <div className="tree-breathe-1 relative -mr-8 -mb-3 z-5">
            <svg width="110" height="150" viewBox="0 0 110 150" className="drop-shadow-sm">
              <path
                d="M55 150 C55 115, 52 100, 60 78 M56 90 C48 76, 38 68, 30 64 M58 82 C65 70, 75 64, 82 60"
                stroke={treeColors.tree3.trunk}
                strokeWidth="7.5"
                strokeLinecap="round"
                fill="none"
              />
              <g className="canopy-sway">
                <circle cx="55" cy="58" r="40" fill={treeColors.tree3.leaf1} className="tree-canopy-circle" />
                <circle cx="34" cy="65" r="30" fill={treeColors.tree3.leaf1} className="tree-canopy-circle" />
                <circle cx="76" cy="65" r="30" fill={treeColors.tree3.leaf1} className="tree-canopy-circle" />
                <circle cx="55" cy="46" r="30" fill={treeColors.tree3.leaf2} className="tree-canopy-circle" />
                <circle cx="42" cy="52" r="22" fill={treeColors.tree3.leaf2} className="tree-canopy-circle" />
                <circle cx="68" cy="52" r="22" fill={treeColors.tree3.leaf2} className="tree-canopy-circle" />
                <circle cx="55" cy="35" r="20" fill={treeColors.tree3.leaf3} className="tree-canopy-circle" />
                <circle cx="44" cy="45" r="3" fill="#ffffff" />
                <circle cx="66" cy="44" r="3" fill="#ffffff" />
              </g>
            </svg>
          </div>

          {/* Tree 4: Tall Beautiful Breathing Tree on Right */}
          <div className="tree-breathe-2 relative -mb-2 z-10">
            <svg width="140" height="180" viewBox="0 0 140 180" className="drop-shadow-md">
              <path
                d="M70 180 C70 135, 75 115, 82 90 C84 84, 94 74, 102 70 M78 100 C72 84, 58 74, 48 70 M70 180 C68 145, 65 110, 68 90"
                stroke={treeColors.tree4.trunk}
                strokeWidth="9"
                strokeLinecap="round"
                fill="none"
              />
              <g className="canopy-sway">
                <circle cx="70" cy="68" r="48" fill={treeColors.tree4.leaf1} opacity="0.95" className="tree-canopy-circle" />
                <circle cx="44" cy="76" r="36" fill={treeColors.tree4.leaf1} opacity="0.95" className="tree-canopy-circle" />
                <circle cx="96" cy="76" r="36" fill={treeColors.tree4.leaf1} opacity="0.95" className="tree-canopy-circle" />
                <circle cx="70" cy="56" r="38" fill={treeColors.tree4.leaf2} className="tree-canopy-circle" />
                <circle cx="50" cy="65" r="28" fill={treeColors.tree4.leaf2} className="tree-canopy-circle" />
                <circle cx="90" cy="65" r="28" fill={treeColors.tree4.leaf2} className="tree-canopy-circle" />
                <circle cx="70" cy="44" r="25" fill={treeColors.tree4.leaf3} className="tree-canopy-circle" />
                <circle cx="58" cy="52" r="18" fill={treeColors.tree4.leaf3} className="tree-canopy-circle" />
                <circle cx="82" cy="52" r="18" fill={treeColors.tree4.leaf3} className="tree-canopy-circle" />
                <circle cx="55" cy="48" r="3.5" fill="#ffffff" />
                <circle cx="78" cy="62" r="3.5" fill="#ffffff" />
                <circle cx="66" cy="74" r="3" fill="#ffffff" />
              </g>
            </svg>
          </div>
        </div>

        {/* Right Garden Flower Mound */}
        <div className="relative -mt-6 mr-1 flex items-end gap-1 text-xl z-20">
          <span className="butterfly-flutter text-lg">🐝</span>
          <span className="flower-nod-2 -mr-1 text-2xl">🌹</span>
          <span className="flower-nod-1 -mr-1 text-xl">🌼</span>
          <span className="flower-nod-2 -mr-0.5 text-lg">🌸</span>
          <span className="flower-nod-1 -mr-1 text-2xl">🌻</span>
          <span className="flower-nod-2 -mr-1 text-base">🌺</span>
          <span className="flower-nod-1 text-xl">🌷</span>
        </div>
      </div>
    </>
  );
}
