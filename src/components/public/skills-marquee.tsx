'use client';

import * as React from 'react';
import { useLanguage } from '@/components/shared/language-provider';
import { TechIcon } from '@/components/shared/tech-icon';
import type { Skill } from '@/types/api';

interface SkillsMarqueeProps {
  skills: Skill[];
}

function buildRepeatedHalf(items: Skill[], minLength = 8): Skill[] {
  if (items.length === 0) return [];
  const repeats = Math.max(1, Math.ceil(minLength / items.length));
  const out: Skill[] = [];
  for (let i = 0; i < repeats; i += 1) {
    out.push(...items);
  }
  return out;
}

const FADE_MASK_STYLE: React.CSSProperties = {
  maskImage:
    'linear-gradient(to right, transparent 0%, black 7%, black 93%, transparent 100%)',
  WebkitMaskImage:
    'linear-gradient(to right, transparent 0%, black 7%, black 93%, transparent 100%)',
};

export function SkillsMarquee({ skills }: SkillsMarqueeProps) {
  const { t } = useLanguage();
  const row1Ref = React.useRef<HTMLDivElement | null>(null);
  const row2Ref = React.useRef<HTMLDivElement | null>(null);
  const hoveredRef = React.useRef(false);

  const { row1Items, row2Items } = React.useMemo(() => {
    if (skills.length === 0) {
      return { row1Items: [], row2Items: [] };
    }
    const mid = Math.ceil(skills.length / 2);
    const first = skills.slice(0, mid);
    const second = skills.length > 1 ? skills.slice(mid) : skills;

    const half1 = buildRepeatedHalf(first, 8);
    const half2 = buildRepeatedHalf(second, 8);

    return {
      row1Items: [0, 1].flatMap((copyIdx) =>
        half1.map((skill, idx) => ({ skill, key: `r1-${skill.id}-c${copyIdx}-${idx}` }))
      ),
      row2Items: [0, 1].flatMap((copyIdx) =>
        half2.map((skill, idx) => ({ skill, key: `r2-${skill.id}-c${copyIdx}-${idx}` }))
      ),
    };
  }, [skills]);

  React.useEffect(() => {
    if (row1Items.length === 0) return;

    let offset1 = 0;
    let offset2 = 0;
    let speed1 = 38;
    let speed2 = 34;
    let initializedRow2 = false;
    let lastTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const target1 = hoveredRef.current ? 0 : 38;
      const target2 = hoveredRef.current ? 0 : 34;
      speed1 += (target1 - speed1) * Math.min(1, dt * 6);
      speed2 += (target2 - speed2) * Math.min(1, dt * 6);

      const el1 = row1Ref.current;
      if (el1) {
        const half1 = el1.scrollWidth / 2;
        if (half1 > 0) {
          offset1 = (offset1 + speed1 * dt) % half1;
          el1.style.transform = `translate3d(-${offset1.toFixed(2)}px, 0, 0)`;
        }
      }

      const el2 = row2Ref.current;
      if (el2) {
        const half2 = el2.scrollWidth / 2;
        if (half2 > 0) {
          if (!initializedRow2) {
            offset2 = half2;
            initializedRow2 = true;
          }
          offset2 -= speed2 * dt;
          if (offset2 < 0) {
            offset2 += half2;
          }
          el2.style.transform = `translate3d(-${offset2.toFixed(2)}px, 0, 0)`;
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [row1Items.length, row2Items.length]);

  if (skills.length === 0) {
    return (
      <div className="rounded-[24px] border border-border bg-white p-10 text-center text-sm text-muted dark:bg-surface">
        {t('Daftar keahlian belum ditambahkan.', 'Skills list has not been added yet.')}
      </div>
    );
  }

  return (
    <div
      className="space-y-4"
      onMouseEnter={() => {
        hoveredRef.current = true;
      }}
      onMouseLeave={() => {
        hoveredRef.current = false;
      }}
    >
      {/* Baris 1 — Bergerak halus terus-menerus ke kiri */}
      <div className="overflow-hidden py-1.5" style={FADE_MASK_STYLE}>
        <div ref={row1Ref} className="flex w-max will-change-transform">
          {row1Items.map(({ skill, key }) => (
            <div key={key} className="shrink-0 pr-3.5">
              <div className="flex items-center gap-3 rounded-2xl border border-border bg-white px-5 py-3.5 shadow-sm transition-colors hover:border-accent/60 dark:bg-surface">
                <TechIcon name={skill.name} className="h-7 w-7" />
                <span className="whitespace-nowrap font-heading text-sm font-bold text-text">
                  {skill.name}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Baris 2 — Bergerak halus terus-menerus ke kanan */}
      <div className="overflow-hidden py-1.5" style={FADE_MASK_STYLE}>
        <div ref={row2Ref} className="flex w-max will-change-transform">
          {row2Items.map(({ skill, key }) => (
            <div key={key} className="shrink-0 pr-3.5">
              <div className="flex items-center gap-3 rounded-2xl border border-border bg-white px-5 py-3.5 shadow-sm transition-colors hover:border-accent/60 dark:bg-surface">
                <TechIcon name={skill.name} className="h-7 w-7" />
                <span className="whitespace-nowrap font-heading text-sm font-bold text-text">
                  {skill.name}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
