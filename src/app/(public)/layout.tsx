import { Footer } from '@/components/public/footer';
import { Navbar } from '@/components/public/navbar';
import { BackToTop } from '@/components/shared/back-to-top';
import { ScrollProgressBar } from '@/components/shared/parallax';
import { SmoothScroll } from '@/components/shared/smooth-scroll';
import { getProfile, getSettings, getSocialLinks } from '@/lib/api';

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [profile, settings, socialLinks] = await Promise.all([
    getProfile(),
    getSettings(),
    getSocialLinks(),
  ]);

  const brandName = settings.site_name || profile?.name || 'Portfolio';

  return (
    <div className="flex min-h-screen flex-col">
      <SmoothScroll />
      <ScrollProgressBar />
      <Navbar brandName={brandName} />
      <main className="flex-1">{children}</main>
      <Footer
        brandName={brandName}
        headline={profile?.headline}
        socialLinks={socialLinks}
      />
      <BackToTop />
    </div>
  );
}
