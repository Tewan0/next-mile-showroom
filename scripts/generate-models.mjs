/**
 * NEXT MILE — Procedural Sculpted Multi-Part PBR GLB Model Generator
 * Generates unbranded, compact, smooth-normal binary glTF 2.0 (.glb) assets:
 *   - public/models/car.glb        (body_panels, engine, interior, suspension, wheels)
 *   - public/models/motorcycle.glb (fairing, frame, engine, suspension, wheels)
 */

import * as THREE from "three";
import fs from "node:fs";
import path from "node:path";

const OUT_DIR = path.resolve(process.cwd(), "public", "models");
fs.mkdirSync(OUT_DIR, { recursive: true });

// ---------------------------------------------------------------------------
// Compact Pure-Node GLB (glTF 2.0 binary) Exporter with KHR_materials_clearcoat
// ---------------------------------------------------------------------------
function exportSceneToGLB(root) {
  root.updateMatrixWorld(true);

  const nodes = [];
  const meshes = [];
  const materials = [];
  const materialMap = new Map();
  const accessors = [];
  const bufferViews = [];
  const chunks = [];
  let byteLength = 0;
  let usesClearcoat = false;

  function align4(n) {
    return (n + 3) & ~3;
  }

  function appendBuffer(typedArray, target) {
    const raw = new Uint8Array(
      typedArray.buffer,
      typedArray.byteOffset,
      typedArray.byteLength
    );
    const padStart = align4(byteLength) - byteLength;
    if (padStart > 0) {
      chunks.push(new Uint8Array(padStart));
      byteLength += padStart;
    }
    const byteOffset = byteLength;
    chunks.push(raw);
    byteLength += raw.byteLength;

    const bvIndex = bufferViews.length;
    const bv = {
      buffer: 0,
      byteOffset,
      byteLength: raw.byteLength,
    };
    if (target) bv.target = target;
    bufferViews.push(bv);
    return bvIndex;
  }

  function getMaterialIndex(mat) {
    if (materialMap.has(mat)) return materialMap.get(mat);
    const idx = materials.length;
    const color = mat.color ? [mat.color.r, mat.color.g, mat.color.b] : [0.5, 0.5, 0.5];
    const alpha = mat.transparent ? mat.opacity : 1.0;

    const gltfMat = {
      name: mat.name || `mat_${idx}`,
      pbrMetallicRoughness: {
        baseColorFactor: [color[0], color[1], color[2], alpha],
        metallicFactor: mat.metalness ?? 0.2,
        roughnessFactor: mat.roughness ?? 0.5,
      },
      doubleSided: mat.side === THREE.DoubleSide,
    };

    if (mat.transparent && alpha < 0.999) {
      gltfMat.alphaMode = "BLEND";
    }

    if (mat.emissive && (mat.emissive.r > 0 || mat.emissive.g > 0 || mat.emissive.b > 0)) {
      const intensity = mat.emissiveIntensity ?? 1.0;
      gltfMat.emissiveFactor = [
        Math.min(1, mat.emissive.r * Math.min(intensity, 1)),
        Math.min(1, mat.emissive.g * Math.min(intensity, 1)),
        Math.min(1, mat.emissive.b * Math.min(intensity, 1)),
      ];
    }

    if (mat.isMeshPhysicalMaterial && (mat.clearcoat ?? 0) > 0) {
      usesClearcoat = true;
      gltfMat.extensions = {
        KHR_materials_clearcoat: {
          clearcoatFactor: mat.clearcoat,
          clearcoatRoughnessFactor: mat.clearcoatRoughness ?? 0.08,
        },
      };
    }

    materials.push(gltfMat);
    materialMap.set(mat, idx);
    return idx;
  }

  function encodeGeometry(geometry, mat) {
    let geo = geometry;
    if (!geo.attributes.normal) {
      geo = geo.clone();
      geo.computeVertexNormals();
    }

    const posAttr = geo.attributes.position;
    const normAttr = geo.attributes.normal;
    const posArr = new Float32Array(posAttr.count * 3);
    const normArr = new Float32Array(normAttr.count * 3);

    const min = [Infinity, Infinity, Infinity];
    const max = [-Infinity, -Infinity, -Infinity];

    for (let i = 0; i < posAttr.count; i++) {
      const x = posAttr.getX(i);
      const y = posAttr.getY(i);
      const z = posAttr.getZ(i);
      posArr[i * 3] = x;
      posArr[i * 3 + 1] = y;
      posArr[i * 3 + 2] = z;
      if (x < min[0]) min[0] = x;
      if (y < min[1]) min[1] = y;
      if (z < min[2]) min[2] = z;
      if (x > max[0]) max[0] = x;
      if (y > max[1]) max[1] = y;
      if (z > max[2]) max[2] = z;

      normArr[i * 3] = normAttr.getX(i);
      normArr[i * 3 + 1] = normAttr.getY(i);
      normArr[i * 3 + 2] = normAttr.getZ(i);
    }

    const posBv = appendBuffer(posArr, 34962);
    const posAcc = accessors.length;
    accessors.push({
      bufferView: posBv,
      componentType: 5126,
      count: posAttr.count,
      type: "VEC3",
      min,
      max,
    });

    const normBv = appendBuffer(normArr, 34962);
    const normAcc = accessors.length;
    accessors.push({
      bufferView: normBv,
      componentType: 5126,
      count: normAttr.count,
      type: "VEC3",
    });

    const primitive = {
      attributes: {
        POSITION: posAcc,
        NORMAL: normAcc,
      },
      material: getMaterialIndex(mat),
    };

    if (geo.index) {
      const idxAttr = geo.index;
      const useShort = posAttr.count < 65535;
      const idxArr = useShort
        ? new Uint16Array(idxAttr.count)
        : new Uint32Array(idxAttr.count);
      for (let i = 0; i < idxAttr.count; i++) {
        idxArr[i] = idxAttr.getX(i);
      }
      const idxBv = appendBuffer(idxArr, 34963);
      const idxAcc = accessors.length;
      accessors.push({
        bufferView: idxBv,
        componentType: useShort ? 5123 : 5125,
        count: idxAttr.count,
        type: "SCALAR",
      });
      primitive.indices = idxAcc;
    }

    const meshIdx = meshes.length;
    meshes.push({ primitives: [primitive] });
    return meshIdx;
  }

  function processObject(obj) {
    const nodeIdx = nodes.length;
    const node = { name: obj.name || `node_${nodeIdx}` };
    nodes.push(node);

    const p = obj.position;
    if (p.x !== 0 || p.y !== 0 || p.z !== 0) {
      node.translation = [p.x, p.y, p.z];
    }
    const q = obj.quaternion;
    if (q.x !== 0 || q.y !== 0 || q.z !== 0 || q.w !== 1) {
      node.rotation = [q.x, q.y, q.z, q.w];
    }
    const s = obj.scale;
    if (s.x !== 1 || s.y !== 1 || s.z !== 1) {
      node.scale = [s.x, s.y, s.z];
    }

    if (obj.isMesh) {
      node.mesh = encodeGeometry(obj.geometry, obj.material);
    }

    if (obj.children.length > 0) {
      node.children = obj.children.map((c) => processObject(c));
    }

    return nodeIdx;
  }

  const rootNodes = root.children.map((c) => processObject(c));

  // Pad binary buffer to 4 bytes
  const binPad = align4(byteLength) - byteLength;
  if (binPad > 0) {
    chunks.push(new Uint8Array(binPad));
    byteLength += binPad;
  }

  const binBuffer = new Uint8Array(byteLength);
  let cursor = 0;
  for (const c of chunks) {
    binBuffer.set(c, cursor);
    cursor += c.byteLength;
  }

  const gltf = {
    asset: { version: "2.0", generator: "NEXT MILE Procedural Sculptor" },
    scene: 0,
    scenes: [{ name: "ShowroomAsset", nodes: rootNodes }],
    nodes,
    meshes,
    materials,
    accessors,
    bufferViews,
    buffers: [{ byteLength }],
  };

  if (usesClearcoat) {
    gltf.extensionsUsed = ["KHR_materials_clearcoat"];
  }

  const jsonRaw = Buffer.from(JSON.stringify(gltf), "utf8");
  const jsonPaddedLen = align4(jsonRaw.byteLength);
  const jsonBuf = Buffer.alloc(jsonPaddedLen, 0x20);
  jsonRaw.copy(jsonBuf);

  const totalLen = 12 + 8 + jsonPaddedLen + 8 + byteLength;
  const glb = Buffer.alloc(totalLen);

  // Header
  glb.writeUInt32LE(0x46546c67, 0); // glTF
  glb.writeUInt32LE(2, 4);
  glb.writeUInt32LE(totalLen, 8);

  // JSON chunk
  glb.writeUInt32LE(jsonPaddedLen, 12);
  glb.writeUInt32LE(0x4e4f534a, 16); // JSON
  jsonBuf.copy(glb, 20);

  // BIN chunk
  const binHeaderOffset = 20 + jsonPaddedLen;
  glb.writeUInt32LE(byteLength, binHeaderOffset);
  glb.writeUInt32LE(0x004e4942, binHeaderOffset + 4); // BIN\0
  Buffer.from(binBuffer).copy(glb, binHeaderOffset + 8);

  return glb;
}

// ---------------------------------------------------------------------------
// Shared PBR Materials Library
// ---------------------------------------------------------------------------
function createMaterials() {
  return {
    obsidianPaint: new THREE.MeshPhysicalMaterial({
      name: "clearcoat_obsidian_paint",
      color: new THREE.Color("#111317"),
      metalness: 0.72,
      roughness: 0.18,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
    }),
    carbonMatte: new THREE.MeshStandardMaterial({
      name: "carbon_matte",
      color: new THREE.Color("#141518"),
      metalness: 0.35,
      roughness: 0.48,
    }),
    brushedAluminum: new THREE.MeshStandardMaterial({
      name: "brushed_aluminum",
      color: new THREE.Color("#a8aeb8"),
      metalness: 0.92,
      roughness: 0.24,
    }),
    darkTitanium: new THREE.MeshStandardMaterial({
      name: "dark_titanium",
      color: new THREE.Color("#3b4049"),
      metalness: 0.88,
      roughness: 0.28,
    }),
    anodizedGold: new THREE.MeshStandardMaterial({
      name: "anodized_champagne",
      color: new THREE.Color("#9e8b6a"),
      metalness: 0.9,
      roughness: 0.22,
    }),
    tintedGlass: new THREE.MeshPhysicalMaterial({
      name: "tinted_glass",
      color: new THREE.Color("#0b0f16"),
      metalness: 0.15,
      roughness: 0.06,
      clearcoat: 1.0,
      clearcoatRoughness: 0.03,
      transparent: true,
      opacity: 0.78,
    }),
    leatherDark: new THREE.MeshStandardMaterial({
      name: "leather_charcoal",
      color: new THREE.Color("#1b1a1d"),
      metalness: 0.06,
      roughness: 0.78,
    }),
    rubberTire: new THREE.MeshStandardMaterial({
      name: "rubber_tire",
      color: new THREE.Color("#131416"),
      metalness: 0.04,
      roughness: 0.88,
    }),
    brakeSteel: new THREE.MeshStandardMaterial({
      name: "brake_steel",
      color: new THREE.Color("#888e96"),
      metalness: 0.92,
      roughness: 0.34,
    }),
    taillightRed: new THREE.MeshStandardMaterial({
      name: "taillight_red_accent",
      color: new THREE.Color("#c91623"),
      metalness: 0.45,
      roughness: 0.22,
    }),
    headlightLed: new THREE.MeshStandardMaterial({
      name: "headlight_emissive",
      color: new THREE.Color("#f5f8ff"),
      emissive: new THREE.Color("#dce8ff"),
      emissiveIntensity: 1.0,
      metalness: 0.1,
      roughness: 0.1,
    }),
    taillightLed: new THREE.MeshStandardMaterial({
      name: "taillight_emissive",
      color: new THREE.Color("#ff1f2d"),
      emissive: new THREE.Color("#e81726"),
      emissiveIntensity: 1.0,
      metalness: 0.1,
      roughness: 0.15,
    }),
  };
}

// ---------------------------------------------------------------------------
// Sculpted Loft Utility — builds smooth automotive body panels from stations
// ---------------------------------------------------------------------------
function createLoftedShell(stations, ringSegments = 16) {
  // Each station: { z, halfW, yBottom, yBelt, yTop, roofHalfW, flare }
  const verts = [];
  const indices = [];
  const ringPts = ringSegments + 1;

  for (let si = 0; si < stations.length; si++) {
    const st = stations[si];
    for (let ri = 0; ri <= ringSegments; ri++) {
      // Parameter t from -1 (left bottom) through 0 (top center) to +1 (right bottom)
      const u = ri / ringSegments; // 0 .. 1 around full cross-section starting bottom-left -> top -> bottom-right -> bottom-left
      const angle = u * Math.PI * 2;
      // Map angle cleanly onto an automotive superellipse cross-section
      const sinA = Math.sin(angle);
      const cosA = Math.cos(angle);
      let x = 0;
      let y = 0;

      if (cosA >= 0) {
        // Upper section (from beltline up to roof crown)
        const hT = cosA; // 0 at belt, 1 at top
        const wAtH = THREE.MathUtils.lerp(st.halfW, st.roofHalfW, Math.pow(hT, 1.35));
        x = Math.sign(sinA) * Math.pow(Math.abs(sinA), 0.72) * wAtH;
        const crownDrop = (1 - Math.pow(Math.abs(sinA), 2.2)) * (st.crown ?? 0.04);
        y =
          THREE.MathUtils.lerp(st.yBelt, st.yTop, Math.pow(hT, 0.85)) +
          crownDrop * hT;
      } else {
        // Lower body section (from beltline down to sill/rocker)
        const dT = -cosA; // 0 at belt, 1 at floor underbody
        const tuck = THREE.MathUtils.lerp(st.halfW, st.halfW * 0.86, Math.pow(dT, 1.8));
        x = Math.sign(sinA) * Math.pow(Math.abs(sinA), 0.65) * tuck;
        y = THREE.MathUtils.lerp(st.yBelt, st.yBottom, Math.pow(dT, 0.75));
      }

      verts.push(x, y, st.z);
    }
  }

  for (let si = 0; si < stations.length - 1; si++) {
    for (let ri = 0; ri < ringSegments; ri++) {
      const a = si * ringPts + ri;
      const b = (si + 1) * ringPts + ri;
      const c = (si + 1) * ringPts + (ri + 1);
      const d = si * ringPts + (ri + 1);
      indices.push(a, d, b);
      indices.push(b, d, c);
    }
  }

  // Cap front & rear centers
  const firstCenterIdx = verts.length / 3;
  const s0 = stations[0];
  verts.push(0, (s0.yBottom + s0.yTop) * 0.5, s0.z);
  for (let ri = 0; ri < ringSegments; ri++) {
    indices.push(firstCenterIdx, ri, ri + 1);
  }

  const lastCenterIdx = verts.length / 3;
  const sN = stations[stations.length - 1];
  const lastBase = (stations.length - 1) * ringPts;
  verts.push(0, (sN.yBottom + sN.yTop) * 0.5, sN.z);
  for (let ri = 0; ri < ringSegments; ri++) {
    indices.push(lastCenterIdx, lastBase + ri + 1, lastBase + ri);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(verts, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function createHelixSpringGeometry(radius, height, turns, tubeRadius) {
  const pts = [];
  const steps = turns * 14;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const angle = t * turns * Math.PI * 2;
    pts.push(
      new THREE.Vector3(
        Math.cos(angle) * radius,
        (t - 0.5) * height,
        Math.sin(angle) * radius
      )
    );
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  return new THREE.TubeGeometry(curve, steps, tubeRadius, 6, false);
}

function createTireGeometry(outerR, rimR, width, segments = 28) {
  const halfW = width * 0.5;
  const profile = [
    new THREE.Vector2(rimR, -halfW * 0.82),
    new THREE.Vector2(rimR + (outerR - rimR) * 0.45, -halfW),
    new THREE.Vector2(outerR - 0.02, -halfW * 0.92),
    new THREE.Vector2(outerR, -halfW * 0.62),
    new THREE.Vector2(outerR + 0.006, 0),
    new THREE.Vector2(outerR, halfW * 0.62),
    new THREE.Vector2(outerR - 0.02, halfW * 0.92),
    new THREE.Vector2(rimR + (outerR - rimR) * 0.45, halfW),
    new THREE.Vector2(rimR, halfW * 0.82),
  ];
  const geo = new THREE.LatheGeometry(profile, segments);
  geo.rotateZ(Math.PI / 2); // Align wheel axis along X
  geo.computeVertexNormals();
  return geo;
}

// ---------------------------------------------------------------------------
// 1. BUILD UNBRANDED LUXURY FASTBACK SPORTS SEDAN (car.glb)
// ---------------------------------------------------------------------------
function buildLuxurySedan() {
  const m = createMaterials();
  const root = new THREE.Group();
  root.name = "NextMileSedan";

  // ---- GROUP 1: BODY PANELS (clearcoat sculpted shell + glass + aero + lights) ----
  const bodyPanels = new THREE.Group();
  bodyPanels.name = "body_panels";

  const bodyStations = [
    // Rear tail -> Front nose (+Z is front)
    { z: -2.35, halfW: 0.72, yBottom: 0.30, yBelt: 0.74, yTop: 0.86, roofHalfW: 0.55, crown: 0.02 },
    { z: -2.18, halfW: 0.88, yBottom: 0.24, yBelt: 0.80, yTop: 0.94, roofHalfW: 0.68, crown: 0.03 },
    { z: -1.80, halfW: 0.96, yBottom: 0.21, yBelt: 0.84, yTop: 1.00, roofHalfW: 0.72, crown: 0.03 },
    { z: -1.42, halfW: 0.98, yBottom: 0.20, yBelt: 0.85, yTop: 1.05, roofHalfW: 0.72, crown: 0.03 }, // Rear haunch
    { z: -0.95, halfW: 0.93, yBottom: 0.19, yBelt: 0.82, yTop: 1.00, roofHalfW: 0.70, crown: 0.02 }, // Waistline
    { z: -0.20, halfW: 0.92, yBottom: 0.19, yBelt: 0.81, yTop: 0.96, roofHalfW: 0.70, crown: 0.02 },
    { z: 0.58, halfW: 0.93, yBottom: 0.19, yBelt: 0.80, yTop: 0.92, roofHalfW: 0.72, crown: 0.02 }, // A-pillar base
    { z: 1.15, halfW: 0.96, yBottom: 0.20, yBelt: 0.79, yTop: 0.88, roofHalfW: 0.74, crown: 0.03 }, // Front haunch
    { z: 1.56, halfW: 0.95, yBottom: 0.21, yBelt: 0.74, yTop: 0.82, roofHalfW: 0.70, crown: 0.02 },
    { z: 2.04, halfW: 0.88, yBottom: 0.22, yBelt: 0.63, yTop: 0.71, roofHalfW: 0.62, crown: 0.02 },
    { z: 2.30, halfW: 0.76, yBottom: 0.23, yBelt: 0.50, yTop: 0.58, roofHalfW: 0.52, crown: 0.01 },
    { z: 2.40, halfW: 0.60, yBottom: 0.25, yBelt: 0.40, yTop: 0.45, roofHalfW: 0.40, crown: 0.01 },
  ];

  const lowerBodyMesh = new THREE.Mesh(
    createLoftedShell(bodyStations, 24),
    m.obsidianPaint
  );
  lowerBodyMesh.name = "body_shell";
  bodyPanels.add(lowerBodyMesh);

  // Fastback roof & greenhouse canopy (sculpted separately for crisp coupe beltline!)
  const canopyStations = [
    { z: -1.86, halfW: 0.62, yBottom: 0.91, yBelt: 0.94, yTop: 0.98, roofHalfW: 0.48, crown: 0.01 },
    { z: -1.35, halfW: 0.72, yBottom: 0.92, yBelt: 1.00, yTop: 1.15, roofHalfW: 0.56, crown: 0.03 },
    { z: -0.78, halfW: 0.75, yBottom: 0.89, yBelt: 1.01, yTop: 1.29, roofHalfW: 0.58, crown: 0.04 },
    { z: -0.15, halfW: 0.76, yBottom: 0.88, yBelt: 1.00, yTop: 1.32, roofHalfW: 0.59, crown: 0.04 },
    { z: 0.34, halfW: 0.74, yBottom: 0.87, yBelt: 0.98, yTop: 1.24, roofHalfW: 0.57, crown: 0.03 },
    { z: 0.86, halfW: 0.72, yBottom: 0.84, yBelt: 0.88, yTop: 0.96, roofHalfW: 0.56, crown: 0.01 },
  ];
  const glassCanopy = new THREE.Mesh(
    createLoftedShell(canopyStations, 20),
    m.tintedGlass
  );
  glassCanopy.name = "greenhouse_glass";
  bodyPanels.add(glassCanopy);

  // Sculpted clearcoat roof arch skin capping the top of canopy
  const roofCapStations = [
    { z: -1.15, halfW: 0.56, yBottom: 1.17, yBelt: 1.19, yTop: 1.21, roofHalfW: 0.48, crown: 0.02 },
    { z: -0.68, halfW: 0.58, yBottom: 1.27, yBelt: 1.29, yTop: 1.32, roofHalfW: 0.50, crown: 0.03 },
    { z: -0.12, halfW: 0.59, yBottom: 1.29, yBelt: 1.31, yTop: 1.34, roofHalfW: 0.51, crown: 0.03 },
    { z: 0.30, halfW: 0.56, yBottom: 1.21, yBelt: 1.23, yTop: 1.25, roofHalfW: 0.48, crown: 0.02 },
  ];
  const roofSkin = new THREE.Mesh(
    createLoftedShell(roofCapStations, 16),
    m.obsidianPaint
  );
  roofSkin.name = "roof_skin";
  bodyPanels.add(roofSkin);

  // Aero front splitter, side skirts, rear diffuser & ducktail spoiler
  const splitter = new THREE.Mesh(
    new THREE.BoxGeometry(1.74, 0.045, 0.36),
    m.carbonMatte
  );
  splitter.position.set(0, 0.21, 2.26);
  bodyPanels.add(splitter);

  for (const side of [-1, 1]) {
    const skirt = new THREE.Mesh(
      new THREE.BoxGeometry(0.11, 0.06, 2.02),
      m.carbonMatte
    );
    skirt.position.set(side * 0.89, 0.19, -0.02);
    bodyPanels.add(skirt);

    // Sculpted aerodynamic wing mirrors
    const mirrorArm = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.035, 0.06),
      m.carbonMatte
    );
    mirrorArm.position.set(side * 0.86, 0.90, 0.55);
    mirrorArm.rotation.z = side * 0.18;
    bodyPanels.add(mirrorArm);

    const mirrorCap = new THREE.Mesh(
      new THREE.SphereGeometry(0.075, 12, 8),
      m.obsidianPaint
    );
    mirrorCap.scale.set(1.25, 0.68, 1.15);
    mirrorCap.position.set(side * 0.96, 0.93, 0.52);
    bodyPanels.add(mirrorCap);

    // Front recessed air intake vents
    const intake = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.15, 0.08),
      m.carbonMatte
    );
    intake.position.set(side * 0.56, 0.35, 2.33);
    intake.rotation.y = side * -0.22;
    bodyPanels.add(intake);

    // Razor LED DRL Headlight Blades (Left & Right)
    const drlMain = new THREE.Mesh(
      new THREE.BoxGeometry(0.36, 0.032, 0.10),
      m.headlightLed
    );
    drlMain.name = `headlight_blade_${side > 0 ? "L" : "R"}`;
    drlMain.position.set(side * 0.64, 0.58, 2.23);
    drlMain.rotation.y = side * -0.34;
    drlMain.rotation.z = side * -0.08;
    bodyPanels.add(drlMain);

    const drlAccent = new THREE.Mesh(
      new THREE.BoxGeometry(0.20, 0.02, 0.08),
      m.headlightLed
    );
    drlAccent.position.set(side * 0.74, 0.54, 2.15);
    drlAccent.rotation.y = side * -0.45;
    bodyPanels.add(drlAccent);

    // Twin titanium exhaust tips
    for (const offset of [-0.075, 0.075]) {
      const tip = new THREE.Mesh(
        new THREE.CylinderGeometry(0.044, 0.044, 0.16, 14, 1, true),
        m.brushedAluminum
      );
      tip.rotation.x = Math.PI / 2;
      tip.position.set(side * 0.56 + offset, 0.27, -2.32);
      bodyPanels.add(tip);
    }
  }

  // Full-width signature tail-light red LED blade across the rear
  const taillightBar = new THREE.Mesh(
    new THREE.BoxGeometry(1.58, 0.036, 0.06),
    m.taillightLed
  );
  taillightBar.name = "taillight_bar";
  taillightBar.position.set(0, 0.78, -2.33);
  bodyPanels.add(taillightBar);

  // Rear diffuser vertical aero strakes
  const diffuserBase = new THREE.Mesh(
    new THREE.BoxGeometry(1.52, 0.14, 0.22),
    m.carbonMatte
  );
  diffuserBase.position.set(0, 0.28, -2.26);
  bodyPanels.add(diffuserBase);
  for (let i = -2; i <= 2; i++) {
    const fin = new THREE.Mesh(
      new THREE.BoxGeometry(0.022, 0.14, 0.26),
      m.carbonMatte
    );
    fin.position.set(i * 0.21, 0.26, -2.28);
    bodyPanels.add(fin);
  }

  root.add(bodyPanels);

  // ---- GROUP 2: ENGINE BAY ASSEMBLY (engine) ----
  const engine = new THREE.Group();
  engine.name = "engine";

  const engineBlock = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.34, 0.76),
    m.darkTitanium
  );
  engineBlock.position.set(0, 0.52, 1.38);
  engine.add(engineBlock);

  // Twin V-bank brushed aluminum cylinder heads
  for (const side of [-1, 1]) {
    const head = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 0.14, 0.70),
      m.brushedAluminum
    );
    head.position.set(side * 0.26, 0.67, 1.38);
    head.rotation.z = side * -0.42;
    engine.add(head);

    // 3 intake runner tubes per bank
    for (let k = -1; k <= 1; k++) {
      const runner = new THREE.Mesh(
        new THREE.CylinderGeometry(0.026, 0.026, 0.24, 10),
        m.brushedAluminum
      );
      runner.rotation.z = side * 0.85;
      runner.position.set(side * 0.16, 0.76, 1.38 + k * 0.19);
      engine.add(runner);
    }

    // Twin turbo housings
    const turbo = new THREE.Mesh(
      new THREE.TorusGeometry(0.068, 0.032, 10, 16),
      m.brushedAluminum
    );
    turbo.rotation.y = Math.PI / 2;
    turbo.position.set(side * 0.35, 0.54, 1.60);
    engine.add(turbo);
  }

  // Sculpted carbon-fiber central plenum cover + red oil/performance strip
  const plenum = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.10, 0.66),
    m.carbonMatte
  );
  plenum.position.set(0, 0.79, 1.38);
  engine.add(plenum);

  const engineAccent = new THREE.Mesh(
    new THREE.BoxGeometry(0.04, 0.015, 0.58),
    m.taillightRed
  );
  engineAccent.position.set(0, 0.845, 1.38);
  engine.add(engineAccent);

  // Brushed aluminum strut tower brace spanning the bay
  const strutBar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.018, 0.018, 1.18, 12),
    m.brushedAluminum
  );
  strutBar.rotation.z = Math.PI / 2;
  strutBar.position.set(0, 0.86, 1.42);
  engine.add(strutBar);

  // Front radiator heat exchanger core
  const radiator = new THREE.Mesh(
    new THREE.BoxGeometry(0.92, 0.32, 0.07),
    m.darkTitanium
  );
  radiator.position.set(0, 0.44, 1.94);
  radiator.rotation.x = 0.15;
  engine.add(radiator);

  root.add(engine);

  // ---- GROUP 3: INTERIOR CABIN (interior) ----
  const interior = new THREE.Group();
  interior.name = "interior";

  // Floor tub & center tunnel
  const floorTub = new THREE.Mesh(
    new THREE.BoxGeometry(1.42, 0.06, 1.92),
    m.leatherDark
  );
  floorTub.position.set(0, 0.31, -0.18);
  interior.add(floorTub);

  const centerTunnel = new THREE.Mesh(
    new THREE.BoxGeometry(0.26, 0.24, 1.72),
    m.leatherDark
  );
  centerTunnel.position.set(0, 0.45, -0.14);
  interior.add(centerTunnel);

  const consoleTrim = new THREE.Mesh(
    new THREE.BoxGeometry(0.20, 0.018, 1.12),
    m.brushedAluminum
  );
  consoleTrim.position.set(0, 0.58, 0.04);
  interior.add(consoleTrim);

  // Sculpted cockpit dashboard & wide digital instrument strip
  const dashboard = new THREE.Mesh(
    new THREE.BoxGeometry(1.40, 0.22, 0.38),
    m.leatherDark
  );
  dashboard.position.set(0, 0.72, 0.64);
  interior.add(dashboard);

  const cockpitScreen = new THREE.Mesh(
    new THREE.BoxGeometry(0.76, 0.10, 0.025),
    m.darkTitanium
  );
  cockpitScreen.position.set(0.18, 0.83, 0.52);
  cockpitScreen.rotation.x = -0.18;
  interior.add(cockpitScreen);

  // Right-hand drive (Thailand!) flat-bottom sport steering wheel on column
  const steeringColumn = new THREE.Mesh(
    new THREE.CylinderGeometry(0.032, 0.04, 0.32, 10),
    m.darkTitanium
  );
  steeringColumn.rotation.x = Math.PI / 2 - 0.32;
  steeringColumn.position.set(-0.36, 0.76, 0.44);
  interior.add(steeringColumn);

  const steeringWheel = new THREE.Mesh(
    new THREE.TorusGeometry(0.155, 0.02, 10, 24),
    m.leatherDark
  );
  steeringWheel.position.set(-0.36, 0.81, 0.29);
  steeringWheel.rotation.x = -0.32;
  interior.add(steeringWheel);

  // 4 Sport Bucket Seats (2 front, 2 rear)
  const seatConfigs = [
    { x: -0.36, z: -0.08, scale: 1.0 },
    { x: 0.36, z: -0.08, scale: 1.0 },
    { x: -0.35, z: -0.82, scale: 0.92 },
    { x: 0.35, z: -0.82, scale: 0.92 },
  ];
  for (const sc of seatConfigs) {
    const seatGroup = new THREE.Group();
    const cushion = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.10, 0.46),
      m.leatherDark
    );
    cushion.position.set(0, 0.06, 0.06);
    seatGroup.add(cushion);

    const backrest = new THREE.Mesh(
      new THREE.BoxGeometry(0.44, 0.58, 0.10),
      m.leatherDark
    );
    backrest.position.set(0, 0.36, -0.18);
    backrest.rotation.x = -0.22;
    seatGroup.add(backrest);

    const headrest = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 0.18, 0.09),
      m.leatherDark
    );
    headrest.position.set(0, 0.68, -0.26);
    headrest.rotation.x = -0.12;
    seatGroup.add(headrest);

    // Subtle red stitching bar across shoulder bolster
    const accent = new THREE.Mesh(
      new THREE.BoxGeometry(0.26, 0.02, 0.106),
      m.taillightRed
    );
    accent.position.set(0, 0.56, -0.23);
    accent.rotation.x = -0.22;
    seatGroup.add(accent);

    seatGroup.position.set(sc.x, 0.35, sc.z);
    seatGroup.scale.setScalar(sc.scale);
    interior.add(seatGroup);
  }

  root.add(interior);

  // ---- GROUP 4: SUSPENSION & BRAKES (suspension) ----
  const suspension = new THREE.Group();
  suspension.name = "suspension";

  const wheelPositions = [
    { x: 0.85, z: 1.44, side: 1 },
    { x: -0.85, z: 1.44, side: -1 },
    { x: 0.87, z: -1.42, side: 1 },
    { x: -0.87, z: -1.42, side: -1 },
  ];

  // Front & rear aluminum subframes + central backbone rails
  for (const zAxle of [1.44, -1.42]) {
    const subframe = new THREE.Mesh(
      new THREE.BoxGeometry(0.96, 0.08, 0.42),
      m.brushedAluminum
    );
    subframe.position.set(0, 0.30, zAxle);
    suspension.add(subframe);
  }
  for (const side of [-1, 1]) {
    const rail = new THREE.Mesh(
      new THREE.BoxGeometry(0.09, 0.08, 2.86),
      m.darkTitanium
    );
    rail.position.set(side * 0.48, 0.25, 0.01);
    suspension.add(rail);
  }

  const springGeo = createHelixSpringGeometry(0.052, 0.32, 6, 0.012);
  const rotorGeo = new THREE.CylinderGeometry(0.205, 0.205, 0.028, 24);
  rotorGeo.rotateZ(Math.PI / 2);

  for (const wp of wheelPositions) {
    // Upper & lower wishbone arms
    for (const yOff of [0.27, 0.44]) {
      const arm = new THREE.Mesh(
        new THREE.BoxGeometry(0.36, 0.032, 0.14),
        m.brushedAluminum
      );
      arm.position.set(wp.side * 0.62, yOff, wp.z);
      suspension.add(arm);
    }

    // Coilover damper & red helical spring
    const damper = new THREE.Mesh(
      new THREE.CylinderGeometry(0.024, 0.028, 0.42, 10),
      m.brushedAluminum
    );
    damper.position.set(wp.side * 0.68, 0.54, wp.z);
    damper.rotation.z = wp.side * 0.16;
    suspension.add(damper);

    const spring = new THREE.Mesh(springGeo, m.taillightRed);
    spring.position.set(wp.side * 0.68, 0.54, wp.z);
    spring.rotation.z = wp.side * 0.16;
    suspension.add(spring);

    // Ventilated steel brake disc + red 6-piston caliper
    const rotor = new THREE.Mesh(rotorGeo, m.brakeSteel);
    rotor.position.set(wp.x - wp.side * 0.05, 0.355, wp.z);
    suspension.add(rotor);

    const caliper = new THREE.Mesh(
      new THREE.BoxGeometry(0.068, 0.16, 0.10),
      m.taillightRed
    );
    caliper.position.set(
      wp.x - wp.side * 0.04,
      0.38,
      wp.z + (wp.z > 0 ? -0.15 : 0.15)
    );
    suspension.add(caliper);
  }

  root.add(suspension);

  // ---- GROUP 5: WHEELS & TIRES (wheels) ----
  const wheels = new THREE.Group();
  wheels.name = "wheels";

  const tireGeo = createTireGeometry(0.355, 0.245, 0.265, 28);
  const barrelGeo = new THREE.CylinderGeometry(0.246, 0.246, 0.23, 24, 1, true);
  barrelGeo.rotateZ(Math.PI / 2);

  for (let wi = 0; wi < wheelPositions.length; wi++) {
    const wp = wheelPositions[wi];
    const wheelNode = new THREE.Group();
    wheelNode.name = `wheel_${wi}`;
    wheelNode.position.set(wp.x, 0.355, wp.z);

    const tire = new THREE.Mesh(tireGeo, m.rubberTire);
    wheelNode.add(tire);

    const barrel = new THREE.Mesh(barrelGeo, m.darkTitanium);
    wheelNode.add(barrel);

    // Center hub + center-lock cap
    const hub = new THREE.Mesh(
      new THREE.CylinderGeometry(0.068, 0.068, 0.12, 16),
      m.darkTitanium
    );
    hub.rotation.z = Math.PI / 2;
    hub.position.x = wp.side * 0.05;
    wheelNode.add(hub);

    const centerCap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.032, 0.032, 0.03, 12),
      m.taillightRed
    );
    centerCap.rotation.z = Math.PI / 2;
    centerCap.position.x = wp.side * 0.105;
    wheelNode.add(centerCap);

    // 10 crisp forged Y-spokes
    for (let s = 0; s < 5; s++) {
      const baseAngle = (s / 5) * Math.PI * 2;
      for (const delta of [-0.14, 0.14]) {
        const spoke = new THREE.Mesh(
          new THREE.BoxGeometry(0.022, 0.22, 0.022),
          m.brushedAluminum
        );
        const ang = baseAngle + delta;
        spoke.position.set(
          wp.side * 0.085,
          Math.cos(ang) * 0.135,
          Math.sin(ang) * 0.135
        );
        spoke.rotation.x = -ang;
        wheelNode.add(spoke);
      }
    }

    wheels.add(wheelNode);
  }

  root.add(wheels);

  return root;
}

// ---------------------------------------------------------------------------
// 2. BUILD UNBRANDED SPORT SUPERBIKE (motorcycle.glb)
// ---------------------------------------------------------------------------
function buildSportMotorcycle() {
  const m = createMaterials();
  const root = new THREE.Group();
  root.name = "NextMileSuperbike";

  // ---- GROUP 1: FAIRING & TANK (fairing) ----
  const fairing = new THREE.Group();
  fairing.name = "fairing";

  // Sculpted shark-nose upper cowl + fuel tank + aerodynamic flanks
  const fairingStations = [
    { z: -0.18, halfW: 0.16, yBottom: 0.72, yBelt: 0.84, yTop: 0.94, roofHalfW: 0.09, crown: 0.02 },
    { z: 0.08, halfW: 0.21, yBottom: 0.68, yBelt: 0.88, yTop: 1.00, roofHalfW: 0.11, crown: 0.03 },
    { z: 0.36, halfW: 0.23, yBottom: 0.44, yBelt: 0.80, yTop: 0.96, roofHalfW: 0.13, crown: 0.02 },
    { z: 0.64, halfW: 0.21, yBottom: 0.38, yBelt: 0.76, yTop: 0.94, roofHalfW: 0.14, crown: 0.02 },
    { z: 0.86, halfW: 0.15, yBottom: 0.56, yBelt: 0.74, yTop: 0.86, roofHalfW: 0.10, crown: 0.01 },
    { z: 0.99, halfW: 0.07, yBottom: 0.64, yBelt: 0.70, yTop: 0.74, roofHalfW: 0.04, crown: 0.005 },
  ];
  const noseTankShell = new THREE.Mesh(
    createLoftedShell(fairingStations, 18),
    m.obsidianPaint
  );
  noseTankShell.name = "fairing_shell";
  fairing.add(noseTankShell);

  // Dark tinted aerodynamic race windscreen
  const screenStations = [
    { z: 0.48, halfW: 0.14, yBottom: 0.94, yBelt: 1.02, yTop: 1.12, roofHalfW: 0.08, crown: 0.02 },
    { z: 0.68, halfW: 0.15, yBottom: 0.90, yBelt: 0.98, yTop: 1.05, roofHalfW: 0.09, crown: 0.02 },
    { z: 0.88, halfW: 0.11, yBottom: 0.82, yBelt: 0.86, yTop: 0.89, roofHalfW: 0.06, crown: 0.01 },
  ];
  const windscreen = new THREE.Mesh(
    createLoftedShell(screenStations, 14),
    m.tintedGlass
  );
  windscreen.name = "windscreen";
  fairing.add(windscreen);

  // Upswept monoposto supersport tail cowl
  const tailStations = [
    { z: -0.96, halfW: 0.055, yBottom: 0.94, yBelt: 0.98, yTop: 1.02, roofHalfW: 0.035, crown: 0.01 },
    { z: -0.72, halfW: 0.11, yBottom: 0.84, yBelt: 0.91, yTop: 0.98, roofHalfW: 0.075, crown: 0.02 },
    { z: -0.44, halfW: 0.14, yBottom: 0.76, yBelt: 0.84, yTop: 0.90, roofHalfW: 0.095, crown: 0.01 },
  ];
  const tailCowl = new THREE.Mesh(
    createLoftedShell(tailStations, 14),
    m.obsidianPaint
  );
  fairing.add(tailCowl);

  // Aerodynamic winglets & subtle red side accent blades
  for (const side of [-1, 1]) {
    const winglet = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.018, 0.16),
      m.carbonMatte
    );
    winglet.position.set(side * 0.24, 0.72, 0.66);
    winglet.rotation.z = side * -0.18;
    winglet.rotation.x = 0.15;
    fairing.add(winglet);

    const redStripe = new THREE.Mesh(
      new THREE.BoxGeometry(0.014, 0.022, 0.44),
      m.taillightRed
    );
    redStripe.position.set(side * 0.228, 0.64, 0.46);
    redStripe.rotation.x = -0.25;
    fairing.add(redStripe);

    // Aggressive twin LED brow headlights
    const ledEye = new THREE.Mesh(
      new THREE.BoxGeometry(0.095, 0.024, 0.05),
      m.headlightLed
    );
    ledEye.position.set(side * 0.09, 0.71, 0.95);
    ledEye.rotation.y = side * -0.35;
    ledEye.rotation.z = side * -0.18;
    fairing.add(ledEye);
  }

  // Sharp tail-light red rear LED signature
  const tailLed = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.026, 0.045),
    m.taillightLed
  );
  tailLed.position.set(0, 0.96, -0.96);
  fairing.add(tailLed);

  // Front carbon mudguard
  const fender = new THREE.Mesh(
    new THREE.CylinderGeometry(0.335, 0.335, 0.14, 16, 1, true, -0.6, 1.3),
    m.carbonMatte
  );
  fender.rotation.z = Math.PI / 2;
  fender.position.set(0, 0.315, 0.72);
  fairing.add(fender);

  root.add(fairing);

  // ---- GROUP 2: CHASSIS FRAME & CONTROLS (frame) ----
  const frame = new THREE.Group();
  frame.name = "frame";

  for (const side of [-1, 1]) {
    const mainSpar = new THREE.Mesh(
      new THREE.BoxGeometry(0.045, 0.085, 0.86),
      m.brushedAluminum
    );
    mainSpar.position.set(side * 0.145, 0.68, 0.16);
    mainSpar.rotation.x = -0.24;
    frame.add(mainSpar);

    const subSpar = new THREE.Mesh(
      new THREE.CylinderGeometry(0.018, 0.018, 0.62, 10),
      m.darkTitanium
    );
    subSpar.rotation.x = Math.PI / 2 + 0.36;
    subSpar.position.set(side * 0.10, 0.76, -0.44);
    frame.add(subSpar);

    // Clip-on sport handlebars
    const clipOn = new THREE.Mesh(
      new THREE.CylinderGeometry(0.015, 0.015, 0.24, 10),
      m.darkTitanium
    );
    clipOn.rotation.z = Math.PI / 2 + side * 0.14;
    clipOn.rotation.y = side * -0.22;
    clipOn.position.set(side * 0.22, 0.89, 0.44);
    frame.add(clipOn);
  }

  // CNC machined top triple clamp
  const tripleClamp = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.026, 0.10),
    m.brushedAluminum
  );
  tripleClamp.position.set(0, 0.92, 0.49);
  frame.add(tripleClamp);

  // Rider matte leather sport seat
  const seat = new THREE.Mesh(
    new THREE.BoxGeometry(0.24, 0.07, 0.38),
    m.leatherDark
  );
  seat.position.set(0, 0.82, -0.32);
  seat.rotation.x = 0.08;
  frame.add(seat);

  root.add(frame);

  // ---- GROUP 3: ENGINE & TITANIUM EXHAUST (engine) ----
  const engine = new THREE.Group();
  engine.name = "engine";

  const crankcase = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.32, 0.44),
    m.darkTitanium
  );
  crankcase.position.set(0, 0.44, 0.04);
  engine.add(crankcase);

  const cylinderHead = new THREE.Mesh(
    new THREE.BoxGeometry(0.30, 0.18, 0.30),
    m.brushedAluminum
  );
  cylinderHead.position.set(0, 0.62, 0.14);
  cylinderHead.rotation.x = 0.34;
  engine.add(cylinderHead);

  // Side clutch/stator covers
  for (const side of [-1, 1]) {
    const cover = new THREE.Mesh(
      new THREE.CylinderGeometry(0.095, 0.095, 0.05, 16),
      m.brushedAluminum
    );
    cover.rotation.z = Math.PI / 2;
    cover.position.set(side * 0.175, 0.40, -0.02);
    engine.add(cover);
  }

  // Curved titanium exhaust header sweeping into upswept stubby silencer
  const exhaustCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.11, 0.56, 0.28),
    new THREE.Vector3(0.14, 0.25, 0.30),
    new THREE.Vector3(0.14, 0.21, -0.10),
    new THREE.Vector3(0.18, 0.30, -0.38),
    new THREE.Vector3(0.21, 0.46, -0.62),
  ]);
  const exhaustPipe = new THREE.Mesh(
    new THREE.TubeGeometry(exhaustCurve, 24, 0.028, 10, false),
    m.anodizedGold
  );
  engine.add(exhaustPipe);

  const muffler = new THREE.Mesh(
    new THREE.CylinderGeometry(0.056, 0.045, 0.32, 14),
    m.carbonMatte
  );
  muffler.rotation.x = Math.PI / 2 - 0.52;
  muffler.position.set(0.22, 0.48, -0.64);
  engine.add(muffler);

  root.add(engine);

  // ---- GROUP 4: USD FORKS, SWINGARM & BRAKES (suspension) ----
  const suspension = new THREE.Group();
  suspension.name = "suspension";

  // Twin anodized USD inverted front forks (rake 24 deg)
  for (const side of [-1, 1]) {
    const outerTube = new THREE.Mesh(
      new THREE.CylinderGeometry(0.028, 0.025, 0.44, 12),
      m.anodizedGold
    );
    outerTube.position.set(side * 0.095, 0.72, 0.56);
    outerTube.rotation.x = -0.38;
    suspension.add(outerTube);

    const innerStanchion = new THREE.Mesh(
      new THREE.CylinderGeometry(0.02, 0.02, 0.34, 12),
      m.brushedAluminum
    );
    innerStanchion.position.set(side * 0.095, 0.44, 0.67);
    innerStanchion.rotation.x = -0.38;
    suspension.add(innerStanchion);

    // Dual front floating brake rotors + red radial calipers
    const frontRotor = new THREE.Mesh(
      new THREE.CylinderGeometry(0.165, 0.165, 0.012, 22),
      m.brakeSteel
    );
    frontRotor.rotation.z = Math.PI / 2;
    frontRotor.position.set(side * 0.072, 0.315, 0.72);
    suspension.add(frontRotor);

    const frontCaliper = new THREE.Mesh(
      new THREE.BoxGeometry(0.042, 0.10, 0.068),
      m.taillightRed
    );
    frontCaliper.position.set(side * 0.088, 0.31, 0.59);
    suspension.add(frontCaliper);

    // Sculpted rear aluminum swingarm beams
    const swingarm = new THREE.Mesh(
      new THREE.BoxGeometry(0.042, 0.085, 0.64),
      m.brushedAluminum
    );
    swingarm.position.set(side * 0.135, 0.34, -0.42);
    swingarm.rotation.x = 0.08;
    suspension.add(swingarm);
  }

  // Rear helical red monoshock coilover
  const rearSpring = new THREE.Mesh(
    createHelixSpringGeometry(0.038, 0.24, 6, 0.009),
    m.taillightRed
  );
  rearSpring.position.set(0, 0.54, -0.26);
  rearSpring.rotation.x = 0.55;
  suspension.add(rearSpring);

  // Rear disc rotor
  const rearRotor = new THREE.Mesh(
    new THREE.CylinderGeometry(0.125, 0.125, 0.012, 20),
    m.brakeSteel
  );
  rearRotor.rotation.z = Math.PI / 2;
  rearRotor.position.set(0.105, 0.315, -0.71);
  suspension.add(rearRotor);

  root.add(suspension);

  // ---- GROUP 5: FRONT & REAR SPORT WHEELS (wheels) ----
  const wheels = new THREE.Group();
  wheels.name = "wheels";

  const motoWheels = [
    { z: 0.72, width: 0.125, name: "wheel_front" },
    { z: -0.71, width: 0.20, name: "wheel_rear" },
  ];

  for (const mw of motoWheels) {
    const wg = new THREE.Group();
    wg.name = mw.name;
    wg.position.set(0, 0.315, mw.z);

    const tire = new THREE.Mesh(
      createTireGeometry(0.315, 0.225, mw.width, 28),
      m.rubberTire
    );
    wg.add(tire);

    const rim = new THREE.Mesh(
      new THREE.CylinderGeometry(0.226, 0.226, mw.width * 0.76, 22, 1, true),
      m.darkTitanium
    );
    rim.rotation.z = Math.PI / 2;
    wg.add(rim);

    // Subtle red rim-tape accent ring
    for (const side of [-1, 1]) {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.224, 0.006, 6, 26),
        m.taillightRed
      );
      ring.rotation.y = Math.PI / 2;
      ring.position.x = side * (mw.width * 0.38);
      wg.add(ring);
    }

    // 5 forged Y-spokes
    for (let s = 0; s < 5; s++) {
      const ang = (s / 5) * Math.PI * 2;
      const spoke = new THREE.Mesh(
        new THREE.BoxGeometry(0.036, 0.21, 0.022),
        m.darkTitanium
      );
      spoke.position.set(0, Math.cos(ang) * 0.11, Math.sin(ang) * 0.11);
      spoke.rotation.x = -ang;
      wg.add(spoke);
    }

    wheels.add(wg);
  }

  root.add(wheels);

  return root;
}

// ---------------------------------------------------------------------------
// Execute & Save GLBs
// ---------------------------------------------------------------------------
const carScene = buildLuxurySedan();
const carGlb = exportSceneToGLB(carScene);
const carPath = path.join(OUT_DIR, "car.glb");
fs.writeFileSync(carPath, carGlb);

const motoScene = buildSportMotorcycle();
const motoGlb = exportSceneToGLB(motoScene);
const motoPath = path.join(OUT_DIR, "motorcycle.glb");
fs.writeFileSync(motoPath, motoGlb);

console.log(
  `Generated ${carPath} (${(carGlb.byteLength / 1024).toFixed(1)} KB)`
);
console.log(
  `Generated ${motoPath} (${(motoGlb.byteLength / 1024).toFixed(1)} KB)`
);
