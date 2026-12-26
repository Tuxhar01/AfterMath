import * as THREE from 'three';
import {
  BUSINESS_LEVEL_CONFIG,
  ENERGY_LEVEL_CONFIG,
  WATER_LEVEL_CONFIG,
} from '@/domain/levelConfigs';
import type { BusinessRow, EnergyRow, WaterRow } from '@/domain/labs';
import type { LearningLevel } from '@/domain/types';
import { SceneShell } from './SceneShell';

// ─── Shared helpers ──────────────────────────────────────────────────────────

function addBasePlate(scene: THREE.Scene, w = 4.2, d = 3.2) {
  const plateGeo = new THREE.BoxGeometry(w, 0.16, d);
  const plateMat = new THREE.MeshLambertMaterial({ color: 0xdce5dd });
  const plate = new THREE.Mesh(plateGeo, plateMat);
  plate.position.y = -0.08;
  scene.add(plate);

  const edgeGeo = new THREE.EdgesGeometry(plateGeo);
  const edgeMat = new THREE.LineBasicMaterial({ color: 0x092b25, transparent: true, opacity: 0.25 });
  const edges = new THREE.LineSegments(edgeGeo, edgeMat);
  edges.position.y = -0.08;
  scene.add(edges);
}

// ─── 1. Campus Water Isometric Reservoir ─────────────────────────────────────

export function WaterTank3D({
  rows,
  level = 'explorer',
  reducedMotion = false,
  onFallback,
}: {
  rows: WaterRow[];
  level?: LearningLevel;
  reducedMotion?: boolean;
  onFallback: () => void;
}) {
  const cfg = WATER_LEVEL_CONFIG[level];
  const latest = rows[rows.length - 1];
  const storedL = latest ? latest.closeL : cfg.openingL;
  const fillRatio = Math.max(0.02, Math.min(1, storedL / cfg.capacityL));
  const inflowL = latest?.inflowL ?? 0;
  const overflowL = rows.reduce((s, r) => s + r.overflowL, 0);
  const unmetL = rows.reduce((s, r) => s + r.unmetL, 0);

  return (
    <SceneShell
      ariaLabel={`Isometric reservoir stores ${storedL} of ${cfg.capacityL} litres. Total overflow ${overflowL} litres, unmet ${unmetL} litres.`}
      caption={`3D reservoir · ${storedL}/${cfg.capacityL} L`}
      reducedMotion={reducedMotion}
      onFallback={onFallback}
      updateKey={`water-${level}-${storedL}-${inflowL}-${overflowL}-${unmetL}`}
      setup={({ scene }) => {
        addBasePlate(scene, 4.4, 3.2);

        const tankW = 2.2;
        const tankH = 1.9;
        const tankD = 1.8;

        // Transparent tank walls
        const wallGeo = new THREE.BoxGeometry(tankW, tankH, tankD);
        const wallMat = new THREE.MeshBasicMaterial({
          color: 0xffffff,
          transparent: true,
          opacity: 0.22,
          depthWrite: false,
        });
        const walls = new THREE.Mesh(wallGeo, wallMat);
        walls.position.set(-0.2, tankH / 2, 0);
        scene.add(walls);

        const frameGeo = new THREE.EdgesGeometry(wallGeo);
        const frameMat = new THREE.LineBasicMaterial({ color: 0x092b25 });
        const frame = new THREE.LineSegments(frameGeo, frameMat);
        frame.position.copy(walls.position);
        scene.add(frame);

        // Capacity rim indicator (dashed/accent line)
        const rimGeo = new THREE.BoxGeometry(tankW + 0.08, 0.04, tankD + 0.08);
        const rimMat = new THREE.MeshBasicMaterial({ color: overflowL > 0 ? 0xc76835 : 0x087f68 });
        const rim = new THREE.Mesh(rimGeo, rimMat);
        rim.position.set(-0.2, tankH, 0);
        scene.add(rim);

        // Water volume (interpolates smoothly)
        const waterGeo = new THREE.BoxGeometry(tankW - 0.1, tankH - 0.08, tankD - 0.1);
        const waterMat = new THREE.MeshLambertMaterial({
          color: unmetL > 0 ? 0xc76835 : 0x087f68,
          transparent: true,
          opacity: 0.78,
        });
        const water = new THREE.Mesh(waterGeo, waterMat);
        water.scale.y = Math.max(0.02, fillRatio * 0.65);
        scene.add(water);

        // Inflow pipe & stream when inflowL > 0
        const pipeGeo = new THREE.CylinderGeometry(0.1, 0.1, 0.9, 10);
        const pipeMat = new THREE.MeshLambertMaterial({ color: 0x102420 });
        const pipe = new THREE.Mesh(pipeGeo, pipeMat);
        pipe.rotation.z = Math.PI / 2;
        pipe.position.set(-1.65, tankH + 0.25, 0);
        scene.add(pipe);

        let streamMesh: THREE.Mesh | null = null;
        if (inflowL > 0) {
          const sGeo = new THREE.CylinderGeometry(0.055, 0.07, 0.85, 8);
          const sMat = new THREE.MeshBasicMaterial({ color: 0x4ed4b5, transparent: true, opacity: 0.85 });
          streamMesh = new THREE.Mesh(sGeo, sMat);
          streamMesh.position.set(-1.1, tankH - 0.15, 0);
          scene.add(streamMesh);
        }

        // Spillway chute & overflow water when overflowL > 0
        const chuteGeo = new THREE.BoxGeometry(0.85, 0.08, 0.55);
        const chuteMat = new THREE.MeshLambertMaterial({ color: 0x4c665f });
        const chute = new THREE.Mesh(chuteGeo, chuteMat);
        chute.position.set(1.3, tankH - 0.08, 0);
        chute.rotation.z = -0.25;
        scene.add(chute);

        let spillDrop: THREE.Mesh | null = null;
        if (overflowL > 0) {
          const dGeo = new THREE.BoxGeometry(0.28, 0.7, 0.36);
          const dMat = new THREE.MeshBasicMaterial({ color: 0xc76835, transparent: true, opacity: 0.8 });
          spillDrop = new THREE.Mesh(dGeo, dMat);
          spillDrop.position.set(1.65, tankH - 0.55, 0);
          scene.add(spillDrop);
        }

        return (t: number) => {
          const lerp = Math.min(1, t * 2.2);
          const curScale = 0.02 + (fillRatio - 0.02) * lerp;
          const wave = Math.sin(t * 2.1) * 0.012;
          water.scale.y = Math.max(0.02, curScale + wave);
          water.position.set(-0.2, ((tankH - 0.08) * water.scale.y) / 2 + 0.02, 0);

          if (streamMesh) {
            streamMesh.scale.y = 0.88 + Math.sin(t * 6) * 0.12;
          }
          if (spillDrop) {
            spillDrop.position.y = tankH - 0.55 - ((t * 1.1) % 0.7);
          }
        };
      }}
    />
  );
}

// ─── 2. Power Grid Isometric Campus Network ──────────────────────────────────

export function PowerGrid3D({
  rows,
  level = 'explorer',
  reducedMotion = false,
  onFallback,
}: {
  rows: EnergyRow[];
  level?: LearningLevel;
  reducedMotion?: boolean;
  onFallback: () => void;
}) {
  const cfg = ENERGY_LEVEL_CONFIG[level];
  const lastRow = rows[rows.length - 1];
  const unmetTotal = lastRow?.cumulativeUnmetKwh ?? 0;
  const deferredTotal = lastRow?.cumulativeDeferred ?? 0;

  return (
    <SceneShell
      ariaLabel={`Isometric campus power grid against ${cfg.limitKw} kilowatt ceiling. Cumulative unmet ${unmetTotal} kilowatt-hours, deferred ${deferredTotal} jobs.`}
      caption={`3D grid · ${cfg.limitKw} kW ceiling`}
      reducedMotion={reducedMotion}
      onFallback={onFallback}
      updateKey={`energy-${level}-${rows.length}-${unmetTotal}-${deferredTotal}`}
      setup={({ scene }) => {
        addBasePlate(scene, 4.8, 3.2);

        // Substation hub
        const hubGeo = new THREE.BoxGeometry(0.65, 0.75, 0.65);
        const hubMat = new THREE.MeshLambertMaterial({ color: 0x092b25 });
        const hub = new THREE.Mesh(hubGeo, hubMat);
        hub.position.set(-1.6, 0.375, 0);
        scene.add(hub);

        const capGeo = new THREE.BoxGeometry(0.75, 0.08, 0.75);
        const capMat = new THREE.MeshBasicMaterial({ color: unmetTotal > 0 ? 0xc76835 : 0xc4f56a });
        const cap = new THREE.Mesh(capGeo, capMat);
        cap.position.set(-1.6, 0.8, 0);
        scene.add(cap);

        const buildings: Array<{ mesh: THREE.Mesh; targetH: number; over: boolean }> = [];
        const pulses: Array<{ mesh: THREE.Mesh; toX: number; speed: number; over: boolean }> = [];

        const xs = [-0.45, 0.45, 1.35, 2.05];
        const zs = [-0.65, 0.55, -0.5, 0.6];

        for (let i = 0; i < 4; i++) {
          const r = rows[i];
          const val = r?.requestedKw ?? cfg.baseKw[i] ?? 2;
          const over = val > cfg.limitKw;
          const h = Math.max(0.35, (val / Math.max(7, cfg.limitKw + 2)) * 2.1);

          const bGeo = new THREE.BoxGeometry(0.56, 1, 0.56);
          const bMat = new THREE.MeshLambertMaterial({
            color: over ? 0xc76835 : r ? 0x087f68 : 0x6f8b82,
            transparent: true,
            opacity: r ? 0.94 : 0.45,
          });
          const b = new THREE.Mesh(bGeo, bMat);
          b.position.set(xs[i]!, h / 2, zs[i]!);
          b.scale.y = 0.25;
          scene.add(b);
          buildings.push({ mesh: b, targetH: h, over });

          // Ceiling ring marker
          const limitH = (cfg.limitKw / Math.max(7, cfg.limitKw + 2)) * 2.1;
          const lGeo = new THREE.BoxGeometry(0.66, 0.03, 0.66);
          const lMat = new THREE.MeshBasicMaterial({ color: over ? 0xc76835 : 0x092b25, transparent: true, opacity: over ? 0.9 : 0.22 });
          const lMesh = new THREE.Mesh(lGeo, lMat);
          lMesh.position.set(xs[i]!, limitH, zs[i]!);
          scene.add(lMesh);

          // Transmission line
          const pts = [new THREE.Vector3(-1.3, 0.4, 0), new THREE.Vector3(xs[i]!, 0.14, zs[i]!)];
          const lineGeo = new THREE.BufferGeometry().setFromPoints(pts);
          const lineMat = new THREE.LineBasicMaterial({ color: over ? 0xc76835 : 0x087f68 });
          scene.add(new THREE.Line(lineGeo, lineMat));

          // Energy flow pulse sphere
          const pGeo = new THREE.SphereGeometry(0.065, 8, 8);
          const pMat = new THREE.MeshBasicMaterial({ color: over ? 0xf29d6d : 0xc4f56a });
          const p = new THREE.Mesh(pGeo, pMat);
          scene.add(p);
          pulses.push({ mesh: p, toX: xs[i]!, speed: over ? 1.4 : 0.8, over });
        }

        return (t: number) => {
          const lerp = Math.min(1, t * 2.5);
          buildings.forEach((b, idx) => {
            const h = 0.2 + (b.targetH - 0.2) * lerp;
            b.mesh.scale.y = h;
            b.mesh.position.y = h / 2;

            const pulse = pulses[idx]!;
            const u = (t * pulse.speed + idx * 0.25) % 1;
            pulse.mesh.position.set(
              -1.3 + (pulse.toX + 1.3) * u,
              0.4 + (0.14 - 0.4) * u,
              zs[idx]! * u
            );
          });
        };
      }}
    />
  );
}

// ─── 3. Print Shop Isometric Production Environment ──────────────────────────

export function PrintShop3D({
  rows,
  level = 'explorer',
  reducedMotion = false,
  onFallback,
}: {
  rows: BusinessRow[];
  level?: LearningLevel;
  reducedMotion?: boolean;
  onFallback: () => void;
}) {
  const cfg = BUSINESS_LEVEL_CONFIG[level];
  const latest = rows[rows.length - 1];
  const prints = latest?.prints ?? 25;
  const sold = latest?.sold ?? 25;
  const waste = rows.reduce((s, r) => s + r.waste, 0);
  const missed = rows.reduce((s, r) => s + r.missedSales, 0);

  return (
    <SceneShell
      ariaLabel={`Isometric print shop production view. Last batch ${prints} printed, ${sold} sold. Total waste ${waste} sheets, missed sales ${missed}.`}
      caption={`3D press · ₹${cfg.priceINR}/sheet`}
      reducedMotion={reducedMotion}
      onFallback={onFallback}
      updateKey={`biz-${level}-${prints}-${sold}-${waste}-${missed}`}
      setup={({ scene }) => {
        addBasePlate(scene, 4.6, 3.0);

        // Stylized printer machine
        const bodyGeo = new THREE.BoxGeometry(1.15, 0.9, 1.0);
        const bodyMat = new THREE.MeshLambertMaterial({ color: 0x092b25 });
        const body = new THREE.Mesh(bodyGeo, bodyMat);
        body.position.set(-1.3, 0.45, 0);
        scene.add(body);

        const topGeo = new THREE.BoxGeometry(1.22, 0.14, 1.06);
        const topMat = new THREE.MeshLambertMaterial({ color: 0xc4f56a });
        const top = new THREE.Mesh(topGeo, topMat);
        top.position.set(-1.3, 0.97, 0);
        scene.add(top);

        // Conveyor / table
        const tblGeo = new THREE.BoxGeometry(2.2, 0.12, 0.9);
        const tblMat = new THREE.MeshLambertMaterial({ color: 0x8ea398 });
        const tbl = new THREE.Mesh(tblGeo, tblMat);
        tbl.position.set(0.5, 0.3, 0);
        scene.add(tbl);

        // Sold stack (emerald)
        const soldH = Math.max(0.12, (sold / 55) * 1.4);
        const soldGeo = new THREE.BoxGeometry(0.62, soldH, 0.56);
        const soldMat = new THREE.MeshLambertMaterial({ color: 0x087f68 });
        const soldStack = new THREE.Mesh(soldGeo, soldMat);
        soldStack.position.set(0.35, 0.36 + soldH / 2, -0.15);
        scene.add(soldStack);

        // Waste stack (amber) when waste > 0
        if (waste > 0) {
          const wH = Math.max(0.1, Math.min(1.2, (waste / 80) * 1.2));
          const wGeo = new THREE.BoxGeometry(0.5, wH, 0.46);
          const wMat = new THREE.MeshLambertMaterial({ color: 0xc76835 });
          const wStack = new THREE.Mesh(wGeo, wMat);
          wStack.position.set(1.25, 0.36 + wH / 2, 0.25);
          scene.add(wStack);
        }

        // Missed sales ghost indicator
        if (missed > 0) {
          const mGeo = new THREE.BoxGeometry(0.45, Math.min(1.0, (missed / 50) * 0.9 + 0.15), 0.45);
          const mMat = new THREE.MeshBasicMaterial({
            color: 0xc76835,
            wireframe: true,
          });
          const mBox = new THREE.Mesh(mGeo, mMat);
          mBox.position.set(1.25, 0.72, -0.55);
          scene.add(mBox);
        }

        // Moving sheet animation along conveyor
        const sheetGeo = new THREE.BoxGeometry(0.38, 0.04, 0.32);
        const sheetMat = new THREE.MeshLambertMaterial({ color: 0xf8f8f3 });
        const sheet = new THREE.Mesh(sheetGeo, sheetMat);
        scene.add(sheet);

        return (t: number) => {
          const u = (t * 0.75) % 1;
          sheet.position.set(-0.6 + u * 0.9, 0.42, 0);
        };
      }}
    />
  );
}
