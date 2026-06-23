"use client";

import { useRef, useEffect, useState } from "react";
import Lottie, { type LottieRefCurrentProps } from "lottie-react";
import type { BotStatus } from "./AIAgentProvider";

interface AIBotCharacterProps {
  className?: string;
  size?: number;
  status?: BotStatus;
  animationData?: unknown;
  showGlow?: boolean;
}

export function AIBotCharacter({
  className = "",
  size = 120,
  status = "idle",
  animationData,
  showGlow = true,
}: AIBotCharacterProps) {
  const lottieRef = useRef<LottieRefCurrentProps>(null);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  useEffect(() => {
    const anim = lottieRef.current;
    if (!anim || !isClient) return;

    switch (status) {
      case "thinking":
        anim.setSpeed(0.6);
        anim.play();
        break;
      case "processing":
        anim.setSpeed(0.8);
        anim.play();
        break;
      case "success":
        anim.setSpeed(1.0);
        anim.goToAndPlay(0, true);
        break;
      default:
        anim.setSpeed(1.0);
        anim.play();
    }
  }, [status, isClient]);

  // SVG fallback when no Lottie data
  if (!animationData || !isClient) {
    return (
      <div
        className={`relative inline-flex items-center justify-center ${className}`}
        style={{ width: size, height: size }}
      >
        {/* Glow ring */}
        {showGlow && (
          <div
            className={`absolute inset-0 rounded-full blur-xl opacity-30 ${
              status === "thinking" || status === "processing"
                ? "bg-emerald-400 animate-pulse"
                : status === "success"
                ? "bg-green-400"
                : status === "error"
                ? "bg-red-400"
                : "bg-emerald-500/20"
            }`}
          />
        )}

        <svg
          width={size}
          height={size}
          viewBox="0 0 200 200"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={
            status === "thinking" || status === "processing"
              ? "animate-pulse"
              : "animate-float"
          }
        >
          {/* Background circle */}
          <circle cx="100" cy="100" r="88" fill="#14141e" />

          {/* Body */}
          <rect
            x="52" y="82" width="96" height="82" rx="18"
            fill="currentColor"
            className="text-emerald-500/30"
          >
            {status !== "success" && status !== "error" && (
              <animate
                attributeName="y"
                values="82;80;82"
                dur="3s"
                repeatCount="indefinite"
              />
            )}
          </rect>

          {/* Head */}
          <rect
            x="56" y="38" width="88" height="58" rx="28"
            fill="currentColor"
            className="text-emerald-500/20"
          >
            {status !== "success" && status !== "error" && (
              <animate
                attributeName="y"
                values="38;36;38"
                dur="3s"
                repeatCount="indefinite"
              />
            )}
          </rect>

          {/* Left ear */}
          <rect
            x="38" y="58" width="20" height="26" rx="10"
            fill="currentColor"
            className="text-emerald-500/20"
          />
          {/* Right ear */}
          <rect
            x="142" y="58" width="20" height="26" rx="10"
            fill="currentColor"
            className="text-emerald-500/20"
          />

          {/* Eyes */}
          {status === "thinking" ? (
            <>
              <circle cx="80" cy="68" r="3" fill="#a3e635">
                <animate attributeName="r" values="3;1;3" dur="0.6s" repeatCount="indefinite" />
              </circle>
              <circle cx="120" cy="68" r="3" fill="#a3e635">
                <animate attributeName="r" values="3;1;3" dur="0.6s" repeatCount="indefinite" />
              </circle>
            </>
          ) : status === "processing" ? (
            <>
              <circle cx="80" cy="68" r="4" fill="#a3e635">
                <animate attributeName="opacity" values="1;0.3;1" dur="0.8s" repeatCount="indefinite" />
              </circle>
              <circle cx="120" cy="68" r="4" fill="#a3e635">
                <animate attributeName="opacity" values="0.3;1;0.3" dur="0.8s" repeatCount="indefinite" />
              </circle>
            </>
          ) : status === "success" ? (
            <>
              <path d="M74 66 L80 72 L90 60" stroke="#a3e635" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
              <path d="M110 66 L116 72 L126 60" stroke="#a3e635" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            </>
          ) : status === "error" ? (
            <>
              <line x1="72" y1="60" x2="88" y2="76" stroke="#ef4444" strokeWidth="4" strokeLinecap="round" />
              <line x1="88" y1="60" x2="72" y2="76" stroke="#ef4444" strokeWidth="4" strokeLinecap="round" />
              <line x1="112" y1="60" x2="128" y2="76" stroke="#ef4444" strokeWidth="4" strokeLinecap="round" />
              <line x1="128" y1="60" x2="112" y2="76" stroke="#ef4444" strokeWidth="4" strokeLinecap="round" />
            </>
          ) : (
            <>
              <circle cx="78" cy="68" r="9" fill="#1a1a2e" />
              <circle cx="78" cy="68" r="5" fill="#a3e635">
                <animate attributeName="cy" values="68;65;68;68;68" dur="4s" repeatCount="indefinite" />
              </circle>
              <circle cx="122" cy="68" r="9" fill="#1a1a2e" />
              <circle cx="122" cy="68" r="5" fill="#a3e635">
                <animate attributeName="cy" values="68;65;68;68;68" dur="4s" repeatCount="indefinite" />
              </circle>
            </>
          )}

          {/* Mouth */}
          {status === "thinking" ? (
            <circle cx="100" cy="84" r="5" fill="#a3e635">
              <animate attributeName="r" values="5;7;5" dur="0.8s" repeatCount="indefinite" />
            </circle>
          ) : status === "processing" ? (
            <path
              d="M 86 84 Q 100 92 114 84"
              stroke="#a3e635"
              strokeWidth="2.5"
              strokeLinecap="round"
              fill="none"
              className="animate-pulse"
            />
          ) : status === "success" ? (
            <path
              d="M 86 86 Q 100 96 114 86"
              stroke="#a3e635"
              strokeWidth="3"
              strokeLinecap="round"
              fill="none"
            />
          ) : status === "error" ? (
            <path
              d="M 88 82 L 112 94 M 112 82 L 88 94"
              stroke="#ef4444"
              strokeWidth="3"
              strokeLinecap="round"
            />
          ) : (
            <path
              d="M 84 84 Q 100 92 116 84"
              stroke="#a3e635"
              strokeWidth="2.5"
              strokeLinecap="round"
              fill="none"
              opacity={0.6}
            >
              <animate
                attributeName="d"
                values="M 84 84 Q 100 92 116 84;M 84 86 Q 100 90 116 86;M 84 84 Q 100 92 116 84"
                dur="3s"
                repeatCount="indefinite"
              />
            </path>
          )}

          {/* Antenna */}
          <line
            x1="100" y1="38" x2="100" y2="14"
            stroke="#a3e635"
            strokeWidth="2.5"
            strokeLinecap="round"
            opacity={0.5}
          />
          <circle cx="100" cy="14" r="6" fill="#a3e635">
            <animate attributeName="r" values="6;8;6" dur="2s" repeatCount="indefinite" />
            <animate attributeName="opacity" values="1;0.6;1" dur="2s" repeatCount="indefinite" />
          </circle>

          {/* Chest LED */}
          <circle cx="100" cy="112" r="5" fill="#a3e635">
            <animate attributeName="opacity" values="1;0.3;1" dur="2s" repeatCount="indefinite" />
          </circle>

          {/* Thinking/processing ring */}
          {(status === "thinking" || status === "processing") && (
            <circle cx="100" cy="100" r="72" stroke="#a3e635" strokeWidth="1.5" fill="none" opacity={0.3}>
              <animateTransform
                attributeName="transform"
                type="rotate"
                values="0 100 100;360 100 100"
                dur={status === "thinking" ? "3s" : "2s"}
                repeatCount="indefinite"
              />
            </circle>
          )}
        </svg>
      </div>
    );
  }

  return (
    <div
      className={`relative inline-flex items-center justify-center ${className}`}
      style={{ width: size, height: size }}
    >
      {/* Outer glow ring */}
      {showGlow && (
        <div
          className={`absolute inset-0 rounded-full blur-2xl transition-all duration-700 ${
            status === "thinking" || status === "processing"
              ? "bg-emerald-400/20 scale-110 animate-pulse"
              : status === "success"
              ? "bg-green-500/15 scale-105"
              : status === "error"
              ? "bg-red-500/15 scale-105"
              : "bg-emerald-500/10"
          }`}
        />
      )}

      {/* Inner glow pulse */}
      {showGlow && status === "idle" && (
        <div className="absolute inset-0 rounded-full bg-emerald-400/10 animate-ping" style={{ animationDuration: "3s" }} />
      )}

      {/* Status indicator ring */}
      {(status === "thinking" || status === "processing") && (
        <svg
          className="absolute inset-0 -rotate-90"
          width={size + 16}
          height={size + 16}
          viewBox="0 0 136 136"
          style={{ margin: -8 }}
        >
          <circle
            cx="68" cy="68" r="64"
            fill="none"
            stroke="#22c55e"
            strokeWidth="1.5"
            strokeDasharray="400"
            strokeDashoffset="400"
            opacity={0.3}
          >
            <animateTransform
              attributeName="transform"
              type="rotate"
              from="0 68 68"
              to="360 68 68"
              dur={status === "thinking" ? "3s" : "2s"}
              repeatCount="indefinite"
            />
            <animate
              attributeName="stroke-dashoffset"
              from="400"
              to="0"
              dur={status === "thinking" ? "3s" : "2s"}
              repeatCount="indefinite"
            />
          </circle>
        </svg>
      )}

      {/* Success checkmark overlay */}
      {status === "success" && (
        <div className="absolute -bottom-1 -right-1 z-10 size-6 rounded-full bg-emerald-500 flex items-center justify-center shadow-lg shadow-emerald-500/50">
          <svg className="size-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        </div>
      )}

      {/* Error badge overlay */}
      {status === "error" && (
        <div className="absolute -bottom-1 -right-1 z-10 size-6 rounded-full bg-red-500 flex items-center justify-center shadow-lg shadow-red-500/50">
          <svg className="size-3.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </div>
      )}

      <Lottie
        lottieRef={lottieRef}
        animationData={animationData}
        loop={status !== "success"}
        autoplay
        style={{ width: size, height: size }}
        rendererSettings={{ preserveAspectRatio: "xMidYMid slice" }}
      />
    </div>
  );
}
