'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import type { Technology } from '@/types/api';

interface ProjectsFilterProps {
  technologies: Technology[];
  initialSearch?: string;
  initialTechnology?: string;
}

export function ProjectsFilter({
  technologies,
  initialSearch = '',
  initialTechnology = '',
}: ProjectsFilterProps) {
  const router = useRouter();
  const [search, setSearch] = useState(initialSearch);

  const navigateWith = (nextSearch: string, nextTech: string) => {
    const params = new URLSearchParams();
    if (nextSearch.trim()) params.set('search', nextSearch.trim());
    if (nextTech) params.set('technology', nextTech);
    const qs = params.toString();
    router.push(`/projects${qs ? `?${qs}` : ''}`);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    navigateWith(search, initialTechnology);
  };

  const handleReset = () => {
    setSearch('');
    router.push('/projects');
  };

  return (
    <div className="mb-10 space-y-5 rounded-[24px] border border-border bg-surface p-5 sm:p-6">
      <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
            aria-hidden="true"
          />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari proyek berdasarkan judul atau ringkasan..."
            aria-label="Cari proyek"
            className="pl-10"
          />
        </div>
        <div className="flex gap-2">
          <Button type="submit" variant="primary" className="rounded-full">
            Cari
          </Button>
          {initialSearch || initialTechnology ? (
            <Button type="button" variant="outline" onClick={handleReset} className="rounded-full">
              <X className="h-4 w-4" />
              <span>Reset</span>
            </Button>
          ) : null}
        </div>
      </form>

      {technologies.length > 0 ? (
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 text-xs font-semibold uppercase tracking-wider text-muted">
            Teknologi:
          </span>
          <button
            type="button"
            onClick={() => navigateWith(search, '')}
            className={cn(
              'rounded-full border px-3 py-1 text-xs font-medium transition-colors',
              !initialTechnology
                ? 'border-accent bg-accent text-accent-foreground'
                : 'border-border bg-bg text-muted hover:text-text'
            )}
          >
            Semua
          </button>
          {technologies.map((tech) => {
            const selected = initialTechnology.toLowerCase() === tech.slug.toLowerCase();
            return (
              <button
                key={tech.id}
                type="button"
                onClick={() => navigateWith(search, selected ? '' : tech.slug)}
                className={cn(
                  'rounded-full border px-3 py-1 text-xs font-medium transition-colors',
                  selected
                    ? 'border-accent bg-accent text-accent-foreground'
                    : 'border-border bg-bg text-muted hover:text-text'
                )}
              >
                {tech.name}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
