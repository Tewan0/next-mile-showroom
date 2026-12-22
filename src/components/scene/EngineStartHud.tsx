"use client";

import React, { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX, Gauge } from "lucide-react";
import { EngineSoundController } from "@/lib/engineAudio";

interface EngineStartHudProps {
  /** 0 -> 1 opacity controlled by Beat 6 scroll progress */
  opacity: number;
  /** Target RPM driven by Beat 6 scroll story */
  targetRpm: number;
  reducedMotion: boolean;
  /** Render inline in document flow (used in reduced-motion chapter view) */
  inline?: boolean;
}

export function EngineStartHud({
  opacity,
  targetRpm,
  reducedMotion,
  inline = false,
}: EngineStartHudProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioRef = useRef<EngineSoundController | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [revBoostRpm, setRevBoostRpm] = useState(0);
  const [displayRpm, setDisplayRpm] = useState(820);
  const liveRpmRef = useRef(820);

  // Manage audio controller lifecycle
  useEffect(() => {
    audioRef.current = new EngineSoundController();
    return () => {
      audioRef.current?.dispose();
      audioRef.current = null;
    };
  }, []);

  // Mute audio automatically when user scrolls out of Beat 6
  useEffect(() => {
    if (opacity < 0.08 && soundEnabled) {
      audioRef.current?.setRpm(820, false);
    } else if (opacity >= 0.08 && soundEnabled) {
      audioRef.current?.setRpm(liveRpmRef.current, true);
    }
  }, [opacity, soundEnabled]);

  const handleToggleSound = async () => {
    const ctrl = audioRef.current;
    if (!ctrl) return;
    if (soundEnabled) {
      ctrl.mute();
      setSoundEnabled(false);
    } else {
      const ok = await ctrl.enableAndStart(Math.max(820, targetRpm));
      if (ok) {
        setSoundEnabled(true);
      }
    }
  };

  const handleTestRev = () => {
    if (reducedMotion) {
      setDisplayRpm(6400);
      setTimeout(() => setDisplayRpm(820), 900);
      return;
    }
    setRevBoostRpm(5800);
    audioRef.current?.triggerRevBurst();
    setTimeout(() => {
      setRevBoostRpm(0);
    }, 650);
  };

  // Real-time animated acoustic waveform + smooth RPM tracking
  useEffect(() => {
    if (opacity <= 0.02) return;
    let rafId = 0;
    let phase = 0;
    let frameTick = 0;

    const draw = () => {
      const combinedTarget = Math.min(
        7800,
        Math.max(targetRpm, 820) + revBoostRpm
      );
      const jitter = reducedMotion
        ? 0
        : Math.sin(phase * 1.9) * 18 + Math.cos(phase * 4.3) * 9;
      liveRpmRef.current +=
        (combinedTarget + jitter - liveRpmRef.current) *
        (reducedMotion ? 1 : 0.14);

      if (soundEnabled) {
        audioRef.current?.setRpm(liveRpmRef.current, opacity > 0.1);
      }

      frameTick++;
      if (frameTick % 3 === 0) {
        setDisplayRpm(Math.round(liveRpmRef.current));
      }

      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext("2d");
        if (ctx) {
          const w = canvas.width;
          const h = canvas.height;
          ctx.clearRect(0, 0, w, h);

          // Center baseline hairline
          ctx.strokeStyle = "rgba(243, 241, 236, 0.12)";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(0, h / 2);
          ctx.lineTo(w, h / 2);
          ctx.stroke();

          const normRpm = Math.min(1, liveRpmRef.current / 7600);
          const amp = (h * 0.12 + normRpm * h * 0.34) * (reducedMotion ? 0.5 : 1);
          const freq = 0.032 + normRpm * 0.068;

          // Secondary harmonic titanium trace
          ctx.strokeStyle = "rgba(158, 163, 173, 0.45)";
          ctx.lineWidth = 1.25;
          ctx.beginPath();
          for (let x = 0; x <= w; x += 3) {
            const envelope = Math.sin((x / w) * Math.PI);
            const y =
              h / 2 +
              Math.sin(x * freq * 1.5 - phase * 1.6) * amp * 0.55 * envelope;
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();

          // Primary engine acoustic wave (warm white shifting to tail-light red near redline)
          ctx.strokeStyle =
            liveRpmRef.current > 5600
              ? "rgba(217, 30, 42, 0.95)"
              : "rgba(243, 241, 236, 0.92)";
          ctx.lineWidth = 1.75;
          ctx.beginPath();
          for (let x = 0; x <= w; x += 2) {
            const envelope = Math.sin((x / w) * Math.PI);
            const harmonic1 = Math.sin(x * freq - phase * 2.4);
            const harmonic2 = Math.sin(x * freq * 2.7 + phase * 1.7) * 0.35;
            const harmonic3 = Math.cos(x * freq * 0.6 - phase) * 0.25;
            const y =
              h / 2 + (harmonic1 + harmonic2 + harmonic3) * amp * 0.72 * envelope;
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
      }

      if (!reducedMotion) {
        phase += 0.09 + (liveRpmRef.current / 7600) * 0.22;
        rafId = requestAnimationFrame(draw);
      }
    };

    draw();
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [opacity, targetRpm, revBoostRpm, reducedMotion, soundEnabled]);

  if (opacity <= 0.01) return null;

  // Tachometer arc math (220 deg sweep from -200 deg to +20 deg)
  const maxRpm = 8000;
  const clampedRpm = Math.max(0, Math.min(maxRpm, displayRpm));
  const rpmRatio = clampedRpm / maxRpm;
  const needleAngleDeg = -130 + rpmRatio * 260;

  return (
    <div
      style={{ opacity }}
      className={
        inline
          ? "pointer-events-auto relative z-30 w-full max-w-2xl border border-[#F3F1EC]/14 bg-[#080808]/88 p-4 md:p-5"
          : "pointer-events-auto absolute inset-x-4 bottom-20 z-30 mx-auto max-w-2xl border border-[#F3F1EC]/14 bg-[#080808]/88 p-4 md:bottom-10 md:right-10 md:left-auto md:mx-0 md:w-[460px] md:p-5"
      }
    >
      <div className="flex items-start justify-between gap-4 border-b border-[#F3F1EC]/10 pb-3">
        <div>
          <div className="flex items-center gap-2 text-xs text-[#9EA3AD]">
            <span className="h-1.5 w-1.5 bg-[#D91E2A]" />
            <span>บันทึกทดสอบสตาร์ทเครื่องยนต์</span>
          </div>
          <p className="mt-0.5 text-sm font-medium text-[#F3F1EC]">
            กำลังอัดสมบูรณ์ • แรงดันน้ำมันเครื่องปกติ
          </p>
        </div>

        {/* Muted-by-default Sound Toggle */}
        <button
          type="button"
          onClick={handleToggleSound}
          aria-pressed={soundEnabled}
          className={`inline-flex items-center gap-1.5 border px-3 py-1.5 text-xs transition-colors cursor-pointer ${
            soundEnabled
              ? "border-[#D91E2A] bg-[#D91E2A]/18 text-[#F3F1EC]"
              : "border-[#F3F1EC]/20 bg-[#101013] text-[#9EA3AD] hover:border-[#F3F1EC]/45 hover:text-[#F3F1EC]"
          }`}
        >
          {soundEnabled ? (
            <>
              <Volume2 className="h-3.5 w-3.5 text-[#D91E2A]" />
              <span>ปิดเสียง</span>
            </>
          ) : (
            <>
              <VolumeX className="h-3.5 w-3.5" />
              <span>เปิดเสียงเครื่อง</span>
            </>
          )}
        </button>
      </div>

      <div className="mt-4 grid grid-cols-[126px_1fr] items-center gap-4 sm:grid-cols-[144px_1fr]">
        {/* Precision SVG Tachometer Dial */}
        <div className="relative flex flex-col items-center justify-center">
          <svg
            viewBox="0 0 160 132"
            className="h-[112px] w-[132px] overflow-visible"
            aria-label={`รอบเครื่องยนต์ ${displayRpm} รอบต่อนาที`}
          >
            {/* Outer subtle arc */}
            <path
              d="M 24 112 A 64 64 0 1 1 136 112"
              fill="none"
              stroke="rgba(243,241,236,0.14)"
              strokeWidth="2"
            />
            {/* Redline segment (6,800 - 8,000 RPM) */}
            <path
              d="M 134 52 A 64 64 0 0 1 136 112"
              fill="none"
              stroke="#D91E2A"
              strokeWidth="3"
            />

            {/* Tick marks 0..8 */}
            {Array.from({ length: 9 }).map((_, idx) => {
              const deg = -220 + (idx / 8) * 260;
              const rad = (deg * Math.PI) / 180;
              const x1 = 80 + Math.cos(rad) * 54;
              const y1 = 76 + Math.sin(rad) * 54;
              const x2 = 80 + Math.cos(rad) * 63;
              const y2 = 76 + Math.sin(rad) * 63;
              const isRed = idx >= 7;
              return (
                <line
                  key={idx}
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={isRed ? "#D91E2A" : "rgba(243,241,236,0.55)"}
                  strokeWidth={isRed ? 2 : 1.2}
                />
              );
            })}

            {/* Sweeping Needle */}
            <g transform={`translate(80, 76) rotate(${needleAngleDeg})`}>
              <line
                x1="0"
                y1="8"
                x2="0"
                y2="-52"
                stroke="#D91E2A"
                strokeWidth="2"
                strokeLinecap="square"
              />
              <circle cx="0" cy="0" r="4.5" fill="#F3F1EC" />
            </g>
          </svg>

          <div className="-mt-5 text-center">
            <div className="tabular-spec text-lg font-semibold text-[#F3F1EC] leading-none">
              {displayRpm.toLocaleString("th-TH")}
            </div>
            <div className="mt-1 text-[11px] text-[#9EA3AD]">รอบ/นาที</div>
          </div>
        </div>

        {/* Acoustic Engine Waveform + Test Rev Trigger */}
        <div className="flex flex-col gap-2.5">
          <div className="flex items-center justify-between text-xs text-[#9EA3AD]">
            <span>คลื่นเสียงเครื่องยนต์แบบเรียลไทม์</span>
            <span className="tabular-spec text-[#F3F1EC]">
              {clampedRpm > 1200 ? "เร่งรอบทดสอบ" : "เดินเบานิ่ง"}
            </span>
          </div>

          <canvas
            ref={canvasRef}
            width={280}
            height={68}
            className="h-[64px] w-full border border-[#F3F1EC]/10 bg-[#0B0C0E]"
          />

          <div className="flex items-center justify-between gap-2 pt-0.5">
            <span className="text-[11px] text-[#9EA3AD]">
              {soundEnabled ? "เปิดเสียงแล้ว (Web Audio)" : "ปิดเสียงเป็นค่าเริ่มต้น"}
            </span>
            <button
              type="button"
              onClick={handleTestRev}
              className="inline-flex items-center gap-1.5 border border-[#F3F1EC]/20 px-2.5 py-1 text-xs text-[#F3F1EC] transition-colors hover:border-[#D91E2A] hover:text-[#F3F1EC] cursor-pointer"
            >
              <Gauge className="h-3.5 w-3.5 text-[#D91E2A]" />
              <span>ทดสอบเร่งรอบ</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
