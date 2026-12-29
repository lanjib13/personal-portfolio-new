import type { Metadata } from 'next';
import { ContactGrid } from '@/components/public/contact-grid';
import { PageHero } from '@/components/public/page-hero';
import { T } from '@/components/shared/language-provider';
import { getProfile, getSocialLinks } from '@/lib/api';

export const metadata: Metadata = {
  title: 'Kontak',
  description: 'Kirim pesan langsung untuk pertanyaan proyek, kolaborasi, atau rekrutmen.',
};

export default async function ContactPage() {
  const [profile, socialLinks] = await Promise.all([getProfile(), getSocialLinks()]);

  return (
    <div>
      <PageHero
        eyebrow={<T id="Mari Berdiskusi" en="Let's Talk" />}
        title="Kontak"
        subtitle={<T id="Mulai Percakapan" en="Start a Conversation" />}
        description={
          <T
            id="Isi formulir di bawah ini untuk mendiskusikan proyek, tawaran kerja, atau kolaborasi."
            en="Fill out the form below to discuss projects, job opportunities, or collaborations."
          />
        }
      />

      <div className="container py-12 md:py-16">
        <ContactGrid profile={profile} socialLinks={socialLinks} />
      </div>
    </div>
  );
}
