import type { Metadata } from 'next';
import { CertificateGrid } from '@/components/public/certificate-grid';
import { PageHero } from '@/components/public/page-hero';
import { T } from '@/components/shared/language-provider';
import { Card } from '@/components/ui/card';
import { getAchievements } from '@/lib/api';

export const metadata: Metadata = {
  title: 'Prestasi',
  description: 'Penghargaan, prestasi kompetisi, dan sertifikasi profesional.',
};

export default async function AchievementsPage() {
  const achievements = await getAchievements();

  return (
    <div>
      <PageHero
        eyebrow={<T id="Penghargaan" en="Recognition" />}
        title="Prestasi"
        subtitle={<T id="Penghargaan & Sertifikasi" en="Awards & Certificates" />}
        description={
          <T
            id="Daftar pencapaian, penghargaan, dan sertifikat kompetensi yang telah diraih."
            en="A collection of achievements, awards, and verified certificates."
          />
        }
      />

      <div className="container py-12 md:py-16">
        {achievements.length > 0 ? (
          <CertificateGrid items={achievements} cardBg="white" />
        ) : (
          <Card className="rounded-[24px] py-16 text-center">
            <p className="text-base text-muted">
              <T
                id="Belum ada data prestasi atau sertifikat."
                en="No achievements or certificates added yet."
              />
            </p>
          </Card>
        )}
      </div>
    </div>
  );
}
