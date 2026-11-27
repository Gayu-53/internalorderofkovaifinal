"use client";

import { useEffect, useState } from "react";

interface ToyCharacter {
  id: number;
  emoji: string;
  name: string;
  type: "car" | "toy" | "character";
  speed: number;
  delay: number;
  hopHeight: number;
}

const INITIAL_CHARACTERS: ToyCharacter[] = [
  { id: 1, emoji: "🚙", name: "Delivery Express", type: "car", speed: 22, delay: 0, hopHeight: 14 },
  { id: 2, emoji: "🧸", name: "Teddy Topper", type: "toy", speed: 28, delay: 4, hopHeight: 20 },
  { id: 3, emoji: "🏎️", name: "Speedy Courier", type: "car", speed: 18, delay: 9, hopHeight: 12 },
  { id: 4, emoji: "🤖", name: "Robo Crafter", type: "character", speed: 25, delay: 14, hopHeight: 22 },
  { id: 5, emoji: "🎁", name: "Special Gift", type: "toy", speed: 30, delay: 18, hopHeight: 16 },
  { id: 6, emoji: "🎂", name: "Cake Wonder", type: "toy", speed: 26, delay: 7, hopHeight: 18 },
];

const MESSAGES = [
  "Vroom! Fast dispatch from Kovai! ⚡",
  "Hopping to delivery! 🚗💨",
  "Customized with love! ❤️",
  "Ready to ship! 📦✨",
  "Woohoo! Keep creating! 🎨",
  "Special order on the way! 🎁",
];

export function KineticMotionField() {
  const [clickedMessage, setClickedMessage] = useState<{ id: number; text: string } | null>(null);

  // Playful speech bubble auto-dismiss
  useEffect(() => {
    if (clickedMessage) {
      const t = setTimeout(() => setClickedMessage(null), 2500);
      return () => clearTimeout(t);
    }
  }, [clickedMessage]);

  function handleToyClick(char: ToyCharacter) {
    const msg = MESSAGES[(char.id - 1) % MESSAGES.length];
    setClickedMessage({ id: char.id, text: msg });
  }

  return (
    <>
      {/* Global CSS for kinetic hops, squashes, and car rolls */}
      <style jsx global>{`
        @keyframes kineticDriveTrack {
          0% {
            transform: translateX(-120px);
          }
          100% {
            transform: translateX(calc(100vw + 120px));
          }
        }

        @keyframes kineticHopBounce {
          0%, 100% {
            transform: translateY(0px) scale(1, 1);
          }
          30% {
            transform: translateY(-16px) scale(0.9, 1.15);
          }
          60% {
            transform: translateY(2px) scale(1.15, 0.85);
          }
          85% {
            transform: translateY(-6px) scale(0.95, 1.05);
          }
        }

        @keyframes kineticCarWiggle {
          0%, 100% {
            transform: rotate(0deg) translateY(0px);
          }
          25% {
            transform: rotate(-3deg) translateY(-8px);
          }
          50% {
            transform: rotate(2deg) translateY(2px);
          }
          75% {
            transform: rotate(-2deg) translateY(-10px);
          }
        }

        @keyframes puffSmoke {
          0% {
            opacity: 0.8;
            transform: scale(0.6) translate(0, 0);
          }
          100% {
            opacity: 0;
            transform: scale(1.8) translate(-25px, -15px);
          }
        }

        .kinetic-moving-actor {
          animation: kineticDriveTrack linear infinite;
        }

        .kinetic-hopping-body {
          animation: kineticHopBounce cubic-bezier(0.36, 0.07, 0.19, 0.97) infinite;
        }

        .kinetic-car-body {
          animation: kineticCarWiggle 0.65s ease-in-out infinite;
        }

        .kinetic-smoke {
          animation: puffSmoke 0.9s ease-out infinite;
        }
      `}</style>

      {/* Kinetic Motion Track Container along bottom or page ambient */}
      <div
        className="pointer-events-none fixed bottom-0 left-0 right-0 z-30 h-16 overflow-hidden select-none"
        aria-hidden="true"
      >
        {/* Subtle decorative road track line */}
        <div className="absolute bottom-2 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-brand/40 to-transparent" />
        <div className="absolute bottom-1 left-0 right-0 flex justify-between px-4 text-[10px] text-ink-faint/30">
          <span>• • • • • •</span>
          <span>KOVAI SPEEDWAY</span>
          <span>• • • • • •</span>
          <span>EXPRESS TRACK</span>
          <span>• • • • • •</span>
        </div>

        {/* Animated Moving Characters & Cars (Clean, No Button) */}
        {INITIAL_CHARACTERS.map((char) => (
          <div
            key={char.id}
            className="kinetic-moving-actor pointer-events-auto absolute bottom-2 cursor-pointer transition-transform hover:scale-125"
            style={{
              animationDuration: `${char.speed}s`,
              animationDelay: `${char.delay}s`,
              left: 0,
            }}
            onClick={() => handleToyClick(char)}
            title={`Click ${char.name} for fun!`}
          >
            {/* Speech Bubble on click */}
            {clickedMessage?.id === char.id && (
              <div className="absolute -top-10 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-xl bg-ink px-2.5 py-1 text-[11px] font-bold text-white shadow-lg animate-bounce">
                {clickedMessage.text}
                <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 h-2 w-2 rotate-45 bg-ink" />
              </div>
            )}

            {/* Animated Character Body with Squash & Hop */}
            <div
              className={char.type === "car" ? "kinetic-car-body" : "kinetic-hopping-body"}
              style={{
                animationDuration: char.type === "car" ? "0.6s" : "0.85s",
              }}
            >
              <span className="text-2xl drop-shadow-sm transition-all hover:drop-shadow-md">
                {char.emoji}
              </span>

              {/* Tiny exhaust puff for cars */}
              {char.type === "car" && (
                <span className="kinetic-smoke absolute -left-1 bottom-1 text-[10px] opacity-60">
                  💨
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
