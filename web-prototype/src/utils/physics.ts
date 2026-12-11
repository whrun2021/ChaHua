import { FlowerId, PlacedFlower, StemDetailKind } from '../types';

export interface StemPhysicsSpec {
  mass: number;
  stiffness: number;
  damping: number;
}

export interface StemPhysicsBody {
  id: string;
  flowerId: FlowerId;
  baseX: number;
  baseY: number;
  baseAngle: number;
  stemAnchorX: number;
  stemAnchorY: number;
  stemAttachLocalX: number;
  stemAttachLocalY: number;
  archFactor: number;
  detailKind: StemDetailKind;
  dx: number;
  dy: number;
  vx: number;
  vy: number;
  dAngle: number;
  vAngle: number;
  scalePop: number;
  vScale: number;
  mass: number;
  stiffness: number;
  damping: number;
  phaseOffset: number;
  petalColor: string;
}

export interface DriftingPetal {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number;
  vAngle: number;
  scale: number;
  alpha: number;
  life: number;
  maxLife: number;
  color: string;
  flutterPhase: number;
}

export interface BouquetPhysicsState {
  time: number;
  bodies: Map<string, StemPhysicsBody>;
  draggingId: string | null;
  dragTargetDx: number;
  dragTargetDy: number;
  gustStrength: number;
  gustDirection: number;
  vaseTilt: number;
  vVaseTilt: number;
  waterRipple: number;
  petals: DriftingPetal[];
  nextPetalId: number;
}

export function createPhysicsState(): BouquetPhysicsState {
  return {
    time: 0,
    bodies: new Map(),
    draggingId: null,
    dragTargetDx: 0,
    dragTargetDy: 0,
    gustStrength: 0,
    gustDirection: 1,
    vaseTilt: 0,
    vVaseTilt: 0,
    waterRipple: 0,
    petals: [],
    nextPetalId: 1,
  };
}

export function spawnDriftingPetals(
  state: BouquetPhysicsState,
  count: number,
  originX?: number,
  originY?: number,
  customColor?: string
): void {
  const bodies = Array.from(state.bodies.values());
  for (let i = 0; i < count; i += 1) {
    const source = bodies.length > 0 ? bodies[(i + Math.floor(Math.random() * bodies.length)) % bodies.length] : null;
    const x =
      originX !== undefined
        ? originX + (Math.random() - 0.5) * 44
        : source
          ? source.baseX + source.dx + (Math.random() - 0.5) * 32
          : 150 + Math.random() * 120;
    const y =
      originY !== undefined
        ? originY + (Math.random() - 0.5) * 28
        : source
          ? source.baseY + source.dy + (Math.random() - 0.5) * 24
          : 120 + Math.random() * 100;

    state.petals.push({
      id: state.nextPetalId++,
      x,
      y,
      vx: (Math.random() - 0.3) * 42 + state.gustDirection * state.gustStrength * 0.65,
      vy: -12 + Math.random() * 24,
      angle: Math.random() * 360,
      vAngle: (Math.random() - 0.5) * 140,
      scale: 0.72 + Math.random() * 0.55,
      alpha: 0.9,
      life: 0,
      maxLife: 3.2 + Math.random() * 1.8,
      color: customColor || source?.petalColor || '#F3B4C2',
      flutterPhase: Math.random() * Math.PI * 2,
    });
  }

  if (state.petals.length > 36) {
    state.petals.splice(0, state.petals.length - 36);
  }
}

export function applyPointerBrush(
  state: BouquetPhysicsState,
  pointerX: number,
  pointerY: number,
  velX: number,
  velY: number
): void {
  const speed = Math.hypot(velX, velY);
  if (speed < 2) return;

  const clampedVx = Math.max(-420, Math.min(420, velX));
  const clampedVy = Math.max(-320, Math.min(320, velY));

  state.bodies.forEach((body) => {
    if (body.id === state.draggingId) return;
    const cx = body.baseX + body.dx;
    const cy = body.baseY + body.dy;
    const dist = Math.hypot(pointerX - cx, pointerY - cy);
    const radius = 86;
    if (dist < radius) {
      const falloff = Math.pow(1 - dist / radius, 1.4);
      const impulseScale = Math.min(0.42, (0.34 * falloff) / body.mass);
      body.vx = Math.max(-520, Math.min(520, body.vx + clampedVx * impulseScale));
      body.vy = Math.max(-420, Math.min(420, body.vy + clampedVy * impulseScale));
      body.vAngle += (clampedVx * 0.085 * falloff) / body.mass;
      body.vScale += 0.14 * falloff;
    }
  });
}

export function triggerBreezeImpulse(state: BouquetPhysicsState, direction = 1): void {
  state.gustDirection = direction;
  state.gustStrength = 58;
  state.waterRipple = Math.max(state.waterRipple, 0.55);
  state.vVaseTilt += direction * 4.5;

  Array.from(state.bodies.values()).forEach((body, idx) => {
    const delayFactor = 0.75 + (idx % 4) * 0.12;
    body.vx += (direction * 85 * delayFactor) / body.mass;
    body.vy += (-18 + (Math.random() - 0.5) * 20) / body.mass;
    body.vAngle += (direction * 38 * delayFactor) / body.mass;
  });

  spawnDriftingPetals(state, 9);
}

export function triggerVaseShakeImpulse(state: BouquetPhysicsState): void {
  state.vVaseTilt += 18;
  state.waterRipple = 1;

  Array.from(state.bodies.values()).forEach((body, idx) => {
    const dir = idx % 2 === 0 ? 1 : -1;
    body.vx += (dir * (75 + Math.random() * 40)) / body.mass;
    body.vy += (-45 - Math.random() * 25) / body.mass;
    body.vAngle += (dir * 52) / body.mass;
    body.vScale += 0.45;
  });

  spawnDriftingPetals(state, 7);
}

export function triggerDropInImpulse(
  state: BouquetPhysicsState,
  targetId?: string
): void {
  state.vVaseTilt += (Math.random() > 0.5 ? 1 : -1) * 7.5;
  state.waterRipple = 0.92;

  const bodies = Array.from(state.bodies.values());
  const target =
    (targetId ? state.bodies.get(targetId) : undefined) ??
    bodies[bodies.length - 1];

  if (target) {
    target.dy = -56;
    target.vy = 140;
    target.scalePop = 0.58;
    target.vScale = 2.8;
    target.vAngle += (Math.random() - 0.5) * 60;
    spawnDriftingPetals(state, 5, target.baseX, target.baseY, target.petalColor);
  }

  bodies.forEach((body) => {
    if (target && body.id === target.id) return;
    const dx = body.baseX - (target?.baseX ?? 210);
    const pushDir = dx >= 0 ? 1 : -1;
    body.vx += (pushDir * 44) / body.mass;
    body.vy += 26 / body.mass;
    body.vAngle += (pushDir * 24) / body.mass;
  });
}

const MAX_SUBSTEP = 1 / 120;

function stepBouquetSubstep(
  state: BouquetPhysicsState,
  dt: number,
  placedFlowers: PlacedFlower[]
): void {
  state.time += dt;

  // Decay gust & ripple
  state.gustStrength *= Math.exp(-1.75 * dt);
  if (state.gustStrength < 0.2) state.gustStrength = 0;
  state.waterRipple *= Math.exp(-1.35 * dt);
  if (state.waterRipple < 0.01) state.waterRipple = 0;

  // Vase spring-damper tilt
  const vaseAcc = -92 * state.vaseTilt - 7.5 * state.vVaseTilt;
  state.vVaseTilt += vaseAcc * dt;
  state.vaseTilt += state.vVaseTilt * dt;

  // Drag neighbor repulsion
  const draggedBody = state.draggingId ? state.bodies.get(state.draggingId) ?? null : null;

  for (const placed of placedFlowers) {
    const body = state.bodies.get(placed.id);
    if (!body) continue;

    if (state.draggingId === body.id) {
      const followRate = 1 - Math.exp(-26 * dt);
      const nextDx = body.dx + (state.dragTargetDx - body.dx) * followRate;
      const nextDy = body.dy + (state.dragTargetDy - body.dy) * followRate;
      body.vx = (nextDx - body.dx) / dt;
      body.vy = (nextDy - body.dy) / dt;
      body.dx = nextDx;
      body.dy = nextDy;
      body.dAngle = Math.max(-24, Math.min(24, body.vx * 0.045));
      body.scalePop += (1.06 - body.scalePop) * (1 - Math.exp(-14 * dt));
      continue;
    }

    // Natural traveling ambient breeze + active gust
    const ambientWave =
      Math.sin(state.time * 1.45 + body.phaseOffset + body.baseX * 0.014) * 5.2 +
      Math.sin(state.time * 2.3 + body.phaseOffset * 1.7) * 2.1;
    const gustForce =
      state.gustDirection *
      state.gustStrength *
      (0.8 + 0.35 * Math.sin(state.time * 4.5 + body.phaseOffset));

    // Coupling from vase tilt
    const vaseCouplingX = state.vaseTilt * 2.1;

    // Gentle neighbor separation when user drags another flower close
    let repelX = 0;
    let repelY = 0;
    if (draggedBody) {
      const myX = body.baseX + body.dx;
      const myY = body.baseY + body.dy;
      const dragX = draggedBody.baseX + draggedBody.dx;
      const dragY = draggedBody.baseY + draggedBody.dy;
      const rx = myX - dragX;
      const ry = myY - dragY;
      const dist = Math.hypot(rx, ry);
      if (dist > 1 && dist < 76) {
        const push = ((76 - dist) / 76) * 260;
        repelX = (rx / dist) * push;
        repelY = (ry / dist) * push;
      }
    }

    // Spring-damper forces
    const ax =
      (-body.stiffness * body.dx - body.damping * body.vx + ambientWave + gustForce + vaseCouplingX + repelX) /
      body.mass;
    const ay =
      (-body.stiffness * 1.15 * body.dy - body.damping * body.vy + Math.cos(state.time * 1.2 + body.phaseOffset) * 2.4 + repelY) /
      body.mass;

    body.vx += ax * dt;
    body.vy += ay * dt;
    body.dx += body.vx * dt;
    body.dy += body.vy * dt;

    // Bend angle reacts naturally to horizontal velocity and displacement
    const targetAngle = body.dx * 0.36 + body.vx * 0.055 + state.vaseTilt * 0.55;
    const aAngle = (-78 * (body.dAngle - targetAngle) - 7.2 * body.vAngle) / body.mass;
    body.vAngle += aAngle * dt;
    body.dAngle += body.vAngle * dt;

    // Scale pop spring back to 1.0
    const aScale = -140 * (body.scalePop - 1) - 11 * body.vScale;
    body.vScale += aScale * dt;
    body.scalePop += body.vScale * dt;
  }

  // Step drifting petals
  for (let i = state.petals.length - 1; i >= 0; i -= 1) {
    const p = state.petals[i];
    p.life += dt;
    if (p.life >= p.maxLife || p.y > 465) {
      state.petals.splice(i, 1);
      continue;
    }

    const flutter = Math.sin(state.time * 4.4 + p.flutterPhase) * 26;
    p.vx += (flutter + state.gustDirection * state.gustStrength * 0.8 - p.vx * 0.9) * dt;
    p.vy += (46 - p.vy * 1.15) * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.angle += p.vAngle * dt;

    const fadeStart = p.maxLife * 0.68;
    p.alpha = p.life < fadeStart ? 0.9 : Math.max(0, 0.9 * (1 - (p.life - fadeStart) / (p.maxLife - fadeStart)));
  }
}

export function stepBouquetPhysics(
  state: BouquetPhysicsState,
  rawDt: number,
  placedFlowers: PlacedFlower[]
): void {
  const totalDt = Math.min(0.032, Math.max(0.001, rawDt));
  const steps = Math.min(4, Math.max(1, Math.ceil(totalDt / MAX_SUBSTEP)));
  const subDt = totalDt / steps;
  for (let i = 0; i < steps; i += 1) {
    stepBouquetSubstep(state, subDt, placedFlowers);
  }
}

export interface Point2D {
  x: number;
  y: number;
}

export interface StemCurveGeometry {
  d: string;
  p0: Point2D;
  c1: Point2D;
  c2: Point2D;
  p3: Point2D;
}

export function computeRotatedAttachPoint(
  headX: number,
  headY: number,
  angleDeg: number,
  scale: number,
  localX: number,
  localY: number
): Point2D {
  const rad = (angleDeg * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const sx = localX * scale;
  const sy = localY * scale;
  return {
    x: headX + sx * cos - sy * sin,
    y: headY + sx * sin + sy * cos,
  };
}

export function computeElasticStemGeometry(
  anchorX: number,
  anchorY: number,
  headX: number,
  headY: number,
  dx: number,
  angleDeg: number,
  archFactor = 1
): StemCurveGeometry {
  const exitY = Math.min(anchorY - 22, 268);
  const c1x = anchorX + (headX - anchorX) * 0.08 * archFactor;
  const c1y = exitY;

  const naturalArch = (headX < 210 ? -7 : 7) * archFactor;
  const bend = naturalArch + dx * 0.22 * archFactor - angleDeg * 0.28 * archFactor;
  const c2x = anchorX * 0.3 + headX * 0.7 + bend;
  const c2y = exitY * 0.35 + headY * 0.65;

  const p0 = { x: anchorX, y: anchorY };
  const c1 = { x: c1x, y: c1y };
  const c2 = { x: c2x, y: c2y };
  const p3 = { x: headX, y: headY };
  const d = `M ${p0.x.toFixed(1)},${p0.y.toFixed(1)} C ${c1.x.toFixed(1)},${c1.y.toFixed(1)} ${c2.x.toFixed(1)},${c2.y.toFixed(1)} ${p3.x.toFixed(1)},${p3.y.toFixed(1)}`;
  return { d, p0, c1, c2, p3 };
}

export function computeElasticStemPath(
  anchorX: number,
  anchorY: number,
  headX: number,
  headY: number,
  dx: number,
  angleDeg: number,
  archFactor = 1
): string {
  return computeElasticStemGeometry(anchorX, anchorY, headX, headY, dx, angleDeg, archFactor).d;
}

export function sampleCubicBezier(
  p0: Point2D,
  c1: Point2D,
  c2: Point2D,
  p3: Point2D,
  t: number
): { x: number; y: number; tx: number; ty: number; nx: number; ny: number } {
  const mt = 1 - t;
  const mt2 = mt * mt;
  const t2 = t * t;

  const x = mt2 * mt * p0.x + 3 * mt2 * t * c1.x + 3 * mt * t2 * c2.x + t2 * t * p3.x;
  const y = mt2 * mt * p0.y + 3 * mt2 * t * c1.y + 3 * mt * t2 * c2.y + t2 * t * p3.y;

  const dxdt =
    3 * mt2 * (c1.x - p0.x) + 6 * mt * t * (c2.x - c1.x) + 3 * t2 * (p3.x - c2.x);
  const dydt =
    3 * mt2 * (c1.y - p0.y) + 6 * mt * t * (c2.y - c1.y) + 3 * t2 * (p3.y - c2.y);
  const len = Math.max(0.001, Math.hypot(dxdt, dydt));
  const tx = dxdt / len;
  const ty = dydt / len;
  return { x, y, tx, ty, nx: -ty, ny: tx };
}

export function buildStemDetailPath(kind: StemDetailKind, geo: StemCurveGeometry): string {
  const { p0, c1, c2, p3 } = geo;
  const stemLen = Math.hypot(p3.x - p0.x, p3.y - p0.y);
  if (stemLen < 32) return '';

  const outSide = p3.x < 210 ? -1 : 1;

  switch (kind) {
    case 'roseThorns': {
      // Alternating curved woody rose thorns
      return [0.28, 0.46, 0.64, 0.8]
        .map((t, idx) => {
          const s = sampleCubicBezier(p0, c1, c2, p3, t);
          const side = idx % 2 === 0 ? -1 : 1;
          const bx1 = s.x - s.tx * 2.4 + s.nx * side * 0.9;
          const by1 = s.y - s.ty * 2.4 + s.ny * side * 0.9;
          const bx2 = s.x + s.tx * 2.1 + s.nx * side * 0.9;
          const by2 = s.y + s.ty * 2.1 + s.ny * side * 0.9;
          const tipX = s.x - s.tx * 1.6 + s.nx * side * 5.2;
          const tipY = s.y - s.ty * 1.6 + s.ny * side * 5.2;
          return `M ${bx1.toFixed(1)},${by1.toFixed(1)} Q ${(s.x + s.nx * side * 2.5).toFixed(1)},${(s.y + s.ny * side * 2.5).toFixed(1)} ${tipX.toFixed(1)},${tipY.toFixed(1)} L ${bx2.toFixed(1)},${by2.toFixed(1)} Z`;
        })
        .join(' ');
    }

    case 'tulipLeaf': {
      // Classic broad sheathing tulip blade rising along the stem
      const base = sampleCubicBezier(p0, c1, c2, p3, 0.16);
      const mid = sampleCubicBezier(p0, c1, c2, p3, 0.44);
      const tipAnchor = sampleCubicBezier(p0, c1, c2, p3, 0.72);
      const side = outSide;
      const tipX = tipAnchor.x + tipAnchor.nx * side * 14 - tipAnchor.tx * 4;
      const tipY = tipAnchor.y + tipAnchor.ny * side * 14 - tipAnchor.ty * 4;
      const outerCtrlX = mid.x + mid.nx * side * 15;
      const outerCtrlY = mid.y + mid.ny * side * 15;
      const innerCtrlX = mid.x + mid.nx * side * 3;
      const innerCtrlY = mid.y + mid.ny * side * 3;
      return `M ${base.x.toFixed(1)},${base.y.toFixed(1)} Q ${outerCtrlX.toFixed(1)},${outerCtrlY.toFixed(1)} ${tipX.toFixed(1)},${tipY.toFixed(1)} Q ${innerCtrlX.toFixed(1)},${innerCtrlY.toFixed(1)} ${base.x.toFixed(1)},${base.y.toFixed(1)} Z`;
    }

    case 'sunflowerLeaf': {
      // Broad heart-shaped sunflower leaf on sturdy petiole
      const s = sampleCubicBezier(p0, c1, c2, p3, 0.44);
      const side = outSide;
      const px = s.x + s.nx * side * 7 + s.tx * 3;
      const py = s.y + s.ny * side * 7 + s.ty * 3;
      const tipX = s.x + s.nx * side * 24 + s.tx * 9;
      const tipY = s.y + s.ny * side * 24 + s.ty * 9;
      const lobe1X = px + s.tx * 11 + s.nx * side * 4;
      const lobe1Y = py + s.ty * 11 + s.ny * side * 4;
      const lobe2X = px - s.tx * 9 + s.nx * side * 8;
      const lobe2Y = py - s.ty * 9 + s.ny * side * 8;
      return `M ${s.x.toFixed(1)},${s.y.toFixed(1)} L ${px.toFixed(1)},${py.toFixed(1)} C ${lobe1X.toFixed(1)},${lobe1Y.toFixed(1)} ${(tipX + s.tx * 3).toFixed(1)},${(tipY + s.ty * 3).toFixed(1)} ${tipX.toFixed(1)},${tipY.toFixed(1)} C ${(tipX - s.tx * 5).toFixed(1)},${(tipY - s.ty * 5).toFixed(1)} ${lobe2X.toFixed(1)},${lobe2Y.toFixed(1)} ${px.toFixed(1)},${py.toFixed(1)} Z`;
    }

    case 'orchidNodes': {
      // Bamboo-like angled bract sheaths along slender orchid spike
      return [0.3, 0.56, 0.78]
        .map((t, idx) => {
          const s = sampleCubicBezier(p0, c1, c2, p3, t);
          const side = idx % 2 === 0 ? 1 : -1;
          const b1x = s.x - s.tx * 2.5 - s.nx * side * 1.4;
          const b1y = s.y - s.ty * 2.5 - s.ny * side * 1.4;
          const b2x = s.x + s.tx * 2.5 + s.nx * side * 1.4;
          const b2y = s.y + s.ty * 2.5 + s.ny * side * 1.4;
          const tipX = s.x + s.tx * 5.2 + s.nx * side * 4.2;
          const tipY = s.y + s.ty * 5.2 + s.ny * side * 4.2;
          return `M ${b1x.toFixed(1)},${b1y.toFixed(1)} L ${tipX.toFixed(1)},${tipY.toFixed(1)} L ${b2x.toFixed(1)},${b2y.toFixed(1)} Z`;
        })
        .join(' ');
    }

    case 'hydrangeaNodes': {
      // Semi-woody hydrangea stem nodes & opposite tiny buds
      return [0.28, 0.54, 0.76]
        .map((t) => {
          const s = sampleCubicBezier(p0, c1, c2, p3, t);
          const lx = s.x + s.nx * 3.2;
          const ly = s.y + s.ny * 3.2;
          const rx = s.x - s.nx * 3.2;
          const ry = s.y - s.ny * 3.2;
          return `M ${(lx - s.tx * 1.4).toFixed(1)},${(ly - s.ty * 1.4).toFixed(1)} L ${(lx + s.tx * 2.2 + s.nx * 1.6).toFixed(1)},${(ly + s.ty * 2.2 + s.ny * 1.6).toFixed(1)} L ${(rx + s.tx * 2.2 - s.nx * 1.6).toFixed(1)},${(ry + s.ty * 2.2 - s.ny * 1.6).toFixed(1)} L ${(rx - s.tx * 1.4).toFixed(1)},${(ry - s.ty * 1.4).toFixed(1)} Z`;
        })
        .join(' ');
    }

    case 'peonyLeaves': {
      // Two slender reddish-tinted herbaceous stem leaflets
      return [
        { t: 0.46, side: outSide },
        { t: 0.66, side: -outSide },
      ]
        .map(({ t, side }) => {
          const s = sampleCubicBezier(p0, c1, c2, p3, t);
          const tipX = s.x + s.tx * 11 + s.nx * side * 12;
          const tipY = s.y + s.ty * 11 + s.ny * side * 12;
          const cAx = s.x + s.tx * 8 + s.nx * side * 4;
          const cAy = s.y + s.ty * 8 + s.ny * side * 4;
          const cBx = s.x + s.tx * 2 + s.nx * side * 9;
          const cBy = s.y + s.ty * 2 + s.ny * side * 9;
          return `M ${s.x.toFixed(1)},${s.y.toFixed(1)} Q ${cAx.toFixed(1)},${cAy.toFixed(1)} ${tipX.toFixed(1)},${tipY.toFixed(1)} Q ${cBx.toFixed(1)},${cBy.toFixed(1)} ${s.x.toFixed(1)},${s.y.toFixed(1)} Z`;
        })
        .join(' ');
    }

    case 'chamomileWisps': {
      // Feathery delicate chamomile pinnae wisps
      return [0.38, 0.56, 0.72]
        .map((t, idx) => {
          const s = sampleCubicBezier(p0, c1, c2, p3, t);
          const side = idx % 2 === 0 ? 1 : -1;
          const tipX = s.x + s.tx * 6 + s.nx * side * 9;
          const tipY = s.y + s.ty * 6 + s.ny * side * 9;
          const mx = s.x + s.tx * 3.5 + s.nx * side * 4.5;
          const my = s.y + s.ty * 3.5 + s.ny * side * 4.5;
          return `M ${s.x.toFixed(1)},${s.y.toFixed(1)} Q ${(mx + s.tx * 1.4).toFixed(1)},${(my + s.ty * 1.4).toFixed(1)} ${tipX.toFixed(1)},${tipY.toFixed(1)} Q ${(mx - s.tx * 1.1).toFixed(1)},${(my - s.ty * 1.1).toFixed(1)} ${s.x.toFixed(1)},${s.y.toFixed(1)} Z`;
        })
        .join(' ');
    }

    case 'forgetmenotFine': {
      // Tiny narrow upper bracts
      return [0.64, 0.8]
        .map((t, idx) => {
          const s = sampleCubicBezier(p0, c1, c2, p3, t);
          const side = idx % 2 === 0 ? -1 : 1;
          const tipX = s.x + s.tx * 6 + s.nx * side * 6;
          const tipY = s.y + s.ty * 6 + s.ny * side * 6;
          return `M ${s.x.toFixed(1)},${s.y.toFixed(1)} Q ${(s.x + s.tx * 4 + s.nx * side * 2).toFixed(1)},${(s.y + s.ty * 4 + s.ny * side * 2).toFixed(1)} ${tipX.toFixed(1)},${tipY.toFixed(1)} Q ${(s.x + s.tx * 1.5 + s.nx * side * 4).toFixed(1)},${(s.y + s.ty * 1.5 + s.ny * side * 4).toFixed(1)} ${s.x.toFixed(1)},${s.y.toFixed(1)} Z`;
        })
        .join(' ');
    }

    case 'ranunculusSmooth':
    default:
      return '';
  }
}
