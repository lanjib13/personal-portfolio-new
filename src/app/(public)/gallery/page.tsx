import type { Metadata } from 'next';
import { GalleryGrid } from '@/components/public/gallery-grid';
import { PageHero } from '@/components/public/page-hero';
import { T } from '@/components/shared/language-provider';
import { getGallery } from '@/lib/api';

export const metadata: Metadata = {
  title: 'Galeri',
  description: 'Kumpulan dokumentasi proyek, ruang kerja kreatif, dan sorotan visual pilihan.',
};

export default async function GalleryPage() {
  const items = await getGallery();

  return (
    <div>
      <PageHero
        eyebrow={<T id="Dokumentasi" en="Documentation" />}
        title="Galeri"
        subtitle={<T id="Momen, Karya & Visual" en="Moments, Works & Visuals" />}
        description={
          <T
            id="Kumpulan dokumentasi proyek, ruang kerja kreatif, dan sorotan visual pilihan."
            en="Selected project documentation, creative moments, and visual highlights."
          />
        }
      />

      <div className="container py-12 md:py-16">
        <GalleryGrid items={items} />
      </div>
    </div>
  );
}
