import React from 'react';
import '../styles/index.css';
import { SessionWrapper } from '../lib/SessionWrapper';
import { AuthProvider } from '../lib/context/User.context';

export const viewport = {
  width: 'device-width',
  initialScale: 1,
};

export const metadata = {
  title: {
    default: 'DigitalRegintel - Regulatory Intelligence Platform',
    template: 'DigitalRegintel | %s',
  },
  description: 'Transform regulatory insight into your unfair advantage with DigitalRegintel\'s AI-powered regulatory intelligence platform for AI, Crypto, DeFi, and Blockchain compliance.',
  keywords: 'regulatory intelligence, AI compliance, crypto regulation, DeFi compliance, blockchain regulatory, regulatory agent, compliance platform',
  
  openGraph: {
    type: 'website',
    title: {
      default: 'DigitalRegintel - Regulatory Intelligence Platform',
      template: 'DigitalRegintel | %s',
    },
    description: 'Stay ahead of regulatory changes with AI-powered intelligence. Get personalized compliance insights for AI, Crypto, DeFi, and Blockchain sectors.',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const themeInitScript = `(() => {try {const ls = localStorage.getItem('theme');const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;const isDark = ls ? ls === 'dark' : prefersDark;const root = document.documentElement;isDark ? root.classList.add('dark') : root.classList.remove('dark');} catch (_) {}})();`;
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <SessionWrapper>
          <AuthProvider>
            {children}
          </AuthProvider>
        </SessionWrapper>
        <script type="module" src="https://static.rocket.new/rocket-web.js?_cfg=https%3A%2F%2Fstephans8861back.builtwithrocket.new&_be=https%3A%2F%2Fapplication.rocket.new&_v=0.1.8"></script>
      </body>
    </html>
  );
}