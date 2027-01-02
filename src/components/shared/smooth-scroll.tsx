'use client';

import * as React from 'react';
import { usePathname } from 'next/navigation';

const SMOOTH_SCROLL_EVENT = 'nath-smooth-scroll-to';

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function getMaxScroll(): number {
  const doc = document.documentElement;
  return Math.max(0, doc.scrollHeight - window.innerHeight);
}

function isScrollableAncestor(target: EventTarget | null, deltaY: number): boolean {
  let node = target instanceof Element ? target : null;
  while (node && node !== document.body && node !== document.documentElement) {
    const tag = node.tagName;
    if (
      tag === 'TEXTAREA' ||
      tag === 'SELECT' ||
      node.getAttribute('role') === 'dialog' ||
      node.hasAttribute('data-smooth-scroll-prevent')
    ) {
      return true;
    }

    const style = window.getComputedStyle(node);
    const overflowY = style.overflowY;
    if (
      (overflowY === 'auto' || overflowY === 'scroll') &&
      node.scrollHeight > node.clientHeight + 1
    ) {
      const canScrollDown = deltaY > 0 && node.scrollTop + node.clientHeight < node.scrollHeight - 1;
      const canScrollUp = deltaY < 0 && node.scrollTop > 1;
      if (canScrollDown || canScrollUp) {
        return true;
      }
    }

    node = node.parentElement;
  }
  return false;
}

/**
 * Menggulir halaman secara halus melalui engine SmoothScroll yang aktif.
 */
export function smoothScrollTo(top: number): void {
  if (typeof window === 'undefined') return;
  const maxScroll = getMaxScroll();
  const target = clamp(top, 0, maxScroll);
  const handled = !window.dispatchEvent(
    new CustomEvent(SMOOTH_SCROLL_EVENT, { detail: { top: target }, cancelable: true })
  );
  if (!handled) {
    window.scrollTo({ top: target, behavior: 'smooth' });
  }
}

/**
 * Smooth momentum wheel scrolling tanpa dependensi eksternal dengan
 * exponential damping independen frame-rate (60Hz / 120Hz / 144Hz).
 */
export function SmoothScroll() {
  const pathname = usePathname();
  const syncRef = React.useRef<(() => void) | null>(null);

  React.useEffect(() => {
    syncRef.current?.();
  }, [pathname]);

  React.useEffect(() => {
    if (typeof window === 'undefined') return;

    const isCoarsePointer = window.matchMedia?.('(pointer: coarse)').matches;
    let currentY = window.scrollY;
    let targetY = window.scrollY;
    let rafId = 0;
    let lastTime = 0;
    let lastProgrammaticY = -1;
    let programmaticTimer = 0;

    const stopAnimation = () => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      lastTime = 0;
    };

    const syncToNative = () => {
      stopAnimation();
      currentY = window.scrollY;
      targetY = window.scrollY;
    };
    syncRef.current = syncToNative;

    const applyScroll = (y: number) => {
      lastProgrammaticY = y;
      window.scrollTo(0, y);
      if (programmaticTimer !== 0) window.clearTimeout(programmaticTimer);
      programmaticTimer = window.setTimeout(() => {
        programmaticTimer = 0;
        lastProgrammaticY = -1;
      }, 120);
    };

    const tick = (now: number) => {
      rafId = 0;
      const dt = lastTime === 0 ? 0.016 : Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const maxScroll = getMaxScroll();
      targetY = clamp(targetY, 0, maxScroll);

      const diff = targetY - currentY;
      if (Math.abs(diff) < 0.4) {
        currentY = targetY;
        applyScroll(currentY);
        lastTime = 0;
        return;
      }

      const factor = 1 - Math.exp(-9.5 * dt);
      currentY += diff * factor;
      applyScroll(currentY);
      rafId = window.requestAnimationFrame(tick);
    };

    const startAnimation = () => {
      if (rafId === 0) {
        lastTime = 0;
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onWheel = (e: WheelEvent) => {
      if (isCoarsePointer || e.defaultPrevented || e.ctrlKey || e.metaKey) return;
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;

      let deltaY = e.deltaY;
      if (e.deltaMode === WheelEvent.DOM_DELTA_LINE) {
        deltaY *= 32;
      } else if (e.deltaMode === WheelEvent.DOM_DELTA_PAGE) {
        deltaY *= window.innerHeight;
      }
      if (Math.abs(deltaY) < 0.5) return;

      if (isScrollableAncestor(e.target, deltaY)) return;

      const maxScroll = getMaxScroll();
      if (maxScroll <= 0) return;

      e.preventDefault();

      if (rafId === 0) {
        currentY = window.scrollY;
        targetY = window.scrollY;
      }

      const maxStep = Math.max(240, window.innerHeight * 0.45);
      const clampedDelta = clamp(deltaY, -maxStep, maxStep);
      targetY = clamp(targetY + clampedDelta, 0, maxScroll);
      startAnimation();
    };

    const onNativeScroll = () => {
      if (lastProgrammaticY >= 0 && Math.abs(window.scrollY - lastProgrammaticY) < 3) {
        return;
      }
      // Jika pengguna menarik scrollbar / menekan PageDown / sentuh layar, ikuti scroll asli
      if (rafId !== 0) {
        stopAnimation();
      }
      currentY = window.scrollY;
      targetY = window.scrollY;
    };

    const onCustomScrollTo = (e: Event) => {
      const detail = (e as CustomEvent<{ top?: number }>).detail;
      if (typeof detail?.top !== 'number' || Number.isNaN(detail.top)) return;
      e.preventDefault();
      currentY = window.scrollY;
      targetY = clamp(detail.top, 0, getMaxScroll());
      startAnimation();
    };

    const onAnchorClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) {
        return;
      }
      const target = e.target instanceof Element ? e.target.closest('a[href]') : null;
      if (!target) return;
      const rawHref = target.getAttribute('href');
      if (!rawHref) return;

      let hash = '';
      if (rawHref.startsWith('#') && rawHref.length > 1) {
        hash = rawHref.slice(1);
      } else if (rawHref.startsWith('/#') && window.location.pathname === '/' && rawHref.length > 2) {
        hash = rawHref.slice(2);
      } else {
        return;
      }

      const section = document.getElementById(hash);
      if (!section) return;

      e.preventDefault();
      const scrollMargin = parseFloat(window.getComputedStyle(section).scrollMarginTop) || 0;
      const destY = section.getBoundingClientRect().top + window.scrollY - scrollMargin;
      currentY = window.scrollY;
      targetY = clamp(destY, 0, getMaxScroll());
      startAnimation();
      window.history.replaceState(null, '', `#${hash}`);
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('scroll', onNativeScroll, { passive: true });
    window.addEventListener(SMOOTH_SCROLL_EVENT, onCustomScrollTo);
    document.addEventListener('click', onAnchorClick);

    return () => {
      syncRef.current = null;
      stopAnimation();
      if (programmaticTimer !== 0) window.clearTimeout(programmaticTimer);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('scroll', onNativeScroll);
      window.removeEventListener(SMOOTH_SCROLL_EVENT, onCustomScrollTo);
      document.removeEventListener('click', onAnchorClick);
    };
  }, []);

  return null;
}
