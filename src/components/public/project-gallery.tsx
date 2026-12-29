'use client';

import { useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { isValidHttpUrl } from '@/lib/utils';
import type { ProjectImage } from '@/types/api';

interface ProjectGalleryProps {
  images: ProjectImage[];
  projectTitle: string;
}

export function ProjectGallery({ images, projectTitle }: ProjectGalleryProps) {
  const validImages = images.filter((img) => isValidHttpUrl(img.imageUrl));
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const handleClose = useCallback(() => setActiveIndex(null), []);
  const handlePrev = useCallback(() => {
    setActiveIndex((prev) =>
      prev === null ? null : (prev - 1 + validImages.length) % validImages.length
    );
  }, [validImages.length]);
  const handleNext = useCallback(() => {
    setActiveIndex((prev) => (prev === null ? null : (prev + 1) % validImages.length));
  }, [validImages.length]);

  useEffect(() => {
    if (activeIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleClose();
      if (e.key === 'ArrowLeft') handlePrev();
      if (e.key === 'ArrowRight') handleNext();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeIndex, handleClose, handlePrev, handleNext]);

  if (validImages.length === 0) return null;

  return (
    <section aria-labelledby="project-gallery-heading" className="mt-12">
      <h2 id="project-gallery-heading" className="font-heading text-2xl font-bold text-text">
        Galeri Proyek
      </h2>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        {validImages.map((image, idx) => (
          <button
            key={image.id}
            type="button"
            onClick={() => setActiveIndex(idx)}
            className="group relative aspect-[16/10] overflow-hidden rounded-[22px] border border-border bg-surface text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <Image
              src={image.imageUrl}
              alt={image.caption || `${projectTitle} tampilan ${idx + 1}`}
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            />
            {image.caption ? (
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent px-4 py-3 text-xs font-medium text-white">
                {image.caption}
              </span>
            ) : null}
          </button>
        ))}
      </div>

      {activeIndex !== null && validImages[activeIndex] ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Pratinjau gambar proyek"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
          onClick={handleClose}
        >
          <div
            className="relative max-h-[90vh] w-full max-w-5xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={handleClose}
              aria-label="Tutup pratinjau"
              className="absolute -top-12 right-0 inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-black">
              <Image
                src={validImages[activeIndex].imageUrl}
                alt={validImages[activeIndex].caption || projectTitle}
                fill
                sizes="90vw"
                className="object-contain"
              />
            </div>

            {validImages[activeIndex].caption ? (
              <p className="mt-3 text-center text-sm text-white/85">
                {validImages[activeIndex].caption}
              </p>
            ) : null}

            {validImages.length > 1 ? (
              <div className="mt-4 flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Gambar sebelumnya"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <span className="text-xs text-white/75">
                  {activeIndex + 1} / {validImages.length}
                </span>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Gambar berikutnya"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </section>
  );
}
