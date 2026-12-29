import type { Metadata } from 'next';
import type { CSSProperties } from 'react';
import { Inter, Playfair_Display, Plus_Jakarta_Sans } from 'next/font/google';
import { LanguageProvider } from '@/components/shared/language-provider';
import { ThemeProvider } from '@/components/shared/theme-provider';
import { getSettings } from '@/lib/api';
import { getAccentForeground, isValidHttpUrl } from '@/lib/utils';
import './globals.css';

const playfairDisplay = Playfair_Display({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-serif',
  display: 'swap',
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['500', '600', '700', '800'],
  variable: '--font-heading',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-body',
  display: 'swap',
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSettings();
  const siteName = settings.site_name || 'NATH';
  const title = settings.seo_title || `${siteName} — Portofolio Developer`;
  const description =
    settings.seo_description ||
    'Portofolio personal yang menampilkan proyek rekayasa perangkat lunak, keahlian teknis, pengalaman kerja, dan sertifikasi.';

  return {
    title: {
      default: title,
      template: `%s | ${siteName}`,
    },
    description,
    icons: isValidHttpUrl(settings.favicon_url)
      ? { icon: settings.favicon_url }
      : undefined,
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await getSettings();
  const accentColor = settings.accent_color || '#FF4D00';
  const accentForeground = getAccentForeground(accentColor);

  const cssVariables = {
    '--accent': accentColor,
    '--accent-foreground': accentForeground,
  } as CSSProperties;

  return (
    <html
      lang="id"
      suppressHydrationWarning
      style={cssVariables}
      className={`${playfairDisplay.variable} ${plusJakartaSans.variable} ${inter.variable}`}
    >
      <body className="min-h-screen font-sans antialiased">
        <ThemeProvider>
          <LanguageProvider>{children}</LanguageProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
