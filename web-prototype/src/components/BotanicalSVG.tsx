import React, { useEffect, useId, useMemo, useRef } from 'react';
import {
  BOUQUET_SLOTS,
  FLOWER_MAP,
  GREENERY_MAP,
  MOOD_MAP,
  VASE_MAP,
} from '../data/botanicals';
import { BouquetConfig, FlowerId, PlacedFlower } from '../types';
import {
  applyPointerBrush,
  buildStemDetailPath,
  computeElasticStemGeometry,
  computeElasticStemPath,
  computeRotatedAttachPoint,
  createPhysicsState,
  stepBouquetPhysics,
  triggerBreezeImpulse,
  triggerDropInImpulse,
  triggerVaseShakeImpulse,
} from '../utils/physics';

interface BotanicalSVGProps {
  config: BouquetConfig;
  selectedFlowerId?: string | null;
  highlightedFlowerType?: FlowerId | null;
  onSelectFlower?: (id: string) => void;
  onMoveFlower?: (id: string, offsetX: number, offsetY: number) => void;
  interactive?: boolean;
  breezeNonce?: number;
  shakeNonce?: number;
  dropNonce?: number;
  locked?: boolean;
  compact?: boolean;
  animated?: boolean;
  paused?: boolean;
  svgRef?: React.RefObject<SVGSVGElement | null>;
  className?: string;
}

export const FlowerIconMini: React.FC<{ flowerId: FlowerId; size?: number }> = ({
  flowerId,
  size = 48,
}) => {
  const meta = FLOWER_MAP[flowerId];
  return (
    <img
      src={meta.assetUrl}
      alt={meta.name.en}
      width={size}
      height={size}
      draggable={false}
      style={{
        width: size,
        height: size,
        objectFit: 'contain',
        filter: 'drop-shadow(0 3px 5px rgba(42, 31, 26, 0.16))',
      }}
    />
  );
};

export const BotanicalSVG: React.FC<BotanicalSVGProps> = ({
  config,
  selectedFlowerId,
  highlightedFlowerType,
  onSelectFlower,
  onMoveFlower,
  interactive = false,
  breezeNonce = 0,
  shakeNonce = 0,
  dropNonce = 0,
  locked = false,
  compact = false,
  animated = true,
  paused = false,
  svgRef,
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const mood = MOOD_MAP[config.moodId];
  const vaseMeta = VASE_MAP[config.vaseId];
  const greeneryMeta = GREENERY_MAP[config.greeneryId];

  const internalSvgRef = useRef<SVGSVGElement | null>(null);
  const physicsRef = useRef(createPhysicsState());
  const flowersRef = useRef<PlacedFlower[]>(config.flowers);
  flowersRef.current = config.flowers;

  const stemGroupRefs = useRef<Map<string, SVGGElement>>(new Map());
  const headGroupRefs = useRef<Map<string, SVGGElement>>(new Map());
  const greeneryGroupRef = useRef<SVGGElement | null>(null);
  const goboShadowRef = useRef<SVGGElement | null>(null);
  const vaseBackRef = useRef<SVGGElement | null>(null);
  const vaseFrontRef = useRef<SVGGElement | null>(null);
  const petalPoolRefs = useRef<Array<SVGEllipseElement | null>>([]);

  const pointerTrackerRef = useRef<{
    lastSvgX: number;
    lastSvgY: number;
    lastTime: number;
  } | null>(null);

  const dragSessionRef = useRef<{
    id: string;
    startClientX: number;
    startClientY: number;
    startSvgX: number;
    startSvgY: number;
    baseOffsetX: number;
    baseOffsetY: number;
    moved: boolean;
  } | null>(null);

  const prevBreezeRef = useRef(breezeNonce);
  const prevShakeRef = useRef(shakeNonce);
  const prevDropRef = useRef(dropNonce);
  const prevFlowerIdsRef = useRef<Set<string>>(new Set(config.flowers.map((f) => f.id)));

  const sortedFlowers = useMemo(() => {
    return config.flowers
      .map((placed) => ({
        placed,
        slot: BOUQUET_SLOTS[placed.slotIndex] ?? BOUQUET_SLOTS[0],
      }))
      .sort((a, b) => a.slot.zIndex - b.slot.zIndex);
  }, [config.flowers]);

  const tablePetalColors = useMemo(() => {
    const colors = config.flowers.map((f) => FLOWER_MAP[f.flowerId].primaryHex);
    return [
      colors[0] ?? '#F0B6C1',
      colors[1] ?? colors[0] ?? '#BACFE6',
      colors[2] ?? colors[0] ?? '#F6DFCD',
    ];
  }, [config.flowers]);

  const computeStemAnchorX = (slotStemX: number) => {
    const ratio = vaseMeta.stemHalfSpan / 12;
    return 210 + (slotStemX - 210) * ratio;
  };

  // Keep physics bodies synchronized with current bouquet flowers & vase geometry
  useEffect(() => {
    const state = physicsRef.current;
    const activeIds = new Set(config.flowers.map((f) => f.id));

    Array.from(state.bodies.keys()).forEach((id) => {
      if (!activeIds.has(id)) {
        state.bodies.delete(id);
      }
    });

    const newlyAddedIds: string[] = [];
    config.flowers.forEach((placed, idx) => {
      const slot = BOUQUET_SLOTS[placed.slotIndex] ?? BOUQUET_SLOTS[0];
      const meta = FLOWER_MAP[placed.flowerId];
      const baseX = slot.x + (placed.offsetX ?? 0);
      const baseY = slot.y + (placed.offsetY ?? 0);
      const anchorX = computeStemAnchorX(slot.stemTargetX);
      const anchorY = 324;

      const existing = state.bodies.get(placed.id);
      if (existing) {
        existing.flowerId = placed.flowerId;
        existing.baseX = baseX;
        existing.baseY = baseY;
        existing.baseAngle = slot.angle + placed.rotationOffset;
        existing.stemAnchorX = anchorX;
        existing.stemAnchorY = anchorY;
        existing.stemAttachLocalX = meta.stemAttachLocalX;
        existing.stemAttachLocalY = meta.stemAttachLocalY;
        existing.archFactor = meta.stemStyle.archFactor;
        existing.detailKind = meta.stemStyle.detailKind;
        existing.mass = meta.physics.mass;
        existing.stiffness = meta.physics.stiffness;
        existing.damping = meta.physics.damping;
        existing.petalColor = meta.primaryHex;
      } else {
        const isNewAfterInit = !prevFlowerIdsRef.current.has(placed.id);
        state.bodies.set(placed.id, {
          id: placed.id,
          flowerId: placed.flowerId,
          baseX,
          baseY,
          baseAngle: slot.angle + placed.rotationOffset,
          stemAnchorX: anchorX,
          stemAnchorY: anchorY,
          stemAttachLocalX: meta.stemAttachLocalX,
          stemAttachLocalY: meta.stemAttachLocalY,
          archFactor: meta.stemStyle.archFactor,
          detailKind: meta.stemStyle.detailKind,
          dx: 0,
          dy: isNewAfterInit ? -42 : 0,
          vx: 0,
          vy: isNewAfterInit ? 110 : 0,
          dAngle: 0,
          vAngle: 0,
          scalePop: isNewAfterInit ? 0.62 : 1,
          vScale: isNewAfterInit ? 2.4 : 0,
          mass: meta.physics.mass,
          stiffness: meta.physics.stiffness,
          damping: meta.physics.damping,
          phaseOffset: idx * 1.15,
          petalColor: meta.primaryHex,
        });
        if (isNewAfterInit) newlyAddedIds.push(placed.id);
      }
    });

    if (newlyAddedIds.length > 0 && !locked) {
      triggerDropInImpulse(state, newlyAddedIds[newlyAddedIds.length - 1]);
    }
    prevFlowerIdsRef.current = activeIds;
  }, [config.flowers, vaseMeta.stemHalfSpan, locked]);

  // External impulse triggers (Breeze / Shake / Incoming Drop)
  useEffect(() => {
    if (breezeNonce !== prevBreezeRef.current) {
      prevBreezeRef.current = breezeNonce;
      triggerBreezeImpulse(physicsRef.current, Math.random() > 0.35 ? 1 : -1);
    }
  }, [breezeNonce]);

  useEffect(() => {
    if (shakeNonce !== prevShakeRef.current) {
      prevShakeRef.current = shakeNonce;
      triggerVaseShakeImpulse(physicsRef.current);
    }
  }, [shakeNonce]);

  useEffect(() => {
    if (dropNonce !== prevDropRef.current) {
      prevDropRef.current = dropNonce;
      triggerDropInImpulse(physicsRef.current);
    }
  }, [dropNonce]);

  // 60/120fps direct-DOM spring physics loop with visibility & lifecycle gating
  useEffect(() => {
    if (locked || !animated || paused) return undefined;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return undefined;

    let rafId = 0;
    let lastTs = performance.now();
    let prevPetalCount = 0;
    let prevVaseTilt = Number.NaN;

    const tick = (now: number) => {
      if (document.hidden) {
        rafId = 0;
        return;
      }

      const dt = (now - lastTs) / 1000;
      lastTs = now;

      const state = physicsRef.current;
      stepBouquetPhysics(state, dt, flowersRef.current);

      if (
        Number.isNaN(prevVaseTilt) ||
        Math.abs(state.vaseTilt - prevVaseTilt) > 0.004 ||
        (state.vaseTilt === 0 && prevVaseTilt !== 0)
      ) {
        prevVaseTilt = state.vaseTilt;
        const vaseTransform = `rotate(${state.vaseTilt.toFixed(2)}, 210, 425)`;
        vaseBackRef.current?.setAttribute('transform', vaseTransform);
        vaseFrontRef.current?.setAttribute('transform', vaseTransform);
      }

      if (greeneryGroupRef.current) {
        const greenTilt = state.vaseTilt * 0.5 + Math.sin(state.time * 1.15) * 1.2;
        greeneryGroupRef.current.setAttribute(
          'transform',
          `rotate(${greenTilt.toFixed(2)}, 210, 322)`
        );
      }
      if (goboShadowRef.current) {
        const shadowShiftX =
          Math.sin(state.time * 0.7) * 5 + state.gustDirection * state.gustStrength * 0.08;
        const shadowShiftY = Math.cos(state.time * 0.55) * 3;
        goboShadowRef.current.setAttribute(
          'transform',
          `translate(${shadowShiftX.toFixed(1)}, ${shadowShiftY.toFixed(1)})`
        );
      }

      // Update species-specific elastic stems, details, and flower heads
      flowersRef.current.forEach((placed) => {
        const body = state.bodies.get(placed.id);
        if (!body) return;

        const headX = body.baseX + body.dx;
        const headY = body.baseY + body.dy;
        const totalAngle = body.baseAngle + body.dAngle;
        const finalScale = placed.scale * body.scalePop;

        const stemG = stemGroupRefs.current.get(placed.id);
        if (stemG) {
          const attach = computeRotatedAttachPoint(
            headX,
            headY,
            totalAngle,
            finalScale,
            body.stemAttachLocalX,
            body.stemAttachLocalY
          );
          const geo = computeElasticStemGeometry(
            body.stemAnchorX,
            body.stemAnchorY,
            attach.x,
            attach.y,
            body.dx,
            body.dAngle,
            body.archFactor
          );
          const outerPath = stemG.children[0] as SVGPathElement | undefined;
          const innerPath = stemG.children[1] as SVGPathElement | undefined;
          const detailPath = stemG.children[2] as SVGPathElement | undefined;
          outerPath?.setAttribute('d', geo.d);
          innerPath?.setAttribute('d', geo.d);
          if (detailPath) {
            detailPath.setAttribute('d', buildStemDetailPath(body.detailKind, geo));
          }
        }

        const headG = headGroupRefs.current.get(placed.id);
        if (headG) {
          headG.setAttribute(
            'transform',
            `translate(${headX.toFixed(2)}, ${headY.toFixed(2)}) rotate(${totalAngle.toFixed(2)}) scale(${finalScale.toFixed(3)})`
          );
        }
      });

      // Sync only active/recently-retired drifting petal slots
      const activePetals = state.petals.length;
      const syncCount = Math.min(petalPoolRefs.current.length, Math.max(activePetals, prevPetalCount));
      for (let idx = 0; idx < syncCount; idx += 1) {
        const el = petalPoolRefs.current[idx];
        if (!el) continue;
        const p = state.petals[idx];
        if (!p) {
          el.setAttribute('opacity', '0');
          continue;
        }
        el.setAttribute('opacity', p.alpha.toFixed(2));
        el.setAttribute('fill', p.color);
        el.setAttribute(
          'transform',
          `translate(${p.x.toFixed(1)}, ${p.y.toFixed(1)}) rotate(${p.angle.toFixed(1)}) scale(${p.scale.toFixed(2)})`
        );
      }
      prevPetalCount = activePetals;

      rafId = requestAnimationFrame(tick);
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      } else if (!rafId) {
        lastTs = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    document.addEventListener('visibilitychange', onVisibilityChange);
    if (!document.hidden) {
      rafId = requestAnimationFrame(tick);
    }

    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [locked, animated, paused]);

  const clientToSvgCoords = (clientX: number, clientY: number) => {
    const svg = internalSvgRef.current;
    if (!svg) return { x: 210, y: 230 };
    const rect = svg.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / Math.max(1, rect.width)) * 420,
      y: ((clientY - rect.top) / Math.max(1, rect.height)) * 460,
    };
  };

  const handleSvgPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!interactive || locked) return;
    const { x, y } = clientToSvgCoords(e.clientX, e.clientY);

    if (dragSessionRef.current) {
      const drag = dragSessionRef.current;
      const dist = Math.hypot(e.clientX - drag.startClientX, e.clientY - drag.startClientY);
      if (dist > 5) {
        drag.moved = true;
      }
      const deltaSvgX = x - drag.startSvgX;
      const deltaSvgY = y - drag.startSvgY;
      physicsRef.current.dragTargetDx = Math.max(-72, Math.min(72, deltaSvgX));
      physicsRef.current.dragTargetDy = Math.max(-72, Math.min(72, deltaSvgY));
      return;
    }

    const now = performance.now();
    const prev = pointerTrackerRef.current;
    if (prev) {
      const dt = Math.max(0.008, (now - prev.lastTime) / 1000);
      const velX = (x - prev.lastSvgX) / dt;
      const velY = (y - prev.lastSvgY) / dt;
      applyPointerBrush(physicsRef.current, x, y, velX, velY);
    }
    pointerTrackerRef.current = { lastSvgX: x, lastSvgY: y, lastTime: now };
  };

  const handleSvgPointerUp = (e: React.PointerEvent<SVGSVGElement>) => {
    const drag = dragSessionRef.current;
    if (!drag) return;
    dragSessionRef.current = null;
    physicsRef.current.draggingId = null;

    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }

    if (!drag.moved) {
      onSelectFlower?.(drag.id);
      return;
    }

    const body = physicsRef.current.bodies.get(drag.id);
    if (body && onMoveFlower) {
      const nextOffsetX = Math.max(-68, Math.min(68, drag.baseOffsetX + body.dx));
      const nextOffsetY = Math.max(-68, Math.min(68, drag.baseOffsetY + body.dy));
      body.dx = 0;
      body.dy = 0;
      onMoveFlower(drag.id, Number(nextOffsetX.toFixed(1)), Number(nextOffsetY.toFixed(1)));
    }
  };

  const handleFlowerPointerDown = (
    e: React.PointerEvent<SVGGElement>,
    placed: PlacedFlower
  ) => {
    if (!interactive || locked) {
      onSelectFlower?.(placed.id);
      return;
    }
    e.stopPropagation();
    const { x, y } = clientToSvgCoords(e.clientX, e.clientY);
    dragSessionRef.current = {
      id: placed.id,
      startClientX: e.clientX,
      startClientY: e.clientY,
      startSvgX: x,
      startSvgY: y,
      baseOffsetX: placed.offsetX ?? 0,
      baseOffsetY: placed.offsetY ?? 0,
      moved: false,
    };
    physicsRef.current.draggingId = placed.id;
    physicsRef.current.dragTargetDx = 0;
    physicsRef.current.dragTargetDy = 0;
    internalSvgRef.current?.setPointerCapture(e.pointerId);
  };

  const assignRefs = (node: SVGSVGElement | null) => {
    internalSvgRef.current = node;
    if (svgRef) {
      (svgRef as React.MutableRefObject<SVGSVGElement | null>).current = node;
    }
  };

  const mouthLeftX = 210 - vaseMeta.stemHalfSpan - 5;
  const mouthRightX = 210 + vaseMeta.stemHalfSpan + 5;
  const insideVaseClipPath = `M 0,0 L 420,0 L 420,${vaseMeta.rimFrontY + 2} L ${mouthRightX},${vaseMeta.rimFrontY + 2} L ${mouthRightX},336 L ${mouthLeftX},336 L ${mouthLeftX},${vaseMeta.rimFrontY + 2} L 0,${vaseMeta.rimFrontY + 2} Z`;
  const frontLipClipPath = `M 120,460 L 120,${vaseMeta.rimSideY} Q 210,${vaseMeta.rimFrontY + 2} 300,${vaseMeta.rimSideY} L 300,460 Z`;

  return (
    <svg
      ref={assignRefs}
      viewBox="0 0 420 460"
      className={className}
      role="img"
      aria-label="Digital flower bouquet vase"
      xmlns="http://www.w3.org/2000/svg"
      style={{ touchAction: interactive ? 'pan-y' : 'auto', userSelect: 'none' }}
      onPointerMove={handleSvgPointerMove}
      onPointerUp={handleSvgPointerUp}
      onPointerCancel={handleSvgPointerUp}
      onPointerLeave={() => {
        pointerTrackerRef.current = null;
      }}
    >
      <defs>
        <linearGradient id={`bg-grad-${uid}`} x1="0" y1="0" x2="0.35" y2="1">
          <stop offset="0%" stopColor={mood.bgTop} />
          <stop offset="100%" stopColor={mood.bgBottom} />
        </linearGradient>
        <linearGradient id={`sunbeam-${uid}`} x1="0" y1="0" x2="1" y2="0.85">
          <stop offset="0%" stopColor={mood.sunlightHex} stopOpacity="0.36" />
          <stop offset="55%" stopColor={mood.sunlightHex} stopOpacity="0.1" />
          <stop offset="100%" stopColor={mood.sunlightHex} stopOpacity="0" />
        </linearGradient>
        <radialGradient id={`glow-grad-${uid}`} cx="54%" cy="46%" r="52%">
          <stop offset="0%" stopColor={mood.glowHex} stopOpacity="0.42" />
          <stop offset="100%" stopColor={mood.glowHex} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`table-grad-${uid}`} x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0%" stopColor={mood.tableTopHex} />
          <stop offset="100%" stopColor={mood.tableShadowHex} />
        </linearGradient>
        <clipPath id={`stage-clip-${uid}`}>
          <rect width="420" height="460" rx={compact ? 0 : 28} />
        </clipPath>
        <radialGradient id={`gobo-grad-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={mood.goboShadowHex} stopOpacity="0.82" />
          <stop offset="55%" stopColor={mood.goboShadowHex} stopOpacity="0.42" />
          <stop offset="100%" stopColor={mood.goboShadowHex} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`wall-shadow-grad-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={mood.goboShadowHex} stopOpacity="0.22" />
          <stop offset="60%" stopColor={mood.goboShadowHex} stopOpacity="0.09" />
          <stop offset="100%" stopColor={mood.goboShadowHex} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`vase-shadow-grad-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#261B17" stopOpacity="0.28" />
          <stop offset="58%" stopColor="#261B17" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#261B17" stopOpacity="0" />
        </radialGradient>
        <clipPath id={`inside-vase-clip-${uid}`}>
          <path d={insideVaseClipPath} />
        </clipPath>
        <clipPath id={`vase-front-lip-${uid}`}>
          <path d={frontLipClipPath} />
        </clipPath>
      </defs>

      <g clipPath={`url(#stage-clip-${uid})`}>
        {/* Sunlit plaster wall backdrop */}
        {!compact && <rect width="420" height="460" fill={`url(#bg-grad-${uid})`} />}
        <circle cx="230" cy="200" r="185" fill={`url(#glow-grad-${uid})`} />

        {/* Afternoon diagonal sunbeam & swaying dappled foliage gobo shadows */}
        {!compact && (
          <>
            <polygon points="0,0 290,0 420,380 0,240" fill={`url(#sunbeam-${uid})`} />
            <g
              ref={goboShadowRef}
              fill={`url(#gobo-grad-${uid})`}
              opacity={mood.isDark ? 0.35 : 0.24}
            >
              <ellipse cx="42" cy="48" rx="48" ry="21" transform="rotate(-24, 42, 48)" />
              <ellipse cx="98" cy="36" rx="38" ry="18" transform="rotate(14, 98, 36)" />
              <ellipse cx="64" cy="94" rx="52" ry="20" transform="rotate(-12, 64, 94)" />
              <ellipse cx="18" cy="126" rx="42" ry="19" transform="rotate(18, 18, 126)" />
              <ellipse cx="122" cy="82" rx="32" ry="16" transform="rotate(-32, 122, 82)" />
              <ellipse cx="78" cy="148" rx="36" ry="15" transform="rotate(-18, 78, 148)" />
              <ellipse cx="152" cy="34" rx="30" ry="15" transform="rotate(-20, 152, 34)" />
            </g>
            {/* Soft cast shadow of bouquet on the back wall */}
            <ellipse
              cx="236"
              cy="208"
              rx="116"
              ry="128"
              fill={`url(#wall-shadow-grad-${uid})`}
            />
          </>
        )}

        {/* Draped sunlit linen / sheer tablecloth */}
        {!compact && (
          <g>
            <path
              d="M -10,414 Q 95,402 210,410 T 430,408 L 430,466 L -10,466 Z"
              fill={`url(#table-grad-${uid})`}
            />
            <path
              d="M -10,425 Q 110,415 225,428 T 430,422 L 430,466 L -10,466 Z"
              fill="#FFFFFF"
              fillOpacity={mood.isDark ? 0.06 : 0.32}
            />
            <path
              d="M 10,446 Q 150,432 290,448 T 430,442 L 430,466 L 10,466 Z"
              fill={mood.tableShadowHex}
              fillOpacity="0.45"
            />
            <path
              d="M -10,414 Q 95,402 210,410 T 430,408"
              fill="none"
              stroke="#FFFFFF"
              strokeOpacity={mood.isDark ? 0.14 : 0.6}
              strokeWidth="1.8"
            />
          </g>
        )}

        {/* Directional afternoon cast shadow under the vase */}
        <ellipse
          cx="228"
          cy="441"
          rx="68"
          ry="11"
          fill={`url(#vase-shadow-grad-${uid})`}
          transform="rotate(4, 228, 441)"
        />
        <ellipse
          cx="212"
          cy="439"
          rx="48"
          ry="8"
          fill={`url(#vase-shadow-grad-${uid})`}
        />

        {(mood.isDark || locked) && (
          <g fill="#F8E7B4" opacity="0.58">
            <circle cx="72" cy="84" r="1.8" />
            <circle cx="348" cy="96" r="2.2" />
            <circle cx="336" cy="284" r="1.9" />
          </g>
        )}

        {/* LAYER 1: Vase back wall & rear rim + inner cavity depth shadow */}
        <g
          ref={vaseBackRef}
          style={{ cursor: interactive ? 'pointer' : 'default' }}
          onClick={(e) => {
            if (interactive && !locked) {
              e.stopPropagation();
              triggerVaseShakeImpulse(physicsRef.current);
            }
          }}
        >
          <image
            href={vaseMeta.assetUrl}
            x="130"
            y="290"
            width="160"
            height="154"
            preserveAspectRatio="xMidYMax meet"
          />
          <ellipse
            cx="210"
            cy={vaseMeta.mouthY}
            rx={vaseMeta.stemHalfSpan + 7}
            ry="4.5"
            fill="#1E1815"
            fillOpacity="0.24"
          />
        </g>

        {/* LAYER 2: Greenery & Species-Specific Stems pinned inside the vase mouth */}
        <g clipPath={`url(#inside-vase-clip-${uid})`}>
          {greeneryMeta.assetUrl && (
            <g ref={greeneryGroupRef}>
              {config.greeneryId === 'eucalyptus_lush' ? (
                <>
                  <image
                    href={greeneryMeta.assetUrl}
                    x="106.4"
                    y="61.7"
                    width="222.8"
                    height="264"
                    preserveAspectRatio="xMidYMax meet"
                    opacity="0.93"
                    transform="rotate(-18, 210, 322)"
                  />
                  <g transform="translate(210, 322) scale(-1, 1) rotate(-18) translate(-210, -322)">
                    <image
                      href={greeneryMeta.assetUrl}
                      x="106.4"
                      y="61.7"
                      width="222.8"
                      height="264"
                      preserveAspectRatio="xMidYMax meet"
                      opacity="0.93"
                    />
                  </g>
                </>
              ) : (
                <image
                  href={greeneryMeta.assetUrl}
                  x="106.4"
                  y="61.7"
                  width="222.8"
                  height="264"
                  preserveAspectRatio="xMidYMax meet"
                  opacity="0.95"
                />
              )}
            </g>
          )}

          {locked ? (
            <g opacity="0.9">
              {[0, 1, 2].map((idx) => {
                const slot = BOUQUET_SLOTS[idx];
                const anchorX = computeStemAnchorX(slot.stemTargetX);
                return (
                  <path
                    key={idx}
                    d={computeElasticStemPath(anchorX, 324, slot.x, slot.y + 18, 0, slot.angle)}
                    fill="none"
                    stroke="#5A7055"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                  />
                );
              })}
            </g>
          ) : (
            <g>
              {sortedFlowers.map(({ placed, slot }) => {
                const meta = FLOWER_MAP[placed.flowerId];
                const style = meta.stemStyle;
                const headX = slot.x + (placed.offsetX ?? 0);
                const headY = slot.y + (placed.offsetY ?? 0);
                const totalAngle = slot.angle + placed.rotationOffset;
                const attach = computeRotatedAttachPoint(
                  headX,
                  headY,
                  totalAngle,
                  placed.scale,
                  meta.stemAttachLocalX,
                  meta.stemAttachLocalY
                );
                const anchorX = computeStemAnchorX(slot.stemTargetX);
                const geo = computeElasticStemGeometry(
                  anchorX,
                  324,
                  attach.x,
                  attach.y,
                  placed.offsetX ?? 0,
                  totalAngle,
                  style.archFactor
                );
                const detailD = buildStemDetailPath(style.detailKind, geo);
                const isDimmed =
                  highlightedFlowerType != null && highlightedFlowerType !== placed.flowerId;

                return (
                  <g
                    key={`stem-${placed.id}`}
                    ref={(el) => {
                      if (el) stemGroupRefs.current.set(placed.id, el);
                      else stemGroupRefs.current.delete(placed.id);
                    }}
                    opacity={isDimmed ? 0.3 : 0.96}
                  >
                    <path
                      d={geo.d}
                      fill="none"
                      stroke={style.baseColor}
                      strokeWidth={style.width}
                      strokeLinecap="round"
                    />
                    <path
                      d={geo.d}
                      fill="none"
                      stroke={style.highlightColor}
                      strokeOpacity="0.64"
                      strokeWidth={style.highlightWidth}
                      strokeLinecap="round"
                    />
                    <path
                      d={detailD}
                      fill={style.detailColor}
                      fillOpacity="0.92"
                    />
                  </g>
                );
              })}
            </g>
          )}
        </g>

        {/* LAYER 2B: Realistic Flower Heads */}
        {locked ? (
          <g opacity="0.92">
            {[0, 1, 2].map((idx) => {
              const slot = BOUQUET_SLOTS[idx];
              return (
                <g key={idx} transform={`translate(${slot.x}, ${slot.y + 16}) rotate(${slot.angle})`}>
                  <path
                    d="M -10,4 C -12,-14 0,-22 0,-22 C 0,-22 12,-14 10,4 C 7,12 -7,12 -10,4 Z"
                    fill="#F3B4C2"
                  />
                  <path d="M -8,6 C -2,12 2,12 8,6 L 0,14 Z" fill="#5A7055" />
                </g>
              );
            })}
          </g>
        ) : (
          <g>
            {sortedFlowers.map(({ placed, slot }) => {
              const meta = FLOWER_MAP[placed.flowerId];
              const isSelected = selectedFlowerId === placed.id;
              const isDimmed =
                highlightedFlowerType != null && highlightedFlowerType !== placed.flowerId;
              const headX = slot.x + (placed.offsetX ?? 0);
              const headY = slot.y + (placed.offsetY ?? 0);
              const angle = slot.angle + placed.rotationOffset;
              const size = meta.headSize;

              return (
                <g
                  key={placed.id}
                  ref={(el) => {
                    if (el) headGroupRefs.current.set(placed.id, el);
                    else headGroupRefs.current.delete(placed.id);
                  }}
                  transform={`translate(${headX}, ${headY}) rotate(${angle}) scale(${placed.scale})`}
                  style={{
                    cursor: interactive ? 'grab' : onSelectFlower ? 'pointer' : 'default',
                    opacity: isDimmed ? 0.3 : 1,
                    touchAction: interactive && !locked ? 'none' : undefined,
                  }}
                  onPointerDown={(e) => handleFlowerPointerDown(e, placed)}
                  onClick={(e) => {
                    if (!interactive && onSelectFlower) {
                      e.stopPropagation();
                      onSelectFlower(placed.id);
                    }
                  }}
                >
                  {isSelected && (
                    <circle
                      cx="0"
                      cy="0"
                      r={size * 0.48}
                      fill="none"
                      stroke="#A8645E"
                      strokeWidth="2.4"
                      strokeDasharray="6 4"
                    />
                  )}
                  <image
                    href={meta.assetUrl}
                    x={-size / 2}
                    y={-size / 2}
                    width={size}
                    height={size}
                    preserveAspectRatio="xMidYMid meet"
                  />
                </g>
              );
            })}
          </g>
        )}

        {/* LAYER 3: Vase Front Lip & Body (masks stems & eucalyptus inside mouth) */}
        <g
          ref={vaseFrontRef}
          clipPath={`url(#vase-front-lip-${uid})`}
          style={{ cursor: interactive ? 'pointer' : 'default' }}
          onClick={(e) => {
            if (interactive && !locked) {
              e.stopPropagation();
              triggerVaseShakeImpulse(physicsRef.current);
            }
          }}
        >
          <image
            href={vaseMeta.assetUrl}
            x="130"
            y="290"
            width="160"
            height="154"
            preserveAspectRatio="xMidYMax meet"
          />
        </g>

        {/* Scattered realistic petals resting gently on the draped tablecloth */}
        {!compact && !locked && (
          <g opacity="0.92" pointerEvents="none">
            <g transform="translate(132, 434) rotate(-22)">
              <ellipse cx="2" cy="3" rx="13" ry="6" fill="#2A1E1A" fillOpacity="0.16" />
              <path
                d="M -13,0 C -8,-10 9,-9 14,-1 C 10,7 -8,8 -13,0 Z"
                fill={tablePetalColors[0]}
              />
            </g>
            <g transform="translate(284, 438) rotate(18)">
              <ellipse cx="2" cy="3" rx="11" ry="5" fill="#2A1E1A" fillOpacity="0.14" />
              <path
                d="M -11,0 C -6,-8 8,-8 12,0 C 8,6 -6,6 -11,0 Z"
                fill={tablePetalColors[1]}
              />
            </g>
            <g transform="translate(308, 427) rotate(-14) scale(0.85)">
              <ellipse cx="2" cy="2" rx="10" ry="4" fill="#2A1E1A" fillOpacity="0.12" />
              <path
                d="M -10,0 C -5,-7 7,-7 10,0 C 7,5 -5,5 -10,0 Z"
                fill={tablePetalColors[2]}
              />
            </g>
          </g>
        )}

        {/* Warm ambient lighting wash */}
        {!compact && (
          <rect
            width="420"
            height="460"
            fill={mood.sunlightHex}
            opacity={mood.id === 'golden' ? 0.08 : 0.04}
            pointerEvents="none"
          />
        )}

        {/* LAYER 4: Physics-driven Drifting Petals Pool */}
        {animated && (
          <g pointerEvents="none">
            {Array.from({ length: 24 }).map((_, idx) => (
              <ellipse
                key={idx}
                ref={(el) => {
                  petalPoolRefs.current[idx] = el;
                }}
                cx="0"
                cy="0"
                rx="5.2"
                ry="7.8"
                fill="#F0B6C1"
                opacity="0"
              />
            ))}
          </g>
        )}
      </g>
    </svg>
  );
};
