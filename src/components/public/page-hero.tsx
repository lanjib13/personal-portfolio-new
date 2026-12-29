import type * as React from 'react';
import Image from 'next/image';
import { ParallaxLayer } from '@/components/shared/parallax';
import { TypingText } from '@/components/shared/typing-text';
import { isValidHttpUrl } from '@/lib/utils';

interface PageHeroProps {
  eyebrow: React.ReactNode;
  title: React.ReactNode;
  subtitle: React.ReactNode;
  description?: React.ReactNode;
  photoUrl?: string | null;
}

/**
 * Header sub-halaman bernuansa alabaster hangat selaras dengan Hero (Light & Dark Mode).
 */
export function PageHero({
  eyebrow,
  title,
  subtitle,
  description,
  photoUrl,
}: PageHeroProps) {
  return (
    <section className="relative w-full overflow-hidden border-b border-border bg-[#FAF9F6] pb-12 pt-28 dark:bg-bg sm:pb-16 sm:pt-36">
      {isValidHttpUrl(photoUrl) ? (
        <ParallaxLayer
          speed={-0.1}
          scale={1.08}
          maxOffset={28}
          className="pointer-events-none absolute inset-y-0 right-0 hidden w-1/3 opacity-[0.08] lg:block"
        >
          <Image
            src={photoUrl}
            alt=""
            fill
            sizes="33vw"
            className="object-cover grayscale"
          />
        </ParallaxLayer>
      ) : null}

      <div className="container relative flex flex-col justify-between gap-8 md:flex-row md:items-end">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent sm:text-sm">
            {eyebrow}
          </p>
          <h1 className="mt-2 font-heading text-4xl font-extrabold tracking-tight text-text sm:text-5xl">
            {typeof title === 'string' ? (
              <TypingText text={title} speed={55} startImmediately />
            ) : (
              title
            )}
          </h1>
        </div>

        <div className="max-w-sm md:text-right">
          <p className="font-heading text-lg font-bold text-text sm:text-xl">
            {subtitle}
          </p>
          {description ? (
            <p className="mt-2 text-xs leading-relaxed text-muted sm:text-sm">
              {description}
            </p>
          ) : null}
        </div>
      </div>
    </section>
  );
}
