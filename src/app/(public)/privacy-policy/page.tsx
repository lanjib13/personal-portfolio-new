import type { Metadata } from 'next';
import { PageHero } from '@/components/public/page-hero';
import { Card } from '@/components/ui/card';
import { getSettings } from '@/lib/api';

export const metadata: Metadata = {
  title: 'Kebijakan Privasi',
  description: 'Kebijakan privasi penggunaan data pengunjung dan formulir kontak.',
};

export default async function PrivacyPolicyPage() {
  const settings = await getSettings();
  const customPolicy = settings.privacy_policy_content?.trim();
  const siteName = settings.site_name || 'Portofolio Personal';

  return (
    <div>
      <PageHero
        eyebrow="Ketentuan"
        title="Kebijakan Privasi"
        subtitle="Perlindungan Data Pengunjung"
        description={`Bagaimana ${siteName} mengelola informasi yang Anda kirimkan melalui website ini.`}
      />

      <div className="container py-12 md:py-16">
        <Card className="max-w-3xl rounded-[24px] p-8">
          {customPolicy ? (
            <div className="whitespace-pre-line text-base leading-relaxed text-muted">
              {customPolicy}
            </div>
          ) : (
            <div className="space-y-6 text-sm leading-relaxed text-muted sm:text-base">
              <section>
                <h2 className="font-heading text-lg font-bold text-text">1. Informasi yang Dikumpulkan</h2>
                <p className="mt-2">
                  Website ini hanya mengumpulkan data pribadi yang Anda kirimkan secara sukarela
                  melalui formulir kontak, yaitu nama, alamat email, subjek, dan isi pesan.
                </p>
              </section>

              <section>
                <h2 className="font-heading text-lg font-bold text-text">2. Penggunaan Informasi</h2>
                <p className="mt-2">
                  Informasi yang Anda kirimkan digunakan semata-mata untuk menanggapi pertanyaan,
                  diskusi proyek, atau peluang kolaborasi profesional. Data Anda tidak dijual atau
                  dibagikan ke pihak ketiga untuk keperluan pemasaran.
                </p>
              </section>

              <section>
                <h2 className="font-heading text-lg font-bold text-text">3. Penyimpanan &amp; Penghapusan</h2>
                <p className="mt-2">
                  Pesan disimpan secara aman di database yang terlindungi autentikasi admin. Anda
                  dapat meminta penghapusan pesan atau data kontak Anda kapan saja melalui email atau
                  halaman Kontak.
                </p>
              </section>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
