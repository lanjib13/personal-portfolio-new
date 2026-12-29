import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';

interface SectionHeaderProps {
  eyebrow: string;
  title: string;
  description?: string;
  href?: string;
  linkLabel?: string;
}

export function SectionHeader({
  eyebrow,
  title,
  description,
  href,
  linkLabel = 'View all',
}: SectionHeaderProps) {
  return (
    <div className="mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div className="max-w-2xl">
        <p className="mb-2 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-muted">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
          {eyebrow}
        </p>
        <h2 className="font-heading text-3xl font-bold tracking-tight text-text md:text-4xl">
          {title}
        </h2>
        {description ? <p className="mt-2.5 text-base text-muted">{description}</p> : null}
      </div>

      {href ? (
        <Link
          href={href}
          className="group inline-flex items-center gap-1.5 self-start text-sm font-semibold text-text transition-colors hover:text-accent md:self-auto"
        >
          <span>{linkLabel}</span>
          <ArrowUpRight
            className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </Link>
      ) : null}
    </div>
  );
}
