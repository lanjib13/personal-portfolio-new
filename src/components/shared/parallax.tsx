'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';

type Listener = () => void;

const listeners = new Set<Listener>();
let listening = false;
let rafId = 0;

function notifyAll() {
  rafId = 0;
  listeners.forEach((fn) => fn());
}

function onScroll() {
  if (rafId !== 0) return;
  rafId = window.requestAnimationFrame(notifyAll);
}

function subscribeScroll(listener: Listener): () => void {
  listeners.add(listener);
  if (!listening && typeof window !== 'undefined') {
    listening = true;
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && listening && typeof window !== 'undefined') {
      listening = false;
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    }
  };
}

/**
 * Exponential damping independen frame-rate (60Hz / 120Hz / 144Hz).
 */
function dampFactor(lambda: number, dt: number): number {
  return 1 - Math.exp(-lambda * dt);
}

/**
 * Progress bar tipis di bagian atas viewport dengan exponential damping halus.
 */
export function ScrollProgressBar() {
  const barRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;

    const computeTarget = () => {
      const doc = document.documentElement;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      return Math.min(1, Math.max(0, window.scrollY / maxScroll));
    };

    let current = computeTarget();
    let target = current;
    let animId = 0;
    let lastTime = 0;

    const applyTransform = (val: number) => {
      bar.style.transform = `scaleX(${val.toFixed(5)})`;
    };

    const animate = (now: number) => {
      animId = 0;
      const dt = lastTime === 0 ? 0.016 : Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const diff = target - current;
      if (Math.abs(diff) < 0.0005) {
        current = target;
        applyTransform(current);
        lastTime = 0;
        return;
      }
      current += diff * dampFactor(12, dt);
      applyTransform(current);
      animId = window.requestAnimationFrame(animate);
    };

    const handleScroll = () => {
      target = computeTarget();
      if (animId === 0) {
        lastTime = 0;
        animId = window.requestAnimationFrame(animate);
      }
    };

    applyTransform(current);
    const unsub = subscribeScroll(handleScroll);

    return () => {
      unsub();
      if (animId !== 0) window.cancelAnimationFrame(animId);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2.5px] bg-transparent"
    >
      <div
        ref={barRef}
        className="h-full w-full origin-left bg-accent will-change-transform"
        style={{ transform: 'scaleX(0)' }}
      />
    </div>
  );
}

interface ParallaxLayerProps {
  children: React.ReactNode;
  speed?: number;
  axis?: 'y' | 'x';
  scale?: number;
  maxOffset?: number;
  className?: string;
}

/**
 * Lapisan parallax berbasis GPU (translate3d) dengan anchor statis agar tidak
 * mengalami self-feedback damping serta exponential damping independen frame-rate.
 */
export function ParallaxLayer({
  children,
  speed = 0.14,
  axis = 'y',
  scale = 1,
  maxOffset = 120,
  className,
}: ParallaxLayerProps) {
  const anchorRef = React.useRef<HTMLDivElement>(null);
  const innerRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const anchor = anchorRef.current;
    const inner = innerRef.current;
    if (!anchor || !inner) return;

    const computeTarget = () => {
      const rect = anchor.getBoundingClientRect();
      const viewportCenter = window.innerHeight / 2;
      const elementCenter = rect.top + rect.height / 2;
      const delta = elementCenter - viewportCenter;
      const rawOffset = delta * speed;
      return Math.max(-maxOffset, Math.min(maxOffset, rawOffset));
    };

    let current = computeTarget();
    let target = current;
    let animId = 0;
    let lastTime = 0;

    const applyTransform = (val: number) => {
      if (axis === 'x') {
        inner.style.transform = `translate3d(${val.toFixed(2)}px, 0, 0) scale(${scale})`;
      } else {
        inner.style.transform = `translate3d(0, ${val.toFixed(2)}px, 0) scale(${scale})`;
      }
    };

    const animate = (now: number) => {
      animId = 0;
      const dt = lastTime === 0 ? 0.016 : Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const diff = target - current;
      if (Math.abs(diff) < 0.05) {
        current = target;
        applyTransform(current);
        lastTime = 0;
        return;
      }
      current += diff * dampFactor(10, dt);
      applyTransform(current);
      animId = window.requestAnimationFrame(animate);
    };

    const handleScroll = () => {
      target = computeTarget();
      if (animId === 0) {
        lastTime = 0;
        animId = window.requestAnimationFrame(animate);
      }
    };

    applyTransform(current);
    const unsub = subscribeScroll(handleScroll);

    return () => {
      unsub();
      if (animId !== 0) window.cancelAnimationFrame(animId);
    };
  }, [axis, maxOffset, scale, speed]);

  return (
    <div ref={anchorRef} className={className}>
      <div
        ref={innerRef}
        className="h-full w-full will-change-transform"
        style={scale !== 1 ? { transform: `scale(${scale})` } : undefined}
      >
        {children}
      </div>
    </div>
  );
}

interface ParallaxTextBandProps {
  text: string;
  direction?: 'left' | 'right';
  travel?: number;
}

/**
 * Pita tipografi kinetik horizontal yang bergeser tegas dan mulus saat scroll.
 */
export function ParallaxTextBand({
  text,
  direction = 'left',
  travel = 520,
}: ParallaxTextBandProps) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const trackRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    const container = containerRef.current;
    const track = trackRef.current;
    if (!container || !track) return;

    const sign = direction === 'left' ? -1 : 1;

    const computeTarget = () => {
      const rect = container.getBoundingClientRect();
      const progress = (window.innerHeight - rect.top) / (window.innerHeight + rect.height);
      const clamped = Math.max(0, Math.min(1, progress));
      return (clamped - 0.5) * travel * sign;
    };

    let current = computeTarget();
    let target = current;
    let animId = 0;
    let lastTime = 0;

    const applyTransform = (val: number) => {
      track.style.transform = `translate3d(${val.toFixed(2)}px, 0, 0)`;
    };

    const animate = (now: number) => {
      animId = 0;
      const dt = lastTime === 0 ? 0.016 : Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const diff = target - current;
      if (Math.abs(diff) < 0.05) {
        current = target;
        applyTransform(current);
        lastTime = 0;
        return;
      }
      current += diff * dampFactor(9, dt);
      applyTransform(current);
      animId = window.requestAnimationFrame(animate);
    };

    const handleScroll = () => {
      target = computeTarget();
      if (animId === 0) {
        lastTime = 0;
        animId = window.requestAnimationFrame(animate);
      }
    };

    applyTransform(current);
    const unsub = subscribeScroll(handleScroll);

    return () => {
      unsub();
      if (animId !== 0) window.cancelAnimationFrame(animId);
    };
  }, [direction, travel]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="overflow-hidden border-y border-border bg-surface/60 py-4 select-none sm:py-5"
    >
      <div
        ref={trackRef}
        className="flex w-max -ml-[280px] whitespace-nowrap font-heading text-xs font-bold uppercase tracking-[0.26em] text-muted will-change-transform sm:text-sm"
      >
        {Array.from({ length: 10 }).map((_, idx) => (
          <React.Fragment key={idx}>
            <span className="mx-6">{text}</span>
            {idx < 9 ? <span className="mx-6 text-accent">•</span> : null}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}

interface ParallaxSectionWatermarkProps {
  text: string;
  direction?: 'left' | 'right';
  speedY?: number;
  travelX?: number;
  className?: string;
}

/**
 * Watermark tipografi raksasa di latar section yang bergerak vertikal & horizontal
 * dengan kecepatan berbeda saat halaman di-scroll.
 */
export function ParallaxSectionWatermark({
  text,
  direction = 'left',
  speedY = 0.24,
  travelX = 260,
  className,
}: ParallaxSectionWatermarkProps) {
  const anchorRef = React.useRef<HTMLDivElement>(null);
  const textRef = React.useRef<HTMLSpanElement>(null);

  React.useEffect(() => {
    const anchor = anchorRef.current;
    const node = textRef.current;
    if (!anchor || !node) return;

    const signX = direction === 'left' ? -1 : 1;

    const computeTarget = () => {
      const rect = anchor.getBoundingClientRect();
      const viewportCenter = window.innerHeight / 2;
      const elementCenter = rect.top + rect.height / 2;
      const deltaY = elementCenter - viewportCenter;
      const y = Math.max(-130, Math.min(130, deltaY * speedY));

      const progress = (window.innerHeight - rect.top) / (window.innerHeight + rect.height);
      const clamped = Math.max(0, Math.min(1, progress));
      const x = (clamped - 0.5) * travelX * signX;

      return { x, y };
    };

    let current = computeTarget();
    let target = current;
    let animId = 0;
    let lastTime = 0;

    const applyTransform = (pos: { x: number; y: number }) => {
      node.style.transform = `translate3d(${pos.x.toFixed(2)}px, ${pos.y.toFixed(2)}px, 0)`;
    };

    const animate = (now: number) => {
      animId = 0;
      const dt = lastTime === 0 ? 0.016 : Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const dx = target.x - current.x;
      const dy = target.y - current.y;
      if (Math.abs(dx) < 0.05 && Math.abs(dy) < 0.05) {
        current = target;
        applyTransform(current);
        lastTime = 0;
        return;
      }
      const k = dampFactor(8.5, dt);
      current = {
        x: current.x + dx * k,
        y: current.y + dy * k,
      };
      applyTransform(current);
      animId = window.requestAnimationFrame(animate);
    };

    const handleScroll = () => {
      target = computeTarget();
      if (animId === 0) {
        lastTime = 0;
        animId = window.requestAnimationFrame(animate);
      }
    };

    applyTransform(current);
    const unsub = subscribeScroll(handleScroll);

    return () => {
      unsub();
      if (animId !== 0) window.cancelAnimationFrame(animId);
    };
  }, [direction, speedY, travelX]);

  return (
    <div
      ref={anchorRef}
      aria-hidden="true"
      className={cn(
        'pointer-events-none select-none absolute inset-0 z-0 flex items-center justify-center overflow-hidden',
        className
      )}
    >
      <span
        ref={textRef}
        className="whitespace-nowrap font-heading text-[18vw] font-extrabold uppercase leading-none tracking-tighter text-text/[0.045] will-change-transform dark:text-white/[0.045]"
      >
        {text}
      </span>
    </div>
  );
}

interface ScrollRevealProps {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}

/**
 * Animasi reveal sinematik saat elemen memasuki viewport menggunakan IntersectionObserver.
 */
export function ScrollReveal({ children, delay = 0, className }: ScrollRevealProps) {
  const ref = React.useRef<HTMLDivElement>(null);
  const [visible, setVisible] = React.useState(false);

  React.useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={cn(
        'transition-all duration-[850ms] ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform',
        visible ? 'translate-y-0 scale-100 opacity-100' : 'translate-y-7 scale-[0.985] opacity-0',
        className
      )}
    >
      {children}
    </div>
  );
}
