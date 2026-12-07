import type { Metadata } from 'next';
import { type ReactNode } from 'react';
import './globals.css';
import { ThemeProvider } from './components/ThemeProvider';
import { Header } from './components/layout/Header';
import { SettingsProvider } from '@/lib/settings-context';

import { UpgradeNotificationSystem } from './components/UpgradeNotificationSystem';

const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL;
const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (vercelHost ? `https://${vercelHost}` : 'http://localhost:3000');

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Lightroom Look Analyser — AI Preset & Editing Insights',
    template: '%s | Lightroom Look Analyser'
  },
  description:
    'Upload any reference photo to reverse-engineer Adobe Lightroom slider settings, tone curves, color casts, and clean-edit recommendations in seconds.',
  openGraph: {
    title: 'Lightroom Look Analyser — Reverse-Engineer Any Lightroom Look',
    description:
      'Instant AI-assisted Lightroom slider estimates, clean-edit advice, tone curves, and .XMP preset exports from any reference photograph.',
    type: 'website',
    siteName: 'Lightroom Look Analyser',
    images: [
      {
        url: '/samples/golden-portrait.webp',
        width: 1200,
        height: 630,
        alt: 'Lightroom Look Analyser Preview'
      }
    ]
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Lightroom Look Analyser — AI Preset & Editing Insights',
    description:
      'Reverse-engineer Lightroom exposure, contrast, HSL color grading, and export-ready .XMP presets from any photo.',
    images: ['/samples/golden-portrait.webp']
  }
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="bg-background text-foreground">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <SettingsProvider>
            <Header />
            <UpgradeNotificationSystem />
            <main className="pt-16">
              {children}
            </main>
          </SettingsProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
