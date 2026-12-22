"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowDownRight, ChevronDown, Eye, ShieldCheck } from "lucide-react";
import {
  STORY_ANNOTATIONS_CAR,
  STORY_ANNOTATIONS_MOTO,
  StoryAnnotation,
} from "@/data/sampleData";
import { MagneticButton } from "@/components/MagneticButton";
import { EngineStartHud } from "./EngineStartHud";
import {
  STORY_ASSETS,
  STORY_BEATS,
  evaluateStoryState,
  EvaluatedStoryState,
} from "./storyBeats";

interface HudSnapshot {
  activeBeatIndex: number;
  progress: number;
  heroOverlayOpacity: number;
  carAnnotationsOpacity: number;
  carAnnotationStagger: number;
  motoAnnotationsOpacity: number;
  motoAnnotationStagger: number;
  engineHudOpacity: number;
  engineRpm: number;
  lightWipeProgress: number;
}

interface CalloutSlot {
  /** Center X% of callout plate inside the 16:9 stage */
  x: number;
  /** Y% of callout plate inside the 16:9 stage */
  y: number;
  /** Whether the plate sits above or below the vehicle silhouette */
  placement: "top" | "bottom";
  /** Y% edge where the 1px titanium leader line meets the plate border */
  attachY: number;
}

/**
 * Dedicated zero-overlap, zero-crossing architectural perimeter slots within the 16:9 stage.
 * - Top-left (x: 0..42%, y: 0..26%) stays clear for the Beat editorial header.
 * - Far-right (x: 92..100%) stays clear for the minimal film progress rail.
 * - Vehicle X-Ray silhouettes remain completely unobstructed in the middle band.
 */
const CAR_CALLOUT_SLOTS: Record<string, CalloutSlot> = {
  body_panels: { x: 56, y: 15, placement: "top", attachY: 20.8 },
  interior: { x: 80, y: 15, placement: "top", attachY: 20.8 },
  engine: { x: 18, y: 86.5, placement: "bottom", attachY: 80.5 },
  suspension: { x: 50, y: 86.5, placement: "bottom", attachY: 80.5 },
  wheels: { x: 81, y: 86.5, placement: "bottom", attachY: 80.5 },
};

const MOTO_CALLOUT_SLOTS: Record<string, CalloutSlot> = {
  frame: { x: 68, y: 15, placement: "top", attachY: 20.8 },
  engine: { x: 32, y: 86.5, placement: "bottom", attachY: 80.5 },
  suspension: { x: 72, y: 86.5, placement: "bottom", attachY: 80.5 },
};

const INITIAL_STATE = evaluateStoryState(0);

function detectCompactViewport(): boolean {
  if (typeof window === "undefined") return false;
  return (
    window.innerWidth < 820 ||
    (window.matchMedia?.("(pointer: coarse)")?.matches ?? false)
  );
}

/** Builds a clean 1px architectural elbow path in 0..100 stage coordinates */
function buildLeaderPath(
  ax: number,
  ay: number,
  slot: CalloutSlot
): string {
  const dx = slot.x - ax;
  const dy = slot.attachY - ay;
  const kneeOffset = Math.min(Math.abs(dx) * 0.65, Math.abs(dy) * 0.45, 7);
  const kneeX = ax + Math.sign(dx || 1) * kneeOffset;
  const kneeY = ay + Math.sign(dy || 1) * kneeOffset;
  return `M ${ax} ${ay} L ${kneeX} ${kneeY} L ${slot.x} ${kneeY} L ${slot.x} ${slot.attachY}`;
}

export function HeroStorySection() {
  const triggerRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const storyRef = useRef<EvaluatedStoryState>(INITIAL_STATE);
  const scrollTriggerInstanceRef = useRef<ScrollTrigger | null>(null);

  // Smooth pointer parallax refs (zero React re-renders on pointermove)
  const pointerTargetRef = useRef({ x: 0, y: 0 });
  const pointerCurrentRef = useRef({ x: 0, y: 0 });

  // Direct DOM refs for 60fps scroll & rAF choreography
  const heroLayerRef = useRef<HTMLDivElement | null>(null);
  const heroTitleParallaxRef = useRef<HTMLDivElement | null>(null);
  const heroCarParallaxRef = useRef<HTMLDivElement | null>(null);
  const heroMotoParallaxRef = useRef<HTMLDivElement | null>(null);

  const carStageLayerRef = useRef<HTMLDivElement | null>(null);
  const carMotionRef = useRef<HTMLDivElement | null>(null);
  const carExteriorImgRef = useRef<HTMLImageElement | null>(null);
  const carVignetteRef = useRef<HTMLDivElement | null>(null);
  const carFlaresRef = useRef<HTMLDivElement | null>(null);
  const carLightbarRef = useRef<HTMLDivElement | null>(null);
  const carXrayWrapRef = useRef<HTMLDivElement | null>(null);
  const carScanBladeRef = useRef<HTMLDivElement | null>(null);
  const carScanTrailRef = useRef<HTMLDivElement | null>(null);

  const engineLayerRef = useRef<HTMLDivElement | null>(null);
  const enginePhotoWrapRef = useRef<HTMLDivElement | null>(null);
  const engineSweepGlowRef = useRef<HTMLDivElement | null>(null);
  const engineHeatGlowRef = useRef<HTMLDivElement | null>(null);

  const motoLayerRef = useRef<HTMLDivElement | null>(null);
  const motoMotionRef = useRef<HTMLDivElement | null>(null);
  const motoXrayWrapRef = useRef<HTMLDivElement | null>(null);
  const motoScanBladeRef = useRef<HTMLDivElement | null>(null);

  const lightWipeLayerRef = useRef<HTMLDivElement | null>(null);
  const lightWipeCurtainRef = useRef<HTMLDivElement | null>(null);
  const lightWipeHaloRef = useRef<HTMLDivElement | null>(null);
  const lightWipeCoreRef = useRef<HTMLDivElement | null>(null);
  const progressFillRef = useRef<HTMLDivElement | null>(null);

  const [isMobile, setIsMobile] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [hoveredAnnotationId, setHoveredAnnotationId] = useState<string | null>(
    null
  );
  const [reducedMotoXray, setReducedMotoXray] = useState(true);

  const [hud, setHud] = useState<HudSnapshot>({
    activeBeatIndex: 0,
    progress: 0,
    heroOverlayOpacity: 1,
    carAnnotationsOpacity: 0,
    carAnnotationStagger: 0,
    motoAnnotationsOpacity: 0,
    motoAnnotationStagger: 0,
    engineHudOpacity: 0,
    engineRpm: 0,
    lightWipeProgress: 0,
  });

  // Detect compact viewport & prefers-reduced-motion
  useEffect(() => {
    setIsMobile(detectCompactViewport());

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onMqChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onMqChange);

    const onResize = () => setIsMobile(detectCompactViewport());
    window.addEventListener("resize", onResize, { passive: true });

    return () => {
      mq.removeEventListener("change", onMqChange);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  /** Apply all continuous visual plate transforms directly to DOM at 60fps */
  const applyVisualDomState = useCallback((s: EvaluatedStoryState) => {
    if (progressFillRef.current) {
      progressFillRef.current.style.transform = `scaleX(${s.progress})`;
    }

    // Beat 0: Multi-Plane Hero Layer
    if (heroLayerRef.current) {
      heroLayerRef.current.style.opacity = `${s.heroSceneOpacity}`;
      heroLayerRef.current.style.visibility =
        s.heroSceneOpacity > 0.004 ? "visible" : "hidden";
    }

    // Unified Beats 1, 2, 3, 4 & 7A: BMW M340i Stage (car-m340i.jpg <-> m340i-xray.jpg)
    if (carStageLayerRef.current) {
      carStageLayerRef.current.style.opacity = `${s.carStageOpacity}`;
      carStageLayerRef.current.style.visibility =
        s.carStageOpacity > 0.004 ? "visible" : "hidden";
    }
    if (carMotionRef.current) {
      const originX = s.carZoomToEngine > 0.01 ? "42%" : "50%";
      const originY = s.carZoomToEngine > 0.01 ? "44%" : "50%";
      carMotionRef.current.style.transformOrigin = `${originX} ${originY}`;
      carMotionRef.current.style.transform = `translate3d(${s.carPanX.toFixed(3)}%, 0, 0) scale(${s.carScale.toFixed(4)})`;
    }
    if (carExteriorImgRef.current) {
      const contrast = 1.15 - (s.carBrightness - 0.24) * 0.14;
      carExteriorImgRef.current.style.filter = `brightness(${s.carBrightness.toFixed(3)}) contrast(${contrast.toFixed(3)})`;
    }
    if (carVignetteRef.current) {
      carVignetteRef.current.style.opacity = `${s.carVignetteOpacity}`;
    }
    if (carFlaresRef.current) {
      carFlaresRef.current.style.opacity = `${s.headlightIntensity}`;
    }
    if (carLightbarRef.current) {
      carLightbarRef.current.style.opacity = `${s.lightbarIntensity}`;
      carLightbarRef.current.style.left = `${s.lightbarPct.toFixed(2)}%`;
    }
    if (carXrayWrapRef.current) {
      // Sweeps LEFT -> RIGHT (0% -> 100%) on left-facing BMW M340i (nose-to-tail)
      const clipRight = Math.max(0, Math.min(100, 100 - s.carScanX));
      carXrayWrapRef.current.style.clipPath = `inset(0 ${clipRight.toFixed(2)}% 0 0)`;
    }
    if (carScanBladeRef.current) {
      carScanBladeRef.current.style.opacity = `${s.carScanIntensity}`;
      carScanBladeRef.current.style.left = `${s.carScanX.toFixed(2)}%`;
    }
    if (carScanTrailRef.current) {
      // Trail follows behind moving scan front (to left on forward L->R, to right on reverse R->L)
      if (s.carScanDirection === 1) {
        carScanTrailRef.current.style.left = "auto";
        carScanTrailRef.current.style.right = "0px";
        carScanTrailRef.current.style.background =
          "linear-gradient(270deg, rgba(217,30,42,0.52) 0%, rgba(217,30,42,0.14) 48%, transparent 100%)";
      } else {
        carScanTrailRef.current.style.right = "auto";
        carScanTrailRef.current.style.left = "0px";
        carScanTrailRef.current.style.background =
          "linear-gradient(90deg, rgba(217,30,42,0.52) 0%, rgba(217,30,42,0.14) 48%, transparent 100%)";
      }
    }

    // Beats 5 & 6: Macro Engine Bay
    if (engineLayerRef.current) {
      engineLayerRef.current.style.opacity = `${s.engineSceneOpacity}`;
      engineLayerRef.current.style.visibility =
        s.engineSceneOpacity > 0.004 ? "visible" : "hidden";
    }
    if (engineSweepGlowRef.current) {
      engineSweepGlowRef.current.style.opacity = `${s.engineLightPulse * 0.72}`;
      engineSweepGlowRef.current.style.background = `radial-gradient(ellipse 42% 58% at ${s.engineLightSweepPct.toFixed(1)}% 44%, rgba(243,241,236,0.22) 0%, rgba(158,163,173,0.08) 42%, transparent 72%)`;
    }
    if (engineHeatGlowRef.current) {
      const heatAlpha =
        Math.max(0, (s.engineRpm - 1800) / 5600) * s.engineHudOpacity * 0.36;
      engineHeatGlowRef.current.style.opacity = `${heatAlpha.toFixed(3)}`;
    }

    // Beat 7: Ducati Panigale V4 S Exterior -> X-Ray Cutaway (sweeps RIGHT -> LEFT nose-to-tail)
    if (motoLayerRef.current) {
      motoLayerRef.current.style.opacity = `${s.motoSceneOpacity}`;
      motoLayerRef.current.style.visibility =
        s.motoSceneOpacity > 0.004 ? "visible" : "hidden";
    }
    if (motoMotionRef.current) {
      motoMotionRef.current.style.transform = `translate3d(${s.motoEnterOffsetX.toFixed(3)}%, 0, 0) scale(${s.motoScale.toFixed(4)})`;
    }
    if (motoXrayWrapRef.current) {
      const clipLeft = Math.max(0, Math.min(100, s.motoScanX));
      motoXrayWrapRef.current.style.clipPath = `inset(0 0 0 ${clipLeft.toFixed(2)}%)`;
    }
    if (motoScanBladeRef.current) {
      motoScanBladeRef.current.style.opacity = `${s.motoScanIntensity}`;
      motoScanBladeRef.current.style.left = `${s.motoScanX.toFixed(2)}%`;
    }

    // Beat 8: Silver-White Cinematic Light Wipe Curtain
    if (lightWipeLayerRef.current) {
      lightWipeLayerRef.current.style.visibility =
        s.lightWipeProgress > 0.003 ? "visible" : "hidden";
    }
    if (lightWipeCurtainRef.current) {
      lightWipeCurtainRef.current.style.transform = `translate3d(${((1 - s.lightWipeProgress) * 100).toFixed(3)}%, 0, 0)`;
    }
    const bladeOpacity = Math.sin(s.lightWipeProgress * Math.PI);
    const bladeLeft = `${((1 - s.lightWipeProgress) * 100).toFixed(3)}%`;
    if (lightWipeHaloRef.current) {
      lightWipeHaloRef.current.style.left = bladeLeft;
      lightWipeHaloRef.current.style.opacity = `${bladeOpacity.toFixed(3)}`;
    }
    if (lightWipeCoreRef.current) {
      lightWipeCoreRef.current.style.left = bladeLeft;
      lightWipeCoreRef.current.style.opacity = `${bladeOpacity.toFixed(3)}`;
    }
  }, []);

  const syncStateFromProgress = useCallback(
    (p: number) => {
      const evaluated = evaluateStoryState(p);
      storyRef.current = evaluated;
      applyVisualDomState(evaluated);

      setHud((prev) => {
        const next: HudSnapshot = {
          activeBeatIndex: evaluated.activeBeatIndex,
          progress: Math.round(evaluated.progress * 200) / 200,
          heroOverlayOpacity:
            Math.round(evaluated.heroOverlayOpacity * 50) / 50,
          carAnnotationsOpacity:
            Math.round(evaluated.carAnnotationsOpacity * 40) / 40,
          carAnnotationStagger:
            Math.round(evaluated.carAnnotationStagger * 25) / 25,
          motoAnnotationsOpacity:
            Math.round(evaluated.motoAnnotationsOpacity * 40) / 40,
          motoAnnotationStagger:
            Math.round(evaluated.motoAnnotationStagger * 25) / 25,
          engineHudOpacity: Math.round(evaluated.engineHudOpacity * 40) / 40,
          engineRpm: Math.round(evaluated.engineRpm / 25) * 25,
          lightWipeProgress: Math.round(evaluated.lightWipeProgress * 100) / 100,
        };
        if (
          prev.activeBeatIndex === next.activeBeatIndex &&
          prev.heroOverlayOpacity === next.heroOverlayOpacity &&
          prev.carAnnotationsOpacity === next.carAnnotationsOpacity &&
          prev.carAnnotationStagger === next.carAnnotationStagger &&
          prev.motoAnnotationsOpacity === next.motoAnnotationsOpacity &&
          prev.motoAnnotationStagger === next.motoAnnotationStagger &&
          prev.engineHudOpacity === next.engineHudOpacity &&
          prev.engineRpm === next.engineRpm &&
          prev.lightWipeProgress === next.lightWipeProgress &&
          Math.abs(prev.progress - next.progress) < 0.01
        ) {
          return prev;
        }
        return next;
      });
    },
    [applyVisualDomState]
  );

  // Initialize DOM visual state on mount
  useEffect(() => {
    if (!reducedMotion) {
      applyVisualDomState(storyRef.current);
    }
  }, [reducedMotion, applyVisualDomState]);

  // GSAP ScrollTrigger — One Continuous Pinned 8-Beat Cinematic Sequence
  useEffect(() => {
    if (reducedMotion) return;
    const triggerEl = triggerRef.current;
    const stageEl = stageRef.current;
    if (!triggerEl || !stageEl) return;

    gsap.registerPlugin(ScrollTrigger);

    const st = ScrollTrigger.create({
      trigger: triggerEl,
      pin: stageEl,
      start: "top top",
      end: isMobile ? "+=440%" : "+=580%",
      scrub: 0.5,
      anticipatePin: 1,
      invalidateOnRefresh: true,
      onUpdate: (self) => {
        syncStateFromProgress(self.progress);
      },
    });

    scrollTriggerInstanceRef.current = st;

    return () => {
      st.kill();
      scrollTriggerInstanceRef.current = null;
    };
  }, [reducedMotion, isMobile, syncStateFromProgress]);

  // Smooth rAF loop for Hero 3-Plane Pointer 3D Parallax + Beat 6 Engine Micro-Vibration
  useEffect(() => {
    if (reducedMotion) return;
    let rafId = 0;
    let vibPhase = 0;

    const tick = () => {
      const s = storyRef.current;

      // 1. Hero 3-Plane Perspective Parallax:
      //    Plane A (z-20): Giant Thai Title drifts opposite cursor
      //    Plane B (z-30): BMW M340i Cutout shifts gently in mid-foreground
      //    Plane C (z-35): Ducati Panigale V4 S Cutout shifts slightly more in closest foreground
      if (s.heroSceneOpacity > 0.01) {
        const influence = isMobile ? 0 : s.pointerInfluence;
        const tx = pointerTargetRef.current.x * influence;
        const ty = pointerTargetRef.current.y * influence;
        pointerCurrentRef.current.x += (tx - pointerCurrentRef.current.x) * 0.08;
        pointerCurrentRef.current.y += (ty - pointerCurrentRef.current.y) * 0.08;

        const px = pointerCurrentRef.current.x;
        const py = pointerCurrentRef.current.y;

        if (heroTitleParallaxRef.current) {
          const titleLift = (1 - s.heroOverlayOpacity) * -28;
          heroTitleParallaxRef.current.style.transform = `translate3d(${(px * -16).toFixed(2)}px, ${(py * -6.5 + titleLift).toFixed(2)}px, 0)`;
        }
        if (heroCarParallaxRef.current) {
          heroCarParallaxRef.current.style.transform = `perspective(1200px) translate3d(${(px * 8.5).toFixed(2)}px, ${(py * 3.5).toFixed(2)}px, 0) rotateY(${(px * 1.15).toFixed(3)}deg) rotateX(${(py * -0.65).toFixed(3)}deg) scale(${s.heroScale.toFixed(4)})`;
        }
        if (heroMotoParallaxRef.current) {
          heroMotoParallaxRef.current.style.transform = `perspective(1200px) translate3d(calc(${s.heroMotoExitX.toFixed(2)}% + ${(px * 15).toFixed(2)}px), ${(py * 5.5).toFixed(2)}px, 0) rotateY(${(px * 1.55).toFixed(3)}deg) rotateX(${(py * -0.85).toFixed(3)}deg) scale(${(s.heroScale * 1.01).toFixed(4)})`;
        }
      }

      // 2. Beat 5-6 Engine Bay Scale + Realistic Mechanical Micro-Vibration synced to RPM
      if (s.engineSceneOpacity > 0.01 && enginePhotoWrapRef.current) {
        let vx = 0;
        let vy = 0;
        if (s.engineVibration > 0.02) {
          const rpmNorm = Math.min(1, s.engineRpm / 7400);
          vibPhase += 0.48 + rpmNorm * 0.95;
          const amp =
            (isMobile ? 0.55 : 0.95) * (0.35 + rpmNorm * 1.15) * s.engineVibration;
          vx = Math.sin(vibPhase * 2.1) * amp * 0.7;
          vy = Math.cos(vibPhase * 2.9) * amp;
        }
        enginePhotoWrapRef.current.style.transform = `translate3d(${vx.toFixed(2)}px, ${vy.toFixed(2)}px, 0) scale(${s.engineScale.toFixed(4)})`;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [reducedMotion, isMobile]);

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (reducedMotion || isMobile) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      pointerTargetRef.current.x = Math.max(-1, Math.min(1, nx));
      pointerTargetRef.current.y = Math.max(-1, Math.min(1, ny));
    },
    [reducedMotion, isMobile]
  );

  const handlePointerLeave = useCallback(() => {
    pointerTargetRef.current.x = 0;
    pointerTargetRef.current.y = 0;
  }, []);

  const jumpToBeat = (beatIndex: number) => {
    const beat = STORY_BEATS[beatIndex];
    if (!beat) return;
    if (reducedMotion) {
      syncStateFromProgress(beat.canonicalProgress);
      return;
    }
    const st = scrollTriggerInstanceRef.current;
    if (st) {
      const targetScroll =
        st.start + (st.end - st.start) * beat.canonicalProgress;
      window.scrollTo({ top: targetScroll, behavior: "smooth" });
    }
  };

  const activeBeat = STORY_BEATS[hud.activeBeatIndex] ?? STORY_BEATS[0];

  // Desktop Precision 1px Leader-Line Blueprint Annotations
  const renderDesktopBlueprintAnnotations = (
    annotations: StoryAnnotation[],
    slots: Record<string, CalloutSlot>,
    containerOpacity: number,
    staggerProgress: number
  ) => (
    <div
      style={{ opacity: containerOpacity }}
      className="pointer-events-none absolute inset-0 z-30 hidden md:block"
    >
      {/* Crisp 1px Titanium Architectural SVG Leader Lines */}
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
      >
        {annotations.map((ann, idx) => {
          const slot = slots[ann.partKey];
          if (!slot) return null;
          const [ax, ay] = ann.anchor2D;
          const itemOpacity = Math.max(
            0,
            Math.min(1, staggerProgress * annotations.length - idx * 0.55)
          );
          const isHovered = hoveredAnnotationId === ann.id;
          const d = buildLeaderPath(ax, ay, slot);
          return (
            <path
              key={`${ann.id}-line`}
              d={d}
              fill="none"
              stroke={
                isHovered
                  ? "rgba(217, 30, 42, 0.95)"
                  : "rgba(243, 241, 236, 0.36)"
              }
              strokeWidth={isHovered ? "1.4" : "1"}
              vectorEffect="non-scaling-stroke"
              style={{ opacity: itemOpacity }}
            />
          );
        })}
      </svg>

      {/* Exact Anatomical Target Reticles locked to anchor2D */}
      {annotations.map((ann, idx) => {
        const [ax, ay] = ann.anchor2D;
        const itemOpacity = Math.max(
          0,
          Math.min(1, staggerProgress * annotations.length - idx * 0.55)
        );
        const isHovered = hoveredAnnotationId === ann.id;
        return (
          <div
            key={`${ann.id}-pin`}
            onMouseEnter={() => setHoveredAnnotationId(ann.id)}
            onMouseLeave={() => setHoveredAnnotationId(null)}
            style={{
              left: `${ax}%`,
              top: `${ay}%`,
              opacity: itemOpacity,
            }}
            className="pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2 cursor-default"
          >
            <span className="relative flex h-6 w-6 items-center justify-center">
              <span
                className={`absolute inset-0 border transition-all duration-300 ${
                  isHovered
                    ? "scale-125 border-[#D91E2A] bg-[#D91E2A]/18 shadow-[0_0_16px_rgba(217,30,42,0.6)]"
                    : "border-[#D91E2A]/70 bg-[#080808]/45"
                }`}
              />
              <span className="h-1.5 w-1.5 bg-[#D91E2A] shadow-[0_0_10px_#D91E2A]" />
            </span>
          </div>
        );
      })}

      {/* Non-Overlapping Perimeter Readout Plates */}
      {annotations.map((ann, idx) => {
        const slot = slots[ann.partKey];
        if (!slot) return null;
        const itemOpacity = Math.max(
          0,
          Math.min(1, staggerProgress * annotations.length - idx * 0.55)
        );
        const isHovered = hoveredAnnotationId === ann.id;
        return (
          <div
            key={`${ann.id}-plate`}
            onMouseEnter={() => setHoveredAnnotationId(ann.id)}
            onMouseLeave={() => setHoveredAnnotationId(null)}
            style={{
              left: `${slot.x}%`,
              top: `${slot.y}%`,
              opacity: itemOpacity,
            }}
            className="pointer-events-auto absolute -translate-x-1/2 -translate-y-1/2"
          >
            <div
              className={`w-[180px] border-l bg-[#080808]/92 px-2.5 py-2 text-left transition-colors duration-200 lg:w-[216px] lg:px-3 xl:w-[238px] ${
                isHovered
                  ? "border-l-2 border-[#D91E2A] ring-1 ring-[#D91E2A]/35"
                  : "border-[#D91E2A]/90 ring-1 ring-[#F3F1EC]/10"
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-[11px]">
                <span className="font-medium text-[#F3F1EC]">{ann.label}</span>
                <span className="tabular-spec shrink-0 text-[#D91E2A]">
                  {ann.status}
                </span>
              </div>
              <div className="tabular-spec mt-0.5 text-xs font-medium text-[#F3F1EC]/95">
                {ann.metric}
              </div>
              <p className="mt-0.5 text-[11px] leading-[1.45] text-[#9EA3AD]">
                {ann.detail}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );

  // Mobile Numbered Target Reticles locked to anchor2D inside 16:9 stage
  const renderMobilePinReticles = (
    annotations: StoryAnnotation[],
    opacity: number
  ) => (
    <div
      style={{ opacity }}
      className="pointer-events-none absolute inset-0 z-30 md:hidden"
    >
      {annotations.map((ann, idx) => {
        const [ax, ay] = ann.anchor2D;
        return (
          <div
            key={`${ann.id}-mpin`}
            style={{ left: `${ax}%`, top: `${ay}%` }}
            className="absolute -translate-x-1/2 -translate-y-1/2"
          >
            <span className="flex h-5 w-5 items-center justify-center border border-[#D91E2A] bg-[#080808]/92 text-[10px] font-semibold text-[#F3F1EC] shadow-[0_0_12px_rgba(217,30,42,0.55)]">
              {idx + 1}
            </span>
          </div>
        );
      })}
    </div>
  );

  // -------------------------------------------------------------------------
  // REDUCED-MOTION CALM INTERACTIVE CHAPTER VIEWER (NO PINNED SCROLL-JACKING)
  // -------------------------------------------------------------------------
  if (reducedMotion) {
    const activeBeatIdx = hud.activeBeatIndex;
    const isHeroBeat = activeBeatIdx === 0;
    const isAwakenOrOrbit = activeBeatIdx === 1 || activeBeatIdx === 2;
    const isCarScanBeat = activeBeatIdx === 3;
    const isCarAnnotBeat = activeBeatIdx === 4;
    const isEngineBeat = activeBeatIdx === 5 || activeBeatIdx === 6;
    const isMotoBeat = activeBeatIdx === 7;
    const isShowroomBridge = activeBeatIdx === 8;

    return (
      <section
        id="hero"
        className="relative min-h-[100dvh] w-full bg-[#080808] pt-20 pb-24 md:pb-16"
      >
        <div
          id="story"
          className="relative mx-auto flex max-w-[1440px] flex-col gap-6 px-5 md:px-10"
        >
          {/* Quiet reduced-motion status bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#9EA3AD]">
            <span className="flex items-center gap-2">
              <ShieldCheck className="h-3.5 w-3.5 text-[#D91E2A]" />
              <span>รถยนต์และบิ๊กไบค์มือสองคัดสภาพ • ตรวจโปร่งใส 210 จุด</span>
            </span>
            <span>โหมดลดการเคลื่อนไหวตามการตั้งค่าอุปกรณ์</span>
          </div>

          {/* 16:9 Studio Visual Stage for Active Chapter */}
          <div className="relative aspect-video w-full overflow-hidden border border-[#F3F1EC]/12 bg-[#080808]">
            {(isHeroBeat || isShowroomBridge) && (
              <div className="relative h-full w-full overflow-hidden bg-[#080808]">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      "radial-gradient(ellipse 76% 48% at 50% 62%, rgba(255,255,255,0.045) 0%, #080808 74%)",
                  }}
                />
                {/* Giant Thai Headline tucked behind real vehicle cutouts */}
                <div className="pointer-events-none absolute inset-x-0 top-[15%] z-10 flex justify-center px-4 text-center">
                  <h1 className="thai-display text-[clamp(1.9rem,6.8vw,6.4rem)] font-semibold tracking-normal text-[#F3F1EC]/92">
                    ไมล์ต่อไป เป็นของคุณ
                  </h1>
                </div>
                {/* BMW M340i Cutout (left-center) */}
                <img
                  src={STORY_ASSETS.heroCarCutout}
                  alt="BMW M340i สีเทา Mineral Grey ในสตูดิโอ NEXT MILE"
                  className="pointer-events-none absolute bottom-[4%] left-[2%] z-20 w-[72%] object-contain"
                />
                {/* Ducati Panigale V4 S Cutout (foreground-right, parallel 3/4 formation) */}
                <img
                  src={STORY_ASSETS.heroMotoCutout}
                  alt="Ducati Panigale V4 S สีดำด้าน ในสตูดิโอ NEXT MILE"
                  className="pointer-events-none absolute right-[2%] bottom-[2%] z-30 w-[50%] -scale-x-100 object-contain"
                />
              </div>
            )}

            {isAwakenOrOrbit && (
              <img
                src={STORY_ASSETS.carExterior}
                alt="BMW M340i ในห้องตรวจสตูดิโอ"
                className="h-full w-full object-cover"
              />
            )}

            {isCarScanBeat && (
              <>
                <img
                  src={STORY_ASSETS.carExterior}
                  alt="BMW M340i ก่อนสแกนเอ็กซเรย์"
                  className="absolute inset-0 h-full w-full object-cover"
                />
                <div
                  style={{ clipPath: "inset(0 46% 0 0)" }}
                  className="absolute inset-0"
                >
                  <img
                    src={STORY_ASSETS.carXray}
                    alt="ภาพเอ็กซเรย์โครงสร้างและเครื่องยนต์ BMW M340i"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div
                  style={{ left: "54%" }}
                  className="pointer-events-none absolute inset-y-0 z-20 w-[2px] bg-[#D91E2A] shadow-[0_0_24px_4px_rgba(217,30,42,0.85)]"
                />
              </>
            )}

            {isCarAnnotBeat && (
              <>
                <img
                  src={STORY_ASSETS.carXray}
                  alt="ผลตรวจ 210 จุด BMW M340i แบบเอ็กซเรย์"
                  className="h-full w-full object-cover"
                />
                {STORY_ANNOTATIONS_CAR.map((ann, idx) => (
                  <div
                    key={ann.id}
                    style={{
                      left: `${ann.anchor2D[0]}%`,
                      top: `${ann.anchor2D[1]}%`,
                    }}
                    className="absolute -translate-x-1/2 -translate-y-1/2"
                  >
                    <span className="flex h-6 w-6 items-center justify-center border border-[#D91E2A] bg-[#080808]/90 text-xs font-semibold text-[#F3F1EC]">
                      {idx + 1}
                    </span>
                  </div>
                ))}
              </>
            )}

            {isEngineBeat && (
              <img
                src={STORY_ASSETS.engineBay}
                alt="ห้องเครื่องยนต์ BMW M340i 3.0 ลิตร 6 สูบเรียงเทอร์โบ"
                className="h-full w-full object-cover"
              />
            )}

            {isMotoBeat && (
              <>
                <img
                  src={
                    reducedMotoXray
                      ? STORY_ASSETS.motoXray
                      : STORY_ASSETS.motoExterior
                  }
                  alt="Ducati Panigale V4 S ตรวจสอบครบ 120 จุด"
                  className="h-full w-full object-cover"
                />
                {STORY_ANNOTATIONS_MOTO.map((ann, idx) => (
                  <div
                    key={ann.id}
                    style={{
                      left: `${ann.anchor2D[0]}%`,
                      top: `${ann.anchor2D[1]}%`,
                    }}
                    className="absolute -translate-x-1/2 -translate-y-1/2"
                  >
                    <span className="flex h-6 w-6 items-center justify-center border border-[#D91E2A] bg-[#080808]/90 text-xs font-semibold text-[#F3F1EC]">
                      {idx + 1}
                    </span>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={() => setReducedMotoXray((v) => !v)}
                  className="absolute top-3 right-3 z-20 inline-flex items-center gap-1.5 border border-[#F3F1EC]/24 bg-[#080808]/88 px-3 py-1.5 text-xs text-[#F3F1EC] hover:border-[#D91E2A] cursor-pointer"
                >
                  <Eye className="h-3.5 w-3.5 text-[#D91E2A]" />
                  <span>
                    {reducedMotoXray ? "ดูตัวถังภายนอก" : "ดูภาพเอ็กซเรย์"}
                  </span>
                </button>
              </>
            )}
          </div>

          {/* Chapter Editorial Caption & Primary CTAs */}
          <div className="flex flex-col justify-between gap-5 border-t border-[#F3F1EC]/12 pt-5 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <div className="flex items-center gap-2 text-xs text-[#D91E2A]">
                <span className="h-1.5 w-1.5 bg-[#D91E2A]" />
                <span>{activeBeat.shortLabel}</span>
              </div>
              <h2 className="thai-display mt-1 text-xl font-medium text-[#F3F1EC] md:text-2xl">
                {activeBeat.captionTitle}
              </h2>
              <p className="mt-1 text-sm text-[#9EA3AD]">
                {activeBeat.captionDetail}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <MagneticButton href="#showroom" variant="primary" size="md">
                เลือกดูรถ
              </MagneticButton>
              <MagneticButton href="#sell" variant="secondary" size="md">
                ประเมินราคารถคุณ
              </MagneticButton>
            </div>
          </div>

          {/* 9-Chapter Calm Interactive Selector */}
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-9">
            {STORY_BEATS.map((beat) => {
              const active = beat.index === activeBeatIdx;
              return (
                <button
                  key={beat.id}
                  type="button"
                  onClick={() => jumpToBeat(beat.index)}
                  className={`border px-3 py-2.5 text-left text-xs transition-colors cursor-pointer ${
                    active
                      ? "border-[#D91E2A] bg-[#D91E2A]/12 text-[#F3F1EC]"
                      : "border-[#F3F1EC]/10 bg-[#0F1012] text-[#9EA3AD] hover:border-[#F3F1EC]/30 hover:text-[#F3F1EC]"
                  }`}
                >
                  {beat.shortLabel}
                </button>
              );
            })}
          </div>

          {/* Contextual Readouts for Car Inspection, Engine Start, and Moto Inspection */}
          {(isCarScanBeat || isCarAnnotBeat) && (
            <div className="grid grid-cols-1 gap-px bg-[#F3F1EC]/10 sm:grid-cols-2 lg:grid-cols-5">
              {STORY_ANNOTATIONS_CAR.map((ann, idx) => (
                <div key={ann.id} className="bg-[#0B0C0E] p-4">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="text-[#9EA3AD]">
                      0{idx + 1} • {ann.label}
                    </span>
                    <span className="text-[#D91E2A]">{ann.status}</span>
                  </div>
                  <div className="tabular-spec mt-1.5 text-base font-medium text-[#F3F1EC]">
                    {ann.metric}
                  </div>
                  <p className="mt-1 text-xs text-[#9EA3AD]">{ann.detail}</p>
                </div>
              ))}
            </div>
          )}

          {isEngineBeat && (
            <div className="relative">
              <EngineStartHud
                opacity={1}
                targetRpm={820}
                reducedMotion={true}
                inline={true}
              />
            </div>
          )}

          {isMotoBeat && (
            <div className="grid grid-cols-1 gap-px bg-[#F3F1EC]/10 md:grid-cols-3">
              {STORY_ANNOTATIONS_MOTO.map((ann, idx) => (
                <div key={ann.id} className="bg-[#0B0C0E] p-4">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="text-[#9EA3AD]">
                      0{idx + 1} • {ann.label}
                    </span>
                    <span className="text-[#D91E2A]">{ann.status}</span>
                  </div>
                  <div className="tabular-spec mt-1.5 text-base font-medium text-[#F3F1EC]">
                    {ann.metric}
                  </div>
                  <p className="mt-1 text-xs text-[#9EA3AD]">{ann.detail}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    );
  }

  // -------------------------------------------------------------------------
  // PRIMARY CINEMATIC PHOTOREALISTIC HERO + 8-BEAT GSAP SCROLL STORY
  // -------------------------------------------------------------------------
  return (
    <div id="hero" ref={triggerRef} className="relative w-full bg-[#080808]">
      <section
        id="story"
        ref={stageRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className="relative h-[100dvh] w-full overflow-hidden bg-[#080808]"
      >
        {/* Subtle Architectural Obsidian Studio Atmosphere */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0"
          style={{
            background:
              "radial-gradient(ellipse 82% 52% at 50% 56%, rgba(255,255,255,0.036) 0%, rgba(8,8,8,0.96) 72%, #080808 100%)",
          }}
        />

        {/* ================================================================= */}
        {/* PLATE 0 (Beat 0): MULTI-PLANE LAYERED HERO COMPOSITE              */}
        {/* Studio Glow -> Giant Thai Headline -> BMW M340i + Ducati Panigale */}
        {/* ================================================================= */}
        <div
          ref={heroLayerRef}
          className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center overflow-hidden"
        >
          {/* Quiet overhead architectural studio softbox hairline */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-[10vh] left-1/2 z-0 h-[1px] w-[58vw] max-w-[760px] -translate-x-1/2 bg-gradient-to-r from-transparent via-[#F3F1EC]/28 to-transparent"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-[10vh] left-1/2 z-0 h-28 w-[64vw] max-w-[820px] -translate-x-1/2 -translate-y-1/2"
            style={{
              background:
                "radial-gradient(ellipse 50% 50% at 50% 50%, rgba(243,241,236,0.06) 0%, transparent 72%)",
            }}
          />

          {/* Subtle glossy studio concrete floor horizon band */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-[44vh]"
            style={{
              background:
                "linear-gradient(180deg, transparent 0%, rgba(243,241,236,0.025) 26%, rgba(8,8,8,0.88) 76%, #080808 100%)",
            }}
          />

          {/* Proportional 16:9 Desktop Stage / Full-Height Mobile Stage for exact headline-behind-vehicle lock */}
          <div className="relative h-full w-full md:h-auto md:w-[min(100vw,calc(100dvh*16/9))] md:aspect-video">
            {/* PLANE A (z-20): Giant Editorial Thai Headline PARTIALLY BEHIND BOTH REAL VEHICLES */}
            <div
              ref={heroTitleParallaxRef}
              style={{ opacity: hud.heroOverlayOpacity }}
              className="pointer-events-none absolute inset-x-0 top-[14vh] z-20 flex flex-col items-center px-4 text-center will-change-transform md:top-[15%]"
            >
              <h1
                className="thai-display select-none font-semibold tracking-normal text-[#F3F1EC]/[0.91] drop-shadow-[0_14px_44px_rgba(0,0,0,0.88)]"
                style={{
                  fontSize: "clamp(2.25rem, min(8.1vw, 14.2vh), 8.6rem)",
                }}
              >
                ไมล์ต่อไป เป็นของคุณ
              </h1>
            </div>

            {/* PLANE B (z-30): Real BMW M340i Transparent-Top Cutout (Left-Center Foreground) */}
            <div
              ref={heroCarParallaxRef}
              className="pointer-events-none absolute top-[23vh] left-[-10vw] z-30 w-[98vw] max-w-none will-change-transform sm:top-[22vh] sm:left-[-2vw] sm:w-[84vw] md:top-[9.5%] md:left-0 md:w-[74%]"
            >
              <img
                src={STORY_ASSETS.heroCarCutout}
                alt="BMW M340i xDrive สีเทา Mineral Grey ในสตูดิโอ NEXT MILE"
                fetchPriority="high"
                loading="eager"
                decoding="sync"
                className="h-auto w-full select-none object-contain drop-shadow-[0_24px_38px_rgba(0,0,0,0.85)]"
              />
            </div>

            {/* PLANE C (z-30): Real Ducati Panigale V4 S Transparent-Top Cutout (Foreground Right, parallel 3/4 formation) */}
            <div
              ref={heroMotoParallaxRef}
              className="pointer-events-none absolute top-[35vh] right-[-10vw] z-30 w-[68vw] max-w-none will-change-transform sm:top-[33vh] sm:right-[-4vw] sm:w-[56vw] md:top-[24.5%] md:right-[1%] md:w-[52%]"
            >
              <img
                src={STORY_ASSETS.heroMotoCutout}
                alt="Ducati Panigale V4 S สีดำด้าน ในสตูดิโอ NEXT MILE"
                fetchPriority="high"
                loading="eager"
                decoding="sync"
                className="h-auto w-full -scale-x-100 select-none object-contain drop-shadow-[0_28px_42px_rgba(0,0,0,0.92)]"
              />
            </div>
          </div>

          {/* Subtle bottom obsidian gradient so bottom Hero CTAs remain effortlessly crisp */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 z-30 h-[28vh]"
            style={{
              background:
                "linear-gradient(180deg, transparent 0%, rgba(8,8,8,0.72) 56%, #080808 100%)",
            }}
          />
        </div>

        {/* ================================================================= */}
        {/* PLATE 1 (Beats 1–4 & 7A): UNIFIED 1:1 BMW M340i INSPECTION STAGE  */}
        {/* Awakening -> Clearcoat Lightbar -> Laser X-Ray Peel -> 5 Pins     */}
        {/* ================================================================= */}
        <div
          ref={carStageLayerRef}
          style={{ opacity: 0, visibility: "hidden" }}
          className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center overflow-hidden"
        >
          {/* Centered 16:9 Stage guaranteeing pixel-exact 1:1 exterior/X-Ray & anchor2D lock */}
          <div
            className="relative"
            style={{
              width: "min(100vw, calc(100dvh * 16 / 9))",
              aspectRatio: "16 / 9",
            }}
          >
            {/* Synchronized Ken Burns / Engine Zoom / Reassembly Transform Wrapper */}
            <div
              ref={carMotionRef}
              className="relative h-full w-full overflow-hidden will-change-transform"
            >
              {/* Base Layer: Real Mineral Grey BMW M340i Studio Photograph */}
              <img
                ref={carExteriorImgRef}
                src={STORY_ASSETS.carExterior}
                alt="BMW M340i xDrive สีเทา Mineral Grey ในห้องตรวจสตูดิโอ"
                loading="eager"
                decoding="async"
                className="absolute inset-0 h-full w-full object-cover"
              />

              {/* Beat 1: Lifting Noir Shadow Vignette */}
              <div
                ref={carVignetteRef}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-10"
                style={{
                  background:
                    "radial-gradient(ellipse 68% 58% at 50% 52%, rgba(8,8,8,0.12) 0%, rgba(8,8,8,0.88) 66%, #080808 100%)",
                }}
              />

              {/* Beat 1: Twin Sculpted LED Headlight Flares + Glossy Floor Light Spill */}
              <div
                ref={carFlaresRef}
                aria-hidden="true"
                style={{ opacity: 0 }}
                className="pointer-events-none absolute inset-0 z-10 mix-blend-screen"
              >
                {/* Left BMW L-shaped DRL flare */}
                <div
                  style={{
                    left: "23.5%",
                    top: "50.5%",
                    background:
                      "radial-gradient(ellipse 50% 50% at 50% 50%, rgba(243,248,255,0.88) 0%, rgba(190,218,255,0.3) 38%, transparent 72%)",
                  }}
                  className="absolute h-16 w-44 -translate-x-1/2 -translate-y-1/2 md:h-20 md:w-64"
                />
                {/* Right BMW L-shaped DRL flare */}
                <div
                  style={{
                    left: "45.5%",
                    top: "50.5%",
                    background:
                      "radial-gradient(ellipse 50% 50% at 50% 50%, rgba(243,248,255,0.92) 0%, rgba(190,218,255,0.34) 38%, transparent 72%)",
                  }}
                  className="absolute h-16 w-56 -translate-x-1/2 -translate-y-1/2 md:h-24 md:w-80"
                />
                {/* Crisp anamorphic horizontal optical streak */}
                <div
                  style={{
                    left: "35%",
                    top: "50.5%",
                    background:
                      "linear-gradient(90deg, transparent 0%, rgba(226,238,255,0.45) 34%, rgba(255,255,255,0.75) 52%, rgba(226,238,255,0.42) 68%, transparent 100%)",
                  }}
                  className="absolute h-[2px] w-[58%] -translate-x-1/2 -translate-y-1/2 blur-[0.5px]"
                />
                {/* Glossy concrete floor light spill beneath front bumper */}
                <div
                  style={{
                    left: "38%",
                    top: "80%",
                    background:
                      "radial-gradient(ellipse 56% 42% at 50% 50%, rgba(220,232,250,0.24) 0%, rgba(158,163,173,0.08) 52%, transparent 78%)",
                  }}
                  className="absolute h-36 w-[62%] -translate-x-1/2 -translate-y-1/2"
                />
              </div>

              {/* Beat 2: Animated Overhead Specular Linear Lightbar Glide */}
              <div
                ref={carLightbarRef}
                aria-hidden="true"
                style={{ opacity: 0, left: "12%" }}
                className="pointer-events-none absolute inset-y-0 z-10 -ml-40 w-80 -skew-x-12 mix-blend-screen"
              >
                <div
                  className="h-full w-full"
                  style={{
                    background:
                      "linear-gradient(90deg, transparent 0%, rgba(243,241,236,0.03) 22%, rgba(243,241,236,0.22) 47%, rgba(255,255,255,0.38) 50%, rgba(243,241,236,0.16) 54%, rgba(243,241,236,0.02) 76%, transparent 100%)",
                    maskImage:
                      "linear-gradient(180deg, transparent 0%, black 24%, black 76%, transparent 100%)",
                    WebkitMaskImage:
                      "linear-gradient(180deg, transparent 0%, black 24%, black 76%, transparent 100%)",
                  }}
                />
              </div>

              {/* Beat 3 & 4: 1:1 Pixel-Aligned BMW M340i X-Ray Cutaway peeled L->R via clip-path */}
              <div
                ref={carXrayWrapRef}
                style={{ clipPath: "inset(0 100% 0 0)" }}
                className="absolute inset-0 z-10 will-change-[clip-path]"
              >
                <img
                  src={STORY_ASSETS.carXray}
                  alt="ภาพเอ็กซเรย์โครงสร้างและเครื่องยนต์ 6 สูบ BMW M340i"
                  loading="eager"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
              </div>

              {/* Beat 3: Razor-Thin Tail-Light Red (#D91E2A) Vertical Laser Scan Blade */}
              <div
                ref={carScanBladeRef}
                aria-hidden="true"
                style={{ opacity: 0, left: "0%" }}
                className="pointer-events-none absolute inset-y-[6%] z-20"
              >
                {/* Directional trailing crimson light wash */}
                <div
                  ref={carScanTrailRef}
                  className="absolute inset-y-0 right-0 w-24 mix-blend-screen md:w-32"
                  style={{
                    background:
                      "linear-gradient(270deg, rgba(217,30,42,0.52) 0%, rgba(217,30,42,0.14) 48%, transparent 100%)",
                  }}
                />
                {/* Razor 2px vertical laser core */}
                <div className="absolute inset-y-0 -left-[1px] w-[2px] bg-[#FF3B47] shadow-[0_0_22px_3px_rgba(217,30,42,0.95),0_0_56px_8px_rgba(217,30,42,0.42)]" />
                {/* Architectural calibration end-ticks */}
                <div className="absolute top-0 -left-2 h-[1px] w-4 bg-[#D91E2A]" />
                <div className="absolute bottom-0 -left-2 h-[1px] w-4 bg-[#D91E2A]" />
              </div>

              {/* Seamless obsidian perimeter feathering */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-20"
                style={{
                  boxShadow: "inset 0 0 58px 24px #080808",
                }}
              />
            </div>

            {/* Beat 4: 5 Precision BMW M340i Inspection Reticles + 1px Leader Blueprint */}
            {hud.carAnnotationsOpacity > 0.01 && (
              <>
                {renderDesktopBlueprintAnnotations(
                  STORY_ANNOTATIONS_CAR,
                  CAR_CALLOUT_SLOTS,
                  hud.carAnnotationsOpacity,
                  hud.carAnnotationStagger
                )}
                {renderMobilePinReticles(
                  STORY_ANNOTATIONS_CAR,
                  hud.carAnnotationsOpacity
                )}
              </>
            )}
          </div>
        </div>

        {/* ================================================================= */}
        {/* PLATE 2 (Beats 5 & 6): MACRO ENGINE BAY + MICRO-VIBRATION         */}
        {/* ================================================================= */}
        <div
          ref={engineLayerRef}
          style={{ opacity: 0, visibility: "hidden" }}
          className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center overflow-hidden"
        >
          <div className="relative h-full w-full overflow-hidden">
            <div
              ref={enginePhotoWrapRef}
              className="h-full w-full will-change-transform"
            >
              <img
                src={STORY_ASSETS.engineBay}
                alt="ห้องเครื่องยนต์ BMW 6 สูบเรียง 3.0 ลิตร TwinPower Turbo"
                loading="eager"
                decoding="async"
                className="h-full w-full object-cover object-center"
              />
            </div>

            {/* Cool-titanium directional studio inspection lighting pulse */}
            <div
              ref={engineSweepGlowRef}
              aria-hidden="true"
              style={{ opacity: 0 }}
              className="absolute inset-0 mix-blend-screen"
            />

            {/* Restrained thermal crimson glow near redline RPM in Beat 6 */}
            <div
              ref={engineHeatGlowRef}
              aria-hidden="true"
              style={{
                opacity: 0,
                background:
                  "radial-gradient(ellipse 46% 38% at 50% 56%, rgba(217,30,42,0.55) 0%, rgba(217,30,42,0.12) 48%, transparent 76%)",
              }}
              className="absolute inset-0 mix-blend-screen"
            />

            {/* Moody editorial dark vignette framing EngineStartHud cleanly */}
            <div
              aria-hidden="true"
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(180deg, rgba(8,8,8,0.72) 0%, rgba(8,8,8,0.12) 34%, rgba(8,8,8,0.22) 66%, rgba(8,8,8,0.88) 100%)",
              }}
            />
          </div>
        </div>

        {/* ================================================================= */}
        {/* PLATE 3 (Beat 7): DUCATI PANIGALE V4 S EXTERIOR -> X-RAY STAGE    */}
        {/* ================================================================= */}
        <div
          ref={motoLayerRef}
          style={{ opacity: 0, visibility: "hidden" }}
          className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center overflow-hidden"
        >
          <div
            className="relative"
            style={{
              width: "min(100vw, calc(100dvh * 16 / 9))",
              aspectRatio: "16 / 9",
            }}
          >
            <div
              ref={motoMotionRef}
              className="relative h-full w-full overflow-hidden will-change-transform"
            >
              {/* Base Layer: Matte Obsidian Ducati Panigale V4 S */}
              <img
                src={STORY_ASSETS.motoExterior}
                alt="Ducati Panigale V4 S สีดำด้านในสตูดิโอ"
                loading="eager"
                decoding="async"
                className="absolute inset-0 h-full w-full object-cover"
              />

              {/* 1:1 Pixel-Aligned Ducati Panigale V4 S X-Ray Cutaway peeled R->L */}
              <div
                ref={motoXrayWrapRef}
                style={{ clipPath: "inset(0 0 0 100%)" }}
                className="absolute inset-0 z-10 will-change-[clip-path]"
              >
                <img
                  src={STORY_ASSETS.motoXray}
                  alt="ภาพเอ็กซเรย์โครงสร้างและเครื่องยนต์ V4 Ducati Panigale V4 S"
                  loading="eager"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
              </div>

              {/* Razor-Thin Tail-Light Red Laser Scan Blade (Right -> Left nose-to-tail) */}
              <div
                ref={motoScanBladeRef}
                aria-hidden="true"
                style={{ opacity: 0, left: "100%" }}
                className="pointer-events-none absolute inset-y-[8%] z-20"
              >
                <div
                  className="absolute inset-y-0 left-0 w-24 mix-blend-screen md:w-28"
                  style={{
                    background:
                      "linear-gradient(90deg, rgba(217,30,42,0.52) 0%, rgba(217,30,42,0.14) 45%, transparent 100%)",
                  }}
                />
                <div className="absolute inset-y-0 -left-[1px] w-[2px] bg-[#FF3B47] shadow-[0_0_22px_3px_rgba(217,30,42,0.95),0_0_52px_8px_rgba(217,30,42,0.4)]" />
                <div className="absolute top-0 -left-2 h-[1px] w-4 bg-[#D91E2A]" />
                <div className="absolute bottom-0 -left-2 h-[1px] w-4 bg-[#D91E2A]" />
              </div>

              {/* Seamless obsidian perimeter vignette */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-20"
                style={{
                  boxShadow: "inset 0 0 54px 20px #080808",
                }}
              />
            </div>

            {/* Beat 7: 3 Ducati Panigale V4 S Inspection Annotations */}
            {hud.motoAnnotationsOpacity > 0.01 && (
              <>
                {renderDesktopBlueprintAnnotations(
                  STORY_ANNOTATIONS_MOTO,
                  MOTO_CALLOUT_SLOTS,
                  hud.motoAnnotationsOpacity,
                  hud.motoAnnotationStagger
                )}
                {renderMobilePinReticles(
                  STORY_ANNOTATIONS_MOTO,
                  hud.motoAnnotationsOpacity
                )}
              </>
            )}
          </div>
        </div>

        {/* ================================================================= */}
        {/* LAYER 3 (z-30): HERO FOREGROUND MAGNETIC CTAs & TRUST PROMISE     */}
        {/* ================================================================= */}
        <div
          style={{
            opacity: hud.heroOverlayOpacity,
            pointerEvents: hud.heroOverlayOpacity > 0.2 ? "auto" : "none",
            transform: `translate3d(0, ${(1 - hud.heroOverlayOpacity) * 24}px, 0)`,
          }}
          className="absolute inset-x-0 bottom-20 z-30 mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-5 px-5 md:bottom-10 md:flex-row md:items-end md:px-10"
        >
          <div className="max-w-md">
            <div className="flex items-center gap-2 text-xs text-[#9EA3AD]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#D91E2A]" />
              <span>รถยนต์และบิ๊กไบค์มือสองคัดสภาพ • ตรวจโปร่งใส 210 จุด</span>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-[#F3F1EC]/85 md:text-base">
              เราตอบคำถามเดียวที่ผู้ซื้อทุกคนต้องการรู้ก่อนโอนเงิน —
              รถคันนี้ผ่านอะไรมาบ้าง และคุณมั่นใจได้แค่ไหนในไมล์ต่อไป
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <MagneticButton href="#showroom" variant="primary" size="md">
                เลือกดูรถ
              </MagneticButton>
              <MagneticButton href="#sell" variant="secondary" size="md">
                ประเมินราคารถคุณ
              </MagneticButton>
            </div>
          </div>

          {/* Scroll Prompt */}
          <div className="hidden items-center gap-3 text-xs text-[#9EA3AD] md:flex">
            <span className="h-px w-10 bg-[#F3F1EC]/25" />
            <span>เลื่อนลงเพื่อเริ่มตรวจสอบทุกชิ้นส่วน</span>
            <ChevronDown className="h-4 w-4 animate-bounce text-[#D91E2A]" />
          </div>
        </div>

        {/* ================================================================= */}
        {/* LAYER 3B (z-30): SCROLL STORY EDITORIAL TELEMETRY HEADER (1 - 8)  */}
        {/* ================================================================= */}
        <div
          style={{
            opacity: 1 - hud.heroOverlayOpacity,
          }}
          className="pointer-events-none absolute top-[72px] left-5 right-5 z-30 max-w-md md:top-[80px] md:left-10 lg:max-w-[420px]"
        >
          <div className="flex items-center gap-3 text-xs text-[#9EA3AD]">
            <span className="inline-block h-[1px] w-7 bg-[#D91E2A]" />
            <span className="tabular-spec text-[#F3F1EC]">
              {activeBeat.shortLabel}
            </span>
            <span className="text-[#686D77]">/ 08</span>
          </div>
          <h2 className="thai-display mt-1.5 text-lg font-medium text-[#F3F1EC] sm:text-xl md:text-2xl lg:text-[26px]">
            {activeBeat.captionTitle}
          </h2>
          <p className="mt-1 max-w-md text-xs leading-relaxed text-[#9EA3AD] sm:text-sm">
            {activeBeat.captionDetail}
          </p>

          {/* Direct editorial link to featured story vehicle in Showroom */}
          {hud.carAnnotationsOpacity > 0.35 && (
            <a
              href="#vehicle-bmw-m340i-xdrive-2022"
              className="pointer-events-auto mt-2.5 inline-flex items-center gap-1.5 text-xs text-[#F3F1EC]/85 transition-colors hover:text-[#D91E2A]"
            >
              <span>ดู BMW M340i คันนี้ในโชว์รูม</span>
              <ArrowDownRight className="h-3.5 w-3.5 text-[#D91E2A]" />
            </a>
          )}
          {hud.motoAnnotationsOpacity > 0.35 && (
            <a
              href="#vehicle-ducati-panigale-v4-s-2023"
              className="pointer-events-auto mt-2.5 inline-flex items-center gap-1.5 text-xs text-[#F3F1EC]/85 transition-colors hover:text-[#D91E2A]"
            >
              <span>ดู Ducati Panigale V4 S คันนี้ในโชว์รูม</span>
              <ArrowDownRight className="h-3.5 w-3.5 text-[#D91E2A]" />
            </a>
          )}
        </div>

        {/* ================================================================= */}
        {/* LAYER 3C (z-30): MOBILE NON-OVERLAPPING INSPECTION RAILS (4 & 7)  */}
        {/* ================================================================= */}
        {hud.carAnnotationsOpacity > 0.02 && (
          <div
            style={{ opacity: hud.carAnnotationsOpacity }}
            className="pointer-events-none absolute inset-x-4 bottom-20 z-30 grid grid-cols-2 gap-1.5 md:hidden"
          >
            {STORY_ANNOTATIONS_CAR.map((ann, idx) => (
              <div
                key={ann.id}
                className={`border-l-2 border-[#D91E2A] bg-[#080808]/92 px-2.5 py-1.5 ${
                  idx === 4 ? "col-span-2 flex items-center justify-between gap-2" : ""
                }`}
              >
                <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#F3F1EC]">
                  <span className="tabular-spec text-[10px] text-[#D91E2A]">
                    0{idx + 1}
                  </span>
                  <span className="truncate">{ann.label}</span>
                </div>
                <div className="tabular-spec text-[11px] text-[#9EA3AD]">
                  <span className="text-[#F3F1EC]/90">{ann.metric}</span>
                  {" • "}
                  <span className="text-[#D91E2A]">{ann.status}</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {hud.motoAnnotationsOpacity > 0.02 && (
          <div
            style={{ opacity: hud.motoAnnotationsOpacity }}
            className="pointer-events-none absolute inset-x-4 bottom-20 z-30 grid grid-cols-1 gap-1.5 md:hidden"
          >
            {STORY_ANNOTATIONS_MOTO.map((ann, idx) => (
              <div
                key={ann.id}
                className="flex items-center justify-between gap-2 border-l-2 border-[#D91E2A] bg-[#080808]/92 px-3 py-2 text-xs"
              >
                <span className="flex items-center gap-2 text-[#F3F1EC]">
                  <span className="tabular-spec text-[11px] text-[#D91E2A]">
                    0{idx + 1}
                  </span>
                  <span>{ann.label}</span>
                </span>
                <span className="tabular-spec shrink-0 text-[#D91E2A]">
                  {ann.metric}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* ================================================================= */}
        {/* LAYER 3D (z-30): BEAT 6 ENGINE START HUD                          */}
        {/* ================================================================= */}
        <EngineStartHud
          opacity={hud.engineHudOpacity}
          targetRpm={hud.engineRpm}
          reducedMotion={reducedMotion}
        />

        {/* ================================================================= */}
        {/* RIGHT-EDGE MINIMAL FILM PROGRESS RAIL (DESKTOP)                   */}
        {/* ================================================================= */}
        <aside
          aria-label="ลำดับเนื้อหาการตรวจสอบรถ"
          className="absolute top-1/2 right-5 z-30 hidden -translate-y-1/2 flex-col items-end gap-3 md:flex lg:right-8"
        >
          {STORY_BEATS.map((beat) => {
            const active = beat.index === hud.activeBeatIndex;
            return (
              <button
                key={beat.id}
                type="button"
                onClick={() => jumpToBeat(beat.index)}
                title={beat.shortLabel}
                className="group flex items-center gap-2.5 py-0.5 cursor-pointer"
              >
                <span
                  className={`text-[11px] transition-opacity duration-300 ${
                    active
                      ? "text-[#F3F1EC] opacity-100"
                      : "text-[#9EA3AD] opacity-0 group-hover:opacity-100"
                  }`}
                >
                  {beat.shortLabel}
                </span>
                <span
                  className={`block h-[2px] transition-all duration-300 ${
                    active
                      ? "w-7 bg-[#D91E2A]"
                      : "w-3 bg-[#F3F1EC]/25 group-hover:w-5 group-hover:bg-[#F3F1EC]/60"
                  }`}
                />
              </button>
            );
          })}
        </aside>

        {/* Bottom Slim Progress Hairline during Story */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-[66px] z-30 h-[2px] bg-[#F3F1EC]/[0.06] md:bottom-0"
        >
          <div
            ref={progressFillRef}
            style={{ transform: "scaleX(0)", transformOrigin: "left center" }}
            className="h-full w-full bg-[#D91E2A] will-change-transform"
          />
        </div>

        {/* ================================================================= */}
        {/* LAYER 4 (z-40): BEAT 8 CINEMATIC SILVER-WHITE LIGHT WIPE          */}
        {/* ================================================================= */}
        <div
          ref={lightWipeLayerRef}
          aria-hidden="true"
          style={{ visibility: "hidden" }}
          className="pointer-events-none absolute inset-0 z-40 overflow-hidden"
        >
          {/* Obsidian reveal curtain trailing the silver-white razor blade */}
          <div
            ref={lightWipeCurtainRef}
            style={{ transform: "translate3d(100%, 0, 0)" }}
            className="absolute inset-0 bg-[#080808] will-change-transform"
          />
          {/* Luminous silver-white atmospheric bloom */}
          <div
            ref={lightWipeHaloRef}
            style={{ left: "100%", opacity: 0 }}
            className="absolute inset-y-0 -ml-24 w-48 bg-gradient-to-r from-transparent via-[#F3F1EC]/75 to-transparent blur-[1px]"
          />
          {/* Crisp 2px razor light blade */}
          <div
            ref={lightWipeCoreRef}
            style={{ left: "100%", opacity: 0 }}
            className="absolute inset-y-0 w-[2px] bg-[#F3F1EC] shadow-[0_0_28px_6px_rgba(243,241,236,0.75)]"
          />
        </div>
      </section>
    </div>
  );
}
