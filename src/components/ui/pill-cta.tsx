import type * as React from 'react';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';

type PillCtaVariant = 'light' | 'accent' | 'dark' | 'view';

interface PillCtaProps {
  href: string;
  label: React.ReactNode;
  variant?: PillCtaVariant;
  className?: string;
  external?: boolean;
}

/**
 * Tombol pill khas referensi Folioblox dengan ikon panah lingkaran kontras di sebelah kanan.
 */
export function PillCta({
  href,
  label,
  variant = 'accent',
  className,
  external = false,
}: PillCtaProps) {
  if (variant === 'view') {
    const content = (
      <>
        <span className="rounded-full bg-surface px-4 py-1.5 text-xs font-semibold text-text transition-colors group-hover/cta:bg-border/60">
          {label}
        </span>
        <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-accent text-accent-foreground transition-transform duration-200 group-hover/cta:translate-x-0.5">
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </span>
      </>
    );

    if (external) {
      return (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(
            'group/cta inline-flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-full',
            className
          )}
        >
          {content}
        </a>
      );
    }

    return (
      <Link
        href={href}
        className={cn(
          'group/cta inline-flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-full',
          className
        )}
      >
        {content}
      </Link>
    );
  }

  const pillClasses =
    variant === 'light'
      ? 'bg-white text-[#0B0B0D] hover:bg-white/95'
      : variant === 'dark'
        ? 'bg-[#0B0B0D] text-white hover:bg-[#1b1b20] dark:bg-white dark:text-[#0B0B0D] dark:hover:bg-white/90'
        : 'bg-accent text-accent-foreground hover:opacity-95';

  const circleClasses =
    variant === 'accent'
      ? 'bg-white text-accent'
      : 'bg-accent text-accent-foreground';

  const inner = (
    <>
      <span>{label}</span>
      <span
        className={cn(
          'inline-flex h-7 w-7 items-center justify-center rounded-full transition-transform duration-200 group-hover/cta:translate-x-0.5',
          circleClasses
        )}
      >
        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
      </span>
    </>
  );

  const shared = cn(
    'group/cta inline-flex items-center gap-3 rounded-full py-1.5 pl-5 pr-1.5 text-xs font-semibold tracking-wide shadow-sm transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent sm:text-sm',
    pillClasses,
    className
  );

  if (external) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={shared}>
        {inner}
      </a>
    );
  }

  return (
    <Link href={href} className={shared}>
      {inner}
    </Link>
  );
}
