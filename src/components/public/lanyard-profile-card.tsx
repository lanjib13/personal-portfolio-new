'use client';

import * as React from 'react';
import Image from 'next/image';
import {
  LANYARD_EVENT_NAME,
  LANYARD_STORAGE_KEY,
  getLanyardPresets,
  isValidHexColor,
  isValidLanyardColor,
  resolveLanyardPalette,
} from '@/lib/lanyard-theme';
import { cn, isValidHttpUrl } from '@/lib/utils';

interface LanyardProfileCardProps {
  name: string;
  headline?: string | null;
  photoUrl?: string | null;
  idCode?: string;
  brandText?: string;
  accentColor?: string;
  defaultColor?: string | null;
  compact?: boolean;
  className?: string;
}

function splitNameLines(raw: string): [string, string] {
  const cleaned = raw.trim().replace(/\s+/g, ' ');
  if (!cleaned) return ['NATH', ''];
  const parts = cleaned.split(' ');
  if (parts.length === 1) return [parts[0], ''];
  if (parts.length === 2) return [parts[0], parts[1]];
  return [parts.slice(0, parts.length - 1).join(' '), parts[parts.length - 1]];
}

function formatRole(headline?: string | null): string {
  if (!headline) return 'Software Developer';
  const primary = headline.split(/[|•—]/)[0]?.trim();
  return primary || 'Software Developer';
}

function getInitials(raw: string): string {
  const parts = raw.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'NA';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function rubberBand(val: number, limit: number): number {
  if (limit <= 0) return 0;
  return limit * Math.tanh(val / limit);
}

const STRAP_TEXTURE: React.CSSProperties = {
  backgroundImage:
    'repeating-linear-gradient(90deg, rgba(255,255,255,0.04) 0px, rgba(255,255,255,0.04) 1px, transparent 1px, transparent 3px), repeating-linear-gradient(0deg, rgba(0,0,0,0.08) 0px, rgba(0,0,0,0.08) 1px, transparent 1px, transparent 2px), linear-gradient(90deg, rgba(0,0,0,0.34) 0%, rgba(255,255,255,0.06) 24%, rgba(255,255,255,0.02) 50%, rgba(255,255,255,0.05) 76%, rgba(0,0,0,0.36) 100%)',
};

function BrandGlyph({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M8 1.5L14.5 8L8 14.5L1.5 8L8 1.5Z"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <rect x="6.2" y="6.2" width="3.6" height="3.6" rx="0.6" fill="currentColor" />
    </svg>
  );
}

function StrapBuckle({ compact, idPrefix }: { compact: boolean; idPrefix: string }) {
  const width = compact ? 38 : 44;
  const height = compact ? 50 : 58;
  const bodyId = `${idPrefix}-buckle-body`;
  const highlightId = `${idPrefix}-buckle-highlight`;
  const recessId = `${idPrefix}-buckle-recess`;
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 48 64"
      fill="none"
      aria-hidden="true"
      className="relative z-20 shrink-0 drop-shadow-[0_6px_8px_rgba(0,0,0,0.34)]"
    >
      <defs>
        <linearGradient id={bodyId} x1="0" y1="0" x2="48" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#3B4048" />
          <stop offset="32%" stopColor="#22252A" />
          <stop offset="70%" stopColor="#17191D" />
          <stop offset="100%" stopColor="#0E1013" />
        </linearGradient>
        <linearGradient id={highlightId} x1="24" y1="2" x2="24" y2="60" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="rgba(255,255,255,0.22)" />
          <stop offset="45%" stopColor="rgba(255,255,255,0.03)" />
          <stop offset="100%" stopColor="rgba(255,255,255,0.12)" />
        </linearGradient>
        <linearGradient id={recessId} x1="0" y1="0" x2="0" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0A0B0D" />
          <stop offset="100%" stopColor="#1E2126" />
        </linearGradient>
      </defs>

      {/* Top crossbar / strap loop */}
      <rect x="6" y="2" width="36" height="12" rx="3.5" fill={`url(#${bodyId})`} stroke="rgba(255,255,255,0.1)" strokeWidth="0.8" />
      <rect x="11" y="5" width="26" height="5" rx="1.6" fill={`url(#${recessId})`} />

      {/* Outer female buckle housing */}
      <path
        d="M8 12C5.2 12 3.5 14.1 3.8 16.9L5.2 31C5.4 33 4.8 34.8 3.9 37C3.2 38.8 4.1 40.8 5.9 41.2L8.5 41.8L8.5 51C8.5 52.8 9.9 54.2 11.7 54.2H36.3C38.1 54.2 39.5 52.8 39.5 51V41.8L42.1 41.2C43.9 40.8 44.8 38.8 44.1 37C43.2 34.8 42.6 33 42.8 31L44.2 16.9C44.5 14.1 42.8 12 40 12H8Z"
        fill={`url(#${bodyId})`}
        stroke="rgba(255,255,255,0.1)"
        strokeWidth="0.8"
      />

      {/* Left & right side squeeze-release prongs */}
      <path
        d="M6.4 20.5C6.1 24.4 6.2 29.2 6.8 33.4C7 35 8.1 36.2 9.7 36.3H11.8V19.6H8.1C7.2 19.6 6.5 19.9 6.4 20.5Z"
        fill={`url(#${recessId})`}
      />
      <path
        d="M41.6 20.5C41.9 24.4 41.8 29.2 41.2 33.4C41 35 39.9 36.2 38.3 36.3H36.2V19.6H39.9C40.8 19.6 41.5 19.9 41.6 20.5Z"
        fill={`url(#${recessId})`}
      />

      {/* Squeeze button grip tabs */}
      <path
        d="M5.6 24.5C5.3 27.6 5.5 31.2 6.1 34.2L8.9 34.2C8.4 31.2 8.2 27.6 8.5 24.5H5.6Z"
        fill="#2C3138"
      />
      <path
        d="M42.4 24.5C42.7 27.6 42.5 31.2 41.9 34.2L39.1 34.2C39.6 31.2 39.8 27.6 39.5 24.5H42.4Z"
        fill="#2C3138"
      />

      {/* Center molded shield */}
      <path
        d="M14.5 16.5H33.5V35.2C33.5 38.6 30.8 41.3 27.4 41.3H20.6C17.2 41.3 14.5 38.6 14.5 35.2V16.5Z"
        fill={`url(#${bodyId})`}
        stroke={`url(#${highlightId})`}
        strokeWidth="0.9"
      />
      {/* Diagonal matte bevel sheen */}
      <path
        d="M16 18H31L22 39.5H19.8C17.6 39.5 16 37.9 16 35.7V18Z"
        fill="rgba(255,255,255,0.045)"
      />
      {/* Bottom latch collar */}
      <rect x="6" y="50" width="36" height="12" rx="3.5" fill={`url(#${bodyId})`} stroke="rgba(255,255,255,0.1)" strokeWidth="0.8" />
      <rect x="11" y="54" width="26" height="5" rx="1.6" fill={`url(#${recessId})`} />
    </svg>
  );
}

function HolderTopBracket({ compact, idPrefix }: { compact: boolean; idPrefix: string }) {
  const width = compact ? 132 : 156;
  const height = compact ? 24 : 28;
  const bracketId = `${idPrefix}-bracket-fill`;
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 160 32"
      fill="none"
      aria-hidden="true"
      className="relative z-10 -mb-[3px] shrink-0"
    >
      <defs>
        <linearGradient id={bracketId} x1="80" y1="0" x2="80" y2="32" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#32363D" />
          <stop offset="45%" stopColor="#1E2025" />
          <stop offset="100%" stopColor="#14161A" />
        </linearGradient>
      </defs>
      {/* Molded bracket silhouette with 3 signature cutouts using evenodd fill */}
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M0 32L14 14C17.8 9.2 23.6 6.4 29.8 6.4H51L56.5 2C58.1 0.7 60.1 0 62.2 0H97.8C99.9 0 101.9 0.7 103.5 2L109 6.4H130.2C136.4 6.4 142.2 9.2 146 14L160 32H0ZM29 14C25.4 14 22.5 16.9 22.5 20.5C22.5 24.1 25.4 27 29 27H42C45.6 27 48.5 24.1 48.5 20.5C48.5 16.9 45.6 14 42 14H29ZM64 11C60.7 11 58 13.7 58 17C58 20.3 60.7 23 64 23H96C99.3 23 102 20.3 102 17C102 13.7 99.3 11 96 11H64ZM118 14C114.4 14 111.5 16.9 111.5 20.5C111.5 24.1 114.4 27 118 27H131C134.6 27 137.5 24.1 137.5 20.5C137.5 16.9 134.6 14 131 14H118Z"
        fill={`url(#${bracketId})`}
        stroke="rgba(255,255,255,0.08)"
        strokeWidth="0.9"
      />
    </svg>
  );
}

/**
 * Kartu ID Profil gantung 3D interaktif dengan tali lanyard, gesper matte black,
 * respons kursor (tilt & sway), fisika tarik-lepas pegas-pendulum, serta
 * animasi turun otomatis saat section di-scroll masuk viewport.
 */
export function LanyardProfileCard({
  name,
  headline,
  photoUrl,
  idCode = 'ID #NATH01',
  brandText = 'NATH',
  accentColor = '#FF4D00',
  defaultColor = 'obsidian',
  compact = false,
  className,
}: LanyardProfileCardProps) {
  const reactId = React.useId();
  const idPrefix = React.useMemo(() => `lanyard-${reactId.replace(/[^a-zA-Z0-9_-]/g, '')}`, [reactId]);
  const panelGradId = `${idPrefix}-panel-grad`;

  const stageRef = React.useRef<HTMLDivElement>(null);
  const dropRef = React.useRef<HTMLDivElement>(null);
  const pendulumRef = React.useRef<HTMLDivElement>(null);
  const slideGroupRef = React.useRef<HTMLDivElement>(null);
  const cardPivotRef = React.useRef<HTMLDivElement>(null);
  const badgeRef = React.useRef<HTMLDivElement>(null);
  const glareRef = React.useRef<HTMLDivElement>(null);
  const shadowRef = React.useRef<HTMLDivElement>(null);

  const [hasInteracted, setHasInteracted] = React.useState(false);
  const [selectedColor, setSelectedColor] = React.useState<string>(() =>
    isValidLanyardColor(defaultColor) ? defaultColor! : 'obsidian',
  );

  React.useEffect(() => {
    try {
      const saved = window.localStorage.getItem(LANYARD_STORAGE_KEY);
      if (isValidLanyardColor(saved)) {
        setSelectedColor(saved);
      }
    } catch {
      // Ignore storage access errors
    }

    const onCustomChange = (e: Event) => {
      const detail = (e as CustomEvent<string>).detail;
      if (isValidLanyardColor(detail)) {
        setSelectedColor(detail);
      }
    };

    const onStorageChange = (e: StorageEvent) => {
      if (e.key === LANYARD_STORAGE_KEY && isValidLanyardColor(e.newValue)) {
        setSelectedColor(e.newValue);
      }
    };

    window.addEventListener(LANYARD_EVENT_NAME, onCustomChange);
    window.addEventListener('storage', onStorageChange);
    return () => {
      window.removeEventListener(LANYARD_EVENT_NAME, onCustomChange);
      window.removeEventListener('storage', onStorageChange);
    };
  }, []);

  const handleSelectColor = React.useCallback((next: string) => {
    if (!isValidLanyardColor(next)) return;
    setSelectedColor(next);
    try {
      window.localStorage.setItem(LANYARD_STORAGE_KEY, next);
    } catch {
      // Ignore storage access errors
    }
    window.dispatchEvent(new CustomEvent(LANYARD_EVENT_NAME, { detail: next }));
  }, []);

  const presets = React.useMemo(() => getLanyardPresets(accentColor), [accentColor]);
  const palette = React.useMemo(
    () => resolveLanyardPalette(selectedColor, accentColor),
    [selectedColor, accentColor],
  );
  const isCustomHex = isValidHexColor(selectedColor);
  const customInputValue = isCustomHex ? selectedColor : palette.swatch;
  const strapGlyphColor =
    palette.id === 'obsidian' ? palette.brandGlyphColor : palette.strapText;

  const [line1, line2] = React.useMemo(() => splitNameLines(name), [name]);
  const roleLabel = React.useMemo(() => formatRole(headline), [headline]);
  const hasPhoto = isValidHttpUrl(photoUrl);

  const retractedY = compact ? -540 : -640;
  const pivotLength = compact ? 165 : 195;

  React.useEffect(() => {
    const stage = stageRef.current;
    const dropEl = dropRef.current;
    const pendulumEl = pendulumRef.current;
    const slideGroupEl = slideGroupRef.current;
    const cardPivotEl = cardPivotRef.current;
    const badgeEl = badgeRef.current;
    const glareEl = glareRef.current;
    const shadowEl = shadowRef.current;
    if (
      !stage ||
      !dropEl ||
      !pendulumEl ||
      !slideGroupEl ||
      !cardPivotEl ||
      !badgeEl
    ) {
      return;
    }

    const state = {
      isDropped: false,
      dropY: retractedY,
      dropVy: 0,
      dropTargetY: retractedY,

      x: 0,
      y: 0,
      vx: 0,
      vy: 0,

      hoverX: 0,
      hoverY: 0,
      hoverTiltX: 0,
      hoverTiltY: 0,

      tiltX: 0,
      tiltY: 0,
      tiltVx: 0,
      tiltVy: 0,

      glareX: 50,
      glareY: 32,
      glareOpacity: 0.14,
      targetGlareX: 50,
      targetGlareY: 32,
      targetGlareOpacity: 0.14,

      isDragging: false,
      pointerId: -1,
      dragStartClientX: 0,
      dragStartClientY: 0,
      dragStartX: 0,
      dragStartY: 0,
      lastClientX: 0,
      lastClientY: 0,
      lastDragTime: 0,

      inView: false,
      time: 0,
      rafId: 0,
      lastFrame: 0,
    };

    const applyTransforms = () => {
      dropEl.style.transform = `translate3d(0, ${state.dropY.toFixed(2)}px, 0)`;

      const ambientDeg =
        state.isDropped && !state.isDragging ? Math.sin(state.time * 1.15) * 0.9 : 0;
      const effectiveY = Math.max(80, pivotLength + state.y);
      const angleDeg = -Math.atan2(state.x, effectiveY) * (180 / Math.PI) + ambientDeg;
      const deltaL = Math.hypot(state.x, effectiveY) - pivotLength;

      pendulumEl.style.transform = `rotate(${angleDeg.toFixed(2)}deg)`;
      slideGroupEl.style.transform = `translate3d(0, ${deltaL.toFixed(2)}px, 0)`;

      const whipZ = clamp(-state.vx * 0.016, -12, 12);
      cardPivotEl.style.transform = `perspective(1000px) rotateX(${state.tiltX.toFixed(2)}deg) rotateY(${state.tiltY.toFixed(2)}deg) rotateZ(${whipZ.toFixed(2)}deg)`;

      if (glareEl) {
        glareEl.style.opacity = state.glareOpacity.toFixed(3);
        glareEl.style.background = `radial-gradient(circle at ${state.glareX.toFixed(1)}% ${state.glareY.toFixed(1)}%, rgba(255,255,255,0.34) 0%, rgba(255,255,255,0.08) 28%, rgba(255,255,255,0) 64%)`;
      }

      if (shadowEl) {
        const dropProgress = clamp(1 - Math.abs(state.dropY / retractedY), 0, 1);
        const shadowX = state.x * 0.65 + (state.isDropped ? Math.sin(state.time * 1.15) * 4 : 0);
        const liftFactor = clamp(1 - state.y / 220, 0.72, 1.24);
        const shadowScaleX = (0.55 + dropProgress * 0.45) * liftFactor;
        const shadowOpacity = dropProgress * clamp(0.85 - state.y / 380, 0.35, 1);
        shadowEl.style.opacity = shadowOpacity.toFixed(3);
        shadowEl.style.transform = `translate3d(calc(-50% + ${shadowX.toFixed(1)}px), 0, 0) scaleX(${shadowScaleX.toFixed(3)})`;
      }
    };

    const tick = (now: number) => {
      state.rafId = 0;
      const dt = state.lastFrame === 0 ? 0.016 : Math.min(0.032, (now - state.lastFrame) / 1000);
      state.lastFrame = now;
      state.time += dt;

      // Scroll-triggered drop spring
      const dropDiff = state.dropTargetY - state.dropY;
      const dropAcc = dropDiff * 115 - state.dropVy * 13.5;
      state.dropVy += dropAcc * dt;
      state.dropY += state.dropVy * dt;

      if (!state.isDragging) {
        const kPos = 175;
        const dPos = 10.5;
        const ax = (state.hoverX - state.x) * kPos - state.vx * dPos;
        const ay = (state.hoverY - state.y) * kPos - state.vy * dPos;
        state.vx += ax * dt;
        state.vy += ay * dt;
        state.x += state.vx * dt;
        state.y += state.vy * dt;

        const targetTiltX = state.hoverTiltX + clamp(state.vy * 0.02, -10, 10);
        const targetTiltY = state.hoverTiltY + clamp(state.vx * 0.025, -14, 14);
        const kTilt = 140;
        const dTilt = 14;
        state.tiltVx += ((targetTiltX - state.tiltX) * kTilt - state.tiltVx * dTilt) * dt;
        state.tiltVy += ((targetTiltY - state.tiltY) * kTilt - state.tiltVy * dTilt) * dt;
        state.tiltX += state.tiltVx * dt;
        state.tiltY += state.tiltVy * dt;
      } else {
        const dragTiltX = clamp(-state.vy * 0.022 + state.hoverTiltX * 0.35, -16, 16);
        const dragTiltY = clamp(state.vx * 0.028 + state.hoverTiltY * 0.35, -18, 18);
        state.tiltX += (dragTiltX - state.tiltX) * Math.min(1, dt * 14);
        state.tiltY += (dragTiltY - state.tiltY) * Math.min(1, dt * 14);
      }

      const glareLerp = Math.min(1, dt * 12);
      state.glareX += (state.targetGlareX - state.glareX) * glareLerp;
      state.glareY += (state.targetGlareY - state.glareY) * glareLerp;
      state.glareOpacity += (state.targetGlareOpacity - state.glareOpacity) * glareLerp;

      applyTransforms();

      if (state.inView || state.isDragging || Math.abs(dropDiff) > 0.5 || Math.abs(state.dropVy) > 0.5) {
        state.rafId = window.requestAnimationFrame(tick);
      } else {
        state.lastFrame = 0;
      }
    };

    const ensureLoop = () => {
      if (state.rafId === 0) {
        state.lastFrame = 0;
        state.rafId = window.requestAnimationFrame(tick);
      }
    };

    const checkScrollDrop = () => {
      const rect = stage.getBoundingClientRect();
      const vh = window.innerHeight || 800;

      if (!state.isDropped && rect.top <= vh * 0.8 && rect.bottom >= 80) {
        state.isDropped = true;
        state.dropTargetY = 0;
        state.dropVy = 120;
        state.vx += 95;
        ensureLoop();
      } else if (state.isDropped && rect.top >= vh * 1.05) {
        state.isDropped = false;
        state.dropTargetY = retractedY;
        ensureLoop();
      }
    };

    const onStagePointerMove = (e: PointerEvent) => {
      if (state.isDragging) return;
      const badgeRect = badgeEl.getBoundingClientRect();
      if (badgeRect.width === 0 || badgeRect.height === 0) return;

      const cx = badgeRect.left + badgeRect.width / 2;
      const cy = badgeRect.top + badgeRect.height / 2;
      const nx = clamp((e.clientX - cx) / (badgeRect.width * 0.85), -1, 1);
      const ny = clamp((e.clientY - cy) / (badgeRect.height * 0.85), -1, 1);

      state.hoverX = nx * 24;
      state.hoverY = ny * 12;
      state.hoverTiltY = nx * 16;
      state.hoverTiltX = -ny * 12;

      state.targetGlareX = 50 + nx * 36;
      state.targetGlareY = 40 + ny * 34;
      state.targetGlareOpacity = 0.42;

      ensureLoop();
    };

    const onStagePointerLeave = () => {
      if (state.isDragging) return;
      state.hoverX = 0;
      state.hoverY = 0;
      state.hoverTiltX = 0;
      state.hoverTiltY = 0;
      state.targetGlareX = 50;
      state.targetGlareY = 32;
      state.targetGlareOpacity = 0.14;
      ensureLoop();
    };

    const onBadgePointerDown = (e: PointerEvent) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      e.preventDefault();
      state.isDragging = true;
      state.pointerId = e.pointerId;
      state.dragStartClientX = e.clientX;
      state.dragStartClientY = e.clientY;
      state.dragStartX = state.x;
      state.dragStartY = state.y;
      state.lastClientX = e.clientX;
      state.lastClientY = e.clientY;
      state.lastDragTime = performance.now();
      state.vx = 0;
      state.vy = 0;
      state.hoverX = 0;
      state.hoverY = 0;
      state.targetGlareOpacity = 0.5;

      try {
        badgeEl.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if pointer capture is unavailable
      }
      badgeEl.style.cursor = 'grabbing';
      setHasInteracted(true);
      ensureLoop();
    };

    const onBadgePointerMove = (e: PointerEvent) => {
      if (!state.isDragging || e.pointerId !== state.pointerId) return;
      e.preventDefault();
      const now = performance.now();
      const dtDrag = Math.max(0.008, (now - state.lastDragTime) / 1000);

      const dxTotal = e.clientX - state.dragStartClientX;
      const dyTotal = e.clientY - state.dragStartClientY;
      const rawX = state.dragStartX + dxTotal;
      const rawY = state.dragStartY + dyTotal;

      state.x = rubberBand(rawX, 165);
      state.y = rawY >= 0 ? rubberBand(rawY, 115) : rubberBand(rawY, 95);

      const instVx = (e.clientX - state.lastClientX) / dtDrag;
      const instVy = (e.clientY - state.lastClientY) / dtDrag;
      state.vx = state.vx * 0.45 + clamp(instVx, -950, 950) * 0.55;
      state.vy = state.vy * 0.45 + clamp(instVy, -950, 950) * 0.55;

      state.lastClientX = e.clientX;
      state.lastClientY = e.clientY;
      state.lastDragTime = now;

      const nx = clamp(state.x / 150, -1, 1);
      const ny = clamp(state.y / 110, -1, 1);
      state.targetGlareX = 50 + nx * 38;
      state.targetGlareY = 42 + ny * 32;
      ensureLoop();
    };

    const endDrag = (e: PointerEvent) => {
      if (!state.isDragging || e.pointerId !== state.pointerId) return;
      state.isDragging = false;
      try {
        badgeEl.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore if not captured
      }
      badgeEl.style.cursor = 'grab';
      state.pointerId = -1;
      state.targetGlareX = 50;
      state.targetGlareY = 32;
      state.targetGlareOpacity = 0.14;
      ensureLoop();
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        state.inView = entry.isIntersecting;
        if (state.inView) {
          checkScrollDrop();
          ensureLoop();
        }
      },
      { rootMargin: '200px 0px 200px 0px' },
    );

    applyTransforms();
    observer.observe(stage);

    window.addEventListener('scroll', checkScrollDrop, { passive: true });
    window.addEventListener('resize', checkScrollDrop, { passive: true });
    stage.addEventListener('pointermove', onStagePointerMove);
    stage.addEventListener('pointerleave', onStagePointerLeave);
    badgeEl.addEventListener('pointerdown', onBadgePointerDown);
    badgeEl.addEventListener('pointermove', onBadgePointerMove);
    badgeEl.addEventListener('pointerup', endDrag);
    badgeEl.addEventListener('pointercancel', endDrag);

    const mountTimer = window.setTimeout(checkScrollDrop, 120);

    return () => {
      window.clearTimeout(mountTimer);
      observer.disconnect();
      if (state.rafId !== 0) window.cancelAnimationFrame(state.rafId);
      window.removeEventListener('scroll', checkScrollDrop);
      window.removeEventListener('resize', checkScrollDrop);
      stage.removeEventListener('pointermove', onStagePointerMove);
      stage.removeEventListener('pointerleave', onStagePointerLeave);
      badgeEl.removeEventListener('pointerdown', onBadgePointerDown);
      badgeEl.removeEventListener('pointermove', onBadgePointerMove);
      badgeEl.removeEventListener('pointerup', endDrag);
      badgeEl.removeEventListener('pointercancel', endDrag);
    };
  }, [pivotLength, retractedY]);

  const strapWidthClass = compact ? 'w-[30px]' : 'w-[34px]';
  const holderSizeClass = compact
    ? 'h-[312px] w-[228px]'
    : 'h-[358px] w-[258px] sm:h-[378px] sm:w-[272px]';
  const stageHeightClass = compact ? 'h-[510px]' : 'h-[615px] sm:h-[645px]';

  return (
    <div
      ref={stageRef}
      style={{ touchAction: 'pan-y' }}
      className={cn(
        'relative flex w-full select-none flex-col items-center overflow-hidden',
        stageHeightClass,
        className,
      )}
    >
      {/* Scroll-triggered drop container */}
      <div
        ref={dropRef}
        className="pointer-events-none absolute inset-x-0 top-0 flex justify-center will-change-transform"
        style={{ transform: `translate3d(0, ${retractedY}px, 0)` }}
      >
        {/* Pendulum swing anchor at top edge */}
        <div
          ref={pendulumRef}
          className="relative flex origin-top flex-col items-center will-change-transform"
        >
          {/* Radial stretch sliding assembly (strap tail + buckle + lower strap + holder) */}
          <div
            ref={slideGroupRef}
            className="relative flex flex-col items-center will-change-transform"
          >
            {/* Upper woven strap segment extending high above the stage clip */}
            <div
              className={cn(
                'relative flex flex-col items-center justify-end overflow-hidden pb-2.5',
                strapWidthClass,
                compact ? 'h-[48px]' : 'h-[64px]',
              )}
            >
              <div
                style={{ ...STRAP_TEXTURE, backgroundColor: palette.strap }}
                className={cn(
                  'absolute -top-[700px] bottom-0 left-1/2 flex -translate-x-1/2 flex-col items-center justify-end gap-12 pb-3 transition-[background-color] duration-300',
                  strapWidthClass,
                )}
              >
                {Array.from({ length: 6 }).map((_, idx) => (
                  <div
                    key={idx}
                    style={{ color: palette.strapText }}
                    className="flex shrink-0 rotate-180 items-center gap-1 text-[9.5px] font-semibold tracking-[0.22em] transition-colors duration-300 [writing-mode:vertical-rl]"
                  >
                    <BrandGlyph className="h-2.5 w-2.5" />
                    <span>{brandText}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick-release matte black plastic buckle */}
            <div className="-mt-[6px]">
              <StrapBuckle compact={compact} idPrefix={idPrefix} />
            </div>

            {/* Lower woven strap segment feeding into top bracket slot */}
            <div
              style={{ ...STRAP_TEXTURE, backgroundColor: palette.strap }}
              className={cn(
                'relative z-10 -mt-[6px] flex flex-col items-center justify-center overflow-hidden shadow-[inset_0_5px_6px_rgba(0,0,0,0.4)] transition-[background-color] duration-300',
                strapWidthClass,
                compact ? 'h-[34px]' : 'h-[44px]',
              )}
            >
              <div
                style={{ color: palette.strapText }}
                className="flex rotate-180 items-center gap-1 text-[8.5px] font-semibold tracking-[0.18em] transition-colors duration-300 [writing-mode:vertical-rl]"
              >
                <BrandGlyph className="h-2 w-2" />
                <span>{brandText}</span>
              </div>
            </div>

            {/* 3D Card Pivot (tilt & whip) */}
            <div
              ref={cardPivotRef}
              className="relative -mt-[6px] flex flex-col items-center will-change-transform"
              style={{ transformStyle: 'preserve-3d' }}
            >
              {/* Molded top mounting bracket with 3 signature holes */}
              <HolderTopBracket compact={compact} idPrefix={idPrefix} />

              {/* Grabbable rigid matte-black badge holder */}
              <div
                ref={badgeRef}
                role="img"
                aria-label={`Kartu identitas interaktif ${name}`}
                style={{ touchAction: 'none' }}
                className={cn(
                  'pointer-events-auto relative cursor-grab rounded-[20px] bg-gradient-to-br from-[#2A2E34] via-[#191B1F] to-[#111316] p-[7px] shadow-[0_24px_48px_-14px_rgba(10,20,18,0.42),0_8px_18px_-6px_rgba(0,0,0,0.3)] ring-1 ring-black/40 dark:ring-white/15',
                  holderSizeClass,
                )}
              >
                {/* Contoured left & right grip rail cutouts */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute left-0 top-[20%] z-30 h-[56%] w-[5px] rounded-r-sm bg-gradient-to-r from-[#0F1114] to-[#262A30]/70 opacity-90"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute right-0 top-[20%] z-30 h-[56%] w-[5px] rounded-l-sm bg-gradient-to-l from-[#0F1114] to-[#262A30]/70 opacity-90"
                />

                {/* Bottom-center thumb-push recess notch */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-0 left-1/2 z-30 h-[8px] w-[54px] -translate-x-1/2 rounded-t-[8px] bg-[#FAF9F6] shadow-[inset_0_2px_4px_rgba(0,0,0,0.35)] dark:bg-bg"
                />

                {/* Inner PVC ID Card */}
                <div className="relative h-full w-full overflow-hidden rounded-[13px] shadow-[inset_0_1px_0_rgba(255,255,255,0.22)]">
                  {/* Dynamic studio backdrop */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 transition-[background-image] duration-300"
                    style={{
                      backgroundImage: `radial-gradient(circle at 50% 34%, ${palette.bgLight} 0%, ${palette.bgMid} 58%, ${palette.bgDark} 100%)`,
                    }}
                  />

                  {/* Subtle top-center brand lockup */}
                  <div
                    style={{ color: palette.brandColor }}
                    className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-center justify-center gap-1.5 pt-3.5 transition-colors duration-300"
                  >
                    <span style={{ color: strapGlyphColor }}>
                      <BrandGlyph className={compact ? 'h-3.5 w-3.5' : 'h-4 w-4'} />
                    </span>
                    <span
                      className={cn(
                        'font-heading font-bold tracking-[0.06em]',
                        compact ? 'text-[13px]' : 'text-[15px]',
                      )}
                    >
                      {brandText}
                    </span>
                  </div>

                  {/* Owner Portrait (transparent cutout, full color) */}
                  <div className="pointer-events-none absolute inset-x-0 bottom-[14%] top-[14%] z-[5]">
                    {hasPhoto ? (
                      <Image
                        src={photoUrl!}
                        alt={name}
                        fill
                        unoptimized
                        draggable={false}
                        sizes={compact ? '220px' : '270px'}
                        className="object-contain object-bottom drop-shadow-[0_10px_18px_rgba(0,0,0,0.28)]"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center font-heading text-5xl font-extrabold text-white/85">
                        {getInitials(name)}
                      </div>
                    )}
                  </div>

                  {/* Lower asymmetric stepped panel */}
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[40%]">
                    <svg
                      viewBox="0 0 260 150"
                      preserveAspectRatio="none"
                      aria-hidden="true"
                      className="h-full w-full"
                    >
                      <defs>
                        <linearGradient id={panelGradId} x1="130" y1="12" x2="130" y2="150" gradientUnits="userSpaceOnUse">
                          <stop offset="0%" stopColor={palette.panelTop} />
                          <stop offset="100%" stopColor={palette.panelBottom} />
                        </linearGradient>
                      </defs>
                      <path
                        d="M 0 12 L 118 12 C 142 12, 148 56, 174 56 L 260 56 L 260 150 L 0 150 Z"
                        fill={`url(#${panelGradId})`}
                      />
                    </svg>

                    {/* Text content inside stepped panel */}
                    <div
                      style={{ color: palette.panelText }}
                      className={cn(
                        'absolute inset-0 flex flex-col justify-between transition-colors duration-300',
                        compact ? 'px-3.5 pb-3 pt-5' : 'px-4 pb-3.5 pt-6',
                      )}
                    >
                      <div className="max-w-[66%]">
                        <p
                          className={cn(
                            'font-heading font-bold leading-[1.12] tracking-tight',
                            compact ? 'text-[17px]' : 'text-[19px] sm:text-[21px]',
                          )}
                        >
                          <span className="block">{line1}</span>
                          {line2 ? <span className="block">{line2}</span> : null}
                        </p>
                      </div>

                      <div
                        style={{ color: palette.panelSubtext }}
                        className="flex items-end justify-between gap-2 text-[9px] font-semibold tracking-[0.02em] sm:text-[9.5px]"
                      >
                        <span className="truncate">{roleLabel}</span>
                        <span
                          style={{ color: palette.idAccent }}
                          className="shrink-0 font-mono text-[8.5px] font-semibold sm:text-[9px]"
                        >
                          {idCode}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Pointer-reactive specular glare */}
                  <div
                    ref={glareRef}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-20 rounded-[13px] opacity-15"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Dynamic soft ground shadow */}
      <div
        ref={shadowRef}
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute bottom-16 left-1/2 h-5 -translate-x-1/2 rounded-full blur-[10px] transition-[background-color] duration-300 will-change-transform',
          compact ? 'w-[180px]' : 'w-[220px]',
        )}
        style={{ opacity: 0, backgroundColor: palette.shadowColor }}
      />

      {/* Interactive color picker dock & cue */}
      <div className="pointer-events-auto absolute bottom-1.5 left-1/2 z-30 flex -translate-x-1/2 flex-col items-center gap-1.5">
        <div
          role="group"
          aria-label="Pilih warna kartu profil"
          className="flex items-center gap-2 rounded-full border border-border bg-surface/90 px-2.5 py-1.5 shadow-sm backdrop-blur-sm"
        >
          {presets.map((preset) => {
            const active = selectedColor === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleSelectColor(preset.id)}
                title={preset.label}
                aria-label={`Ubah warna kartu ke ${preset.label}`}
                aria-pressed={active}
                style={{ backgroundColor: preset.swatch }}
                className={cn(
                  'h-4 w-4 shrink-0 rounded-full border border-black/15 transition-transform duration-150 hover:scale-110 focus:outline-none dark:border-white/20 sm:h-[18px] sm:w-[18px]',
                  active
                    ? 'scale-110 ring-2 ring-text ring-offset-2 ring-offset-surface'
                    : '',
                )}
              />
            );
          })}

          <label
            title="Pilih warna kustom"
            aria-label="Pilih warna kustom kartu profil"
            className={cn(
              'relative flex h-4 w-4 shrink-0 cursor-pointer items-center justify-center rounded-full border border-black/15 transition-transform duration-150 hover:scale-110 dark:border-white/20 sm:h-[18px] sm:w-[18px]',
              isCustomHex
                ? 'scale-110 ring-2 ring-text ring-offset-2 ring-offset-surface'
                : '',
            )}
            style={
              isCustomHex
                ? { backgroundColor: selectedColor }
                : {
                    background:
                      'conic-gradient(#ff4d00, #f59e0b, #10b981, #0ea5e9, #6366f1, #ec4899, #ff4d00)',
                  }
            }
          >
            <input
              type="color"
              value={customInputValue}
              onChange={(e) => handleSelectColor(e.target.value.toUpperCase())}
              className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
              aria-label="Warna kustom"
            />
          </label>
        </div>

        <p
          className={cn(
            'pointer-events-none whitespace-nowrap text-[11px] font-medium tracking-wide text-muted transition-opacity duration-500',
            hasInteracted ? 'opacity-35' : 'opacity-70',
          )}
        >
          Arahkan kursor atau tarik kartu
        </p>
      </div>
    </div>
  );
}
