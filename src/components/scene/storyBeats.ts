export const STORY_ASSETS = {
  heroCarCutout: "/images/story/m340i-cutout.png",
  heroMotoCutout: "/images/story/panigale-cutout.png",
  carExterior: "/images/car-m340i.jpg",
  carXray: "/images/story/m340i-xray.jpg",
  engineBay: "/images/detail-engine.jpg",
  motoExterior: "/images/moto-panigale.jpg",
  motoXray: "/images/story/panigale-xray.jpg",
} as const;

export interface StoryBeatMeta {
  index: number;
  id: string;
  shortLabel: string;
  captionTitle: string;
  captionDetail: string;
  range: [number, number];
  /** Canonical progress value when jumping directly to this beat */
  canonicalProgress: number;
}

export const STORY_BEATS: StoryBeatMeta[] = [
  {
    index: 0,
    id: "hero",
    shortLabel: "เริ่มต้น",
    captionTitle: "ไมล์ต่อไป เป็นของคุณ",
    captionDetail: "เลื่อนเพื่อพิสูจน์ทุกชิ้นส่วนก่อนตัดสินใจ",
    range: [0.0, 0.08],
    canonicalProgress: 0.0,
  },
  {
    index: 1,
    id: "awakening",
    shortLabel: "01 เปิดแสง",
    captionTitle: "คำถามเดียวที่สำคัญที่สุด — คุณมั่นใจรถมือสองคันนี้ได้แค่ไหน?",
    captionDetail:
      "ทุกคันเริ่มต้นจากห้องตรวจมืดสนิท ก่อนเปิดไฟพิสูจน์ความสมบูรณ์ทุกมิติ",
    range: [0.08, 0.17],
    canonicalProgress: 0.135,
  },
  {
    index: 2,
    id: "body-orbit",
    shortLabel: "02 เส้นสายตัวถัง",
    captionTitle: "วัดความหนาชั้นสีเดิมโรงงานทุกแผงตัวถัง",
    captionDetail:
      "ไล่แสงสะท้อนตรวจลักยิ้ม รอยซ่อม และค่าชั้นสีมาตรฐาน BMW M340i 112–124 ไมครอน",
    range: [0.17, 0.29],
    canonicalProgress: 0.23,
  },
  {
    index: 3,
    id: "scan-xray",
    shortLabel: "03 สแกนเอ็กซเรย์",
    captionTitle: "สแกนเลเซอร์โครงสร้าง เปิดเผยลึกถึง 5 ระบบหลัก",
    captionDetail:
      "เครื่องยนต์ 6 สูบเรียง ช่วงล่าง ล้อ ห้องโดยสาร และแชสซี ปลอดชนหนัก ปลอดน้ำท่วม",
    range: [0.29, 0.44],
    canonicalProgress: 0.365,
  },
  {
    index: 4,
    id: "annotations",
    shortLabel: "04 ผลตรวจ 210 จุด",
    captionTitle: "เปิดเผยผลตรวจจริงทุกจุด ไม่มีคำว่าซ่อนตำหนิ",
    captionDetail:
      "บันทึกดิจิทัลพร้อมรหัสวิศวกรผู้ตรวจสอบแนบไปกับรถทุกคัน",
    range: [0.44, 0.56],
    canonicalProgress: 0.5,
  },
  {
    index: 5,
    id: "engine-bay",
    shortLabel: "05 ห้องเครื่องยนต์",
    captionTitle: "เจาะลึกห้องเครื่อง 3.0 ลิตร 6 สูบเรียง ทดสอบกำลังอัดและอ่านค่า ECU",
    captionDetail:
      "ไร้โค้ดผิดปกติ ไม่มีคราบน้ำมันรั่วซึม ท่อยางและชุดระบายความร้อนสมบูรณ์",
    range: [0.56, 0.67],
    canonicalProgress: 0.62,
  },
  {
    index: 6,
    id: "engine-start",
    shortLabel: "06 สตาร์ทเครื่อง",
    captionTitle: "ฟังเสียงจริง วัดรอบเดินเบาและคลื่นสั่นสะเทือน",
    captionDetail:
      "รอบเครื่องกวาดคม เดินเบานิ่ง 820 รอบ/นาที แรงดันน้ำมันเครื่องเต็มเกณฑ์",
    range: [0.67, 0.79],
    canonicalProgress: 0.725,
  },
  {
    index: 7,
    id: "motorcycle-pass",
    shortLabel: "07 ตรวจบิ๊กไบค์",
    captionTitle: "มาตรฐานเดียวกันสำหรับ Ducati Panigale V4 S และบิ๊กไบค์ทุกคัน",
    captionDetail:
      "สแกนศูนย์เฟรม โช้คหัวกลับ Öhlins เบรค Brembo และเครื่องยนต์ V4 ครบ 120 จุด",
    range: [0.79, 0.92],
    canonicalProgress: 0.885,
  },
  {
    index: 8,
    id: "light-wipe",
    shortLabel: "08 สู่โชว์รูม",
    captionTitle: "ทุกคันที่ผ่านเกณฑ์ พร้อมให้คุณเป็นเจ้าของในโชว์รูม",
    captionDetail:
      "คัดเฉพาะรถที่เรากล้ารับประกันด้วยชื่อเสียงของ NEXT MILE",
    range: [0.92, 1.0],
    canonicalProgress: 0.96,
  },
];

export function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export interface EvaluatedStoryState {
  progress: number;
  activeBeatIndex: number;

  // Beat 0: Multi-Plane Layered Hero Photo Compositing (BMW M340i + Ducati Panigale V4 S)
  heroSceneOpacity: number;
  heroOverlayOpacity: number;
  heroScale: number;
  heroMotoExitX: number; // Ducati glides smoothly out right when entering Beat 1
  pointerInfluence: number;

  // Unified BMW M340i Stage (Beats 1, 2, 3, 4 & 7A Reassembly — ZERO hard cut!)
  carStageOpacity: number;
  carBrightness: number;
  carVignetteOpacity: number;
  headlightIntensity: number;
  carScale: number;
  carPanX: number; // percentage shift
  lightbarIntensity: number;
  lightbarPct: number; // 0..100 horizontal overhead specular sweep
  carScanIntensity: number;
  /** 0 = 100% exterior, 100 = 100% X-Ray cutaway (sweeps LEFT -> RIGHT nose-to-tail on left-facing M340i) */
  carScanX: number;
  carScanDirection: 1 | -1; // 1 = forward reveal (L->R), -1 = Beat 7A reassemble (R->L)
  carAnnotationsOpacity: number;
  carAnnotationStagger: number;
  carZoomToEngine: number; // 0..1 macro zoom push bridge into Beat 5 (origin at [42%, 44%])

  // Beats 5 & 6: Macro Engine Bay + Ignition Micro-Vibration + HUD
  engineSceneOpacity: number;
  engineScale: number;
  engineLightSweepPct: number;
  engineLightPulse: number;
  engineHudOpacity: number;
  engineRpm: number;
  /** 0..1 subtle vibration intensity derived from active RPM in Beat 6 */
  engineVibration: number;

  // Beat 7: Ducati Panigale V4 S Exterior -> X-Ray Cutaway + 3 Annotations
  motoSceneOpacity: number;
  motoEnterOffsetX: number; // percentage slide in from right
  motoScale: number;
  motoScanIntensity: number;
  /** 100 = exterior, 0 = 100% X-Ray cutaway (sweeps RIGHT -> LEFT nose-to-tail on right-facing Panigale) */
  motoScanX: number;
  motoAnnotationsOpacity: number;
  motoAnnotationStagger: number;

  // Beat 8: Cinematic Silver-White Light Wipe into Showroom
  lightWipeProgress: number;
}

export function evaluateStoryState(rawProgress: number): EvaluatedStoryState {
  const p = clamp01(rawProgress);

  let activeBeatIndex = 0;
  for (let i = 0; i < STORY_BEATS.length; i++) {
    const [s, e] = STORY_BEATS[i].range;
    if (p >= s && (p < e || i === STORY_BEATS.length - 1)) {
      activeBeatIndex = i;
      break;
    }
  }

  // -------------------------------------------------------------------------
  // BEAT 0: Multi-Plane Hero (Title behind BMW M340i + Ducati Panigale V4 S)
  // -------------------------------------------------------------------------
  const heroOverlayOpacity = 1 - smoothstep(0.015, 0.075, p);
  const heroSceneOpacity = 1 - smoothstep(0.055, 0.105, p);
  const heroScale = lerp(1.0, 1.06, smoothstep(0.0, 0.105, p));
  const heroMotoExitX = lerp(0, 14, smoothstep(0.025, 0.105, p));
  const pointerInfluence = 1 - smoothstep(0.01, 0.07, p);

  // -------------------------------------------------------------------------
  // BEATS 1–4 + 7A REASSEMBLY: Unified 1:1 BMW M340i Stage (car-m340i -> m340i-xray)
  // -------------------------------------------------------------------------
  const carMainOpacity =
    smoothstep(0.055, 0.10, p) * (1 - smoothstep(0.575, 0.615, p));
  const carReassembleOpacity =
    smoothstep(0.768, 0.79, p) * (1 - smoothstep(0.808, 0.835, p));
  const carStageOpacity = Math.max(carMainOpacity, carReassembleOpacity);

  // Beat 1: Noir darkness lifts + LED headlights & glossy floor spill ignite
  const carBrightness =
    p < 0.2
      ? lerp(0.24, 1.03, smoothstep(0.075, 0.165, p))
      : 1.03;
  const carVignetteOpacity =
    p < 0.22
      ? lerp(0.92, 0.2, smoothstep(0.08, 0.17, p))
      : 0.2;
  const headlightIntensity =
    smoothstep(0.095, 0.148, p) * (1 - smoothstep(0.168, 0.205, p));

  // Beat 1 subtle push-in + Beat 2 smooth Ken Burns clearcoat glide (returns cleanly to 1.0 / 0% before Beat 3!)
  const awakenPush =
    smoothstep(0.06, 0.165, p) * (1 - smoothstep(0.165, 0.22, p)) * 0.045;
  const orbitEnv =
    smoothstep(0.165, 0.205, p) * (1 - smoothstep(0.268, 0.298, p));
  const orbitT = clamp01((p - 0.17) / (0.29 - 0.17));

  // Beat 4 -> 5 macro zoom push-in directly into the BMW M340i engine bay ([42%, 44%])
  const carZoomToEngine =
    smoothstep(0.555, 0.615, p) * (1 - smoothstep(0.65, 0.68, p));
  // Beat 7A sleek slide-out left as Ducati Panigale V4 S enters from right
  const carExitSlide = smoothstep(0.79, 0.835, p);

  const carScale =
    1.0 +
    awakenPush +
    orbitEnv * lerp(0.035, 0.11, orbitT) +
    carZoomToEngine * 0.68;
  const carPanX =
    orbitEnv * lerp(-1.8, 1.8, orbitT) - carExitSlide * 11;

  // Beat 2 overhead linear specular lightbar glides across clearcoat
  const lightbarIntensity =
    smoothstep(0.178, 0.205, p) * (1 - smoothstep(0.275, 0.296, p));
  const lightbarPct = lerp(12, 88, clamp01((p - 0.178) / (0.292 - 0.178)));

  // Beat 3 red laser scan (nose-to-tail: LEFT 0% -> RIGHT 100%) + Beat 7A wipe back (100% -> 0%)
  const carForwardScanT = smoothstep(0.295, 0.43, p);
  const carReverseWipeT = smoothstep(0.772, 0.812, p);
  let carScanX = 0;
  let carScanDirection: 1 | -1 = 1;
  if (p < 0.76) {
    carScanX = lerp(0, 100, carForwardScanT);
    carScanDirection = 1;
  } else {
    carScanX = lerp(100, 0, carReverseWipeT);
    carScanDirection = -1;
  }

  const carForwardBlade =
    smoothstep(0.29, 0.312, p) * (1 - smoothstep(0.415, 0.438, p));
  const carReverseBlade =
    smoothstep(0.77, 0.782, p) * (1 - smoothstep(0.805, 0.822, p)) * 0.85;
  const carScanIntensity = Math.max(carForwardBlade, carReverseBlade);

  // Beat 4: 5 BMW M340i inspection zone reticles & 1px leader annotations
  const carAnnotationsOpacity =
    smoothstep(0.432, 0.46, p) * (1 - smoothstep(0.55, 0.575, p));
  const carAnnotationStagger = smoothstep(0.432, 0.495, p);

  // -------------------------------------------------------------------------
  // BEATS 5 & 6: Macro Engine Bay + Cool/Warm Pulse + Ignition Vibration + HUD
  // -------------------------------------------------------------------------
  const engineSceneOpacity =
    smoothstep(0.568, 0.608, p) * (1 - smoothstep(0.765, 0.795, p));
  const engineScale = lerp(1.0, 1.13, smoothstep(0.568, 0.765, p));
  const engineLightSweepPct = lerp(14, 86, clamp01((p - 0.57) / (0.68 - 0.57)));
  const engineLightPulse =
    smoothstep(0.57, 0.61, p) * (1 - smoothstep(0.755, 0.785, p));

  const engineHudOpacity =
    smoothstep(0.665, 0.692, p) * (1 - smoothstep(0.768, 0.792, p));

  let engineRpm = 0;
  if (p >= 0.66 && p <= 0.795) {
    const t6 = clamp01((p - 0.67) / (0.775 - 0.67));
    if (t6 < 0.18) {
      engineRpm = lerp(0, 1450, smoothstep(0, 0.18, t6));
    } else if (t6 < 0.54) {
      engineRpm = lerp(1450, 7400, smoothstep(0.18, 0.54, t6));
    } else if (t6 < 0.82) {
      engineRpm = lerp(7400, 820, smoothstep(0.54, 0.82, t6));
    } else {
      engineRpm = 820;
    }
  }

  const engineVibration =
    engineHudOpacity *
    (engineRpm > 0 ? 0.18 + clamp01(engineRpm / 7400) * 0.82 : 0);

  // -------------------------------------------------------------------------
  // BEAT 7: Ducati Panigale V4 S Glide In -> Red Laser X-Ray -> 3 Annotations
  // -------------------------------------------------------------------------
  const motoSceneOpacity =
    smoothstep(0.795, 0.825, p) * (1 - smoothstep(0.96, 0.995, p));
  const motoEnterOffsetX = lerp(7.5, 0, smoothstep(0.795, 0.832, p));
  const motoScale = lerp(1.04, 1.0, smoothstep(0.795, 0.835, p));

  // Ducati faces RIGHT -> nose-to-tail scan sweeps RIGHT (100%) to LEFT (0%)
  const motoScanT = smoothstep(0.824, 0.874, p);
  const motoScanX = lerp(100, 0, motoScanT);
  const motoScanIntensity =
    smoothstep(0.82, 0.832, p) * (1 - smoothstep(0.866, 0.884, p));

  const motoAnnotationsOpacity =
    smoothstep(0.858, 0.878, p) * (1 - smoothstep(0.916, 0.935, p));
  const motoAnnotationStagger = smoothstep(0.858, 0.892, p);

  // -------------------------------------------------------------------------
  // BEAT 8: Cinematic Silver-White Light Wipe into Showroom
  // -------------------------------------------------------------------------
  const lightWipeProgress = smoothstep(0.922, 0.995, p);

  return {
    progress: p,
    activeBeatIndex,
    heroSceneOpacity,
    heroOverlayOpacity,
    heroScale,
    heroMotoExitX,
    pointerInfluence,
    carStageOpacity,
    carBrightness,
    carVignetteOpacity,
    headlightIntensity,
    carScale,
    carPanX,
    lightbarIntensity,
    lightbarPct,
    carScanIntensity,
    carScanX,
    carScanDirection,
    carAnnotationsOpacity,
    carAnnotationStagger,
    carZoomToEngine,
    engineSceneOpacity,
    engineScale,
    engineLightSweepPct,
    engineLightPulse,
    engineHudOpacity,
    engineRpm,
    engineVibration,
    motoSceneOpacity,
    motoEnterOffsetX,
    motoScale,
    motoScanIntensity,
    motoScanX,
    motoAnnotationsOpacity,
    motoAnnotationStagger,
    lightWipeProgress,
  };
}
