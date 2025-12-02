import React from 'react';
import { AuthProvider } from '../lib/context/User.context';
import QueryProvider from '../lib/query-provider';
import Script from "next/script"; 
import { Toaster } from 'react-hot-toast';

import '../styles/index.css';

export const viewport = {
  width: 'device-width',
  initialScale: 1,
};

export const metadata = {
  title: {
    default: 'DigitalRegintel - Regulatory Intelligence Platform',
    template: 'DigitalRegintel | %s',
  },
  description:
    "Transform regulatory insight into your unfair advantage with DigitalRegintel's AI-powered regulatory intelligence platform for AI, Crypto, DeFi, and Blockchain compliance.",
  keywords:
    'regulatory intelligence, AI compliance, crypto regulation, DeFi compliance, blockchain regulatory, regulatory agent, compliance platform',

  openGraph: {
    type: 'website',
    title: {
      default: 'DigitalRegintel - Regulatory Intelligence Platform',
      template: 'DigitalRegintel | %s',
    },
    description:
      'Stay ahead of regulatory changes with AI-powered intelligence. Get personalized compliance insights for AI, Crypto, DeFi, and Blockchain sectors.',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Force light mode always - dark mode will be added later
  const themeInitScript = `(() => {try {const root = document.documentElement;root.classList.remove('dark');localStorage.setItem('theme', 'light');} catch (_) {}})();`;
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Google Analytics */}
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-HDC34T28W3"
          strategy="afterInteractive"
        />
        <Script
          id="google-analytics"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', 'G-HDC34T28W3');
            `,
          }}
        />
        <Script
          id="swan-tracking"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `(function () {
              var w = window;
              var swan = (w.swan = w.swan || []);
              if (swan.isLoaded) return;
              swan.isLoaded = true;
              swan.pk = 'cme8y6ne20005l7056qlayl5l';
              var script = document.createElement('script');
              script.type = 'text/javascript';
              script.async = true;
              script.src = 'https://script.getswan.com?pk=cme8y6ne20005l7056qlayl5l';
              var head = document.getElementsByTagName('head')[0];
              head.appendChild(script);
            })();`,
          }}
          />
      </head>
      <body>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <QueryProvider>
          <AuthProvider>{children}</AuthProvider>
        </QueryProvider>
        <Toaster 
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#363636',
              color: '#fff',
            },
            success: {
              duration: 3000,
              iconTheme: {
                primary: '#4ade80',
                secondary: '#fff',
              },
            },
            error: {
              duration: 4000,
              iconTheme: {
                primary: '#ef4444',
                secondary: '#fff',
              },
            },
          }}
        />
        <script
          type="module"
          src="https://static.rocket.new/rocket-web.js?_cfg=https%3A%2F%2Fstephans8861back.builtwithrocket.new&_be=https%3A%2F%2Fapplication.rocket.new&_v=0.1.8"
        ></script>
      </body>
    </html>
  );
}
