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
        {/* Schema Markup - SoftwareApplication */}
        <Script
          id="schema-software-application"
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "SoftwareApplication",
              "name": "DigitalRegIntel",
              "applicationCategory": "BusinessApplication",
              "applicationSubCategory": "Regulatory Compliance Software",
              "operatingSystem": "Web",
              "offers": {
                "@type": "Offer",
                "price": "395",
                "priceCurrency": "USD",
                "priceValidUntil": "2026-01-31",
                "availability": "https://schema.org/InStock",
                "url": "https://digitalregintel.com",
                "eligibleRegion": [
                  {
                    "@type": "Place",
                    "name": "United States"
                  },
                  {
                    "@type": "Place",
                    "name": "European Union"
                  }
                ]
              },
              "description": "Regulatory intelligence platform providing cited compliance answers for AI Act, MiCA, SEC digital-asset rules, and AMLR in under 60 seconds. Built for operators, founders, and Chiefs of Staff handling investor due diligence and enterprise RFPs.",
              "featureList": [
                "Real-time monitoring of 21 U.S. and EU regulatory agencies",
                "DigitalReg GPT for instant cited compliance answers",
                "Free compliance scorecard and risk assessment",
                "Weekly enforcement index and personalized regulatory briefs",
                "Coverage of Core 14 regulations including AI Act, MiCA, GDPR, SEC rules"
              ],
              "screenshot": "https://digitalregintel.com/images/digitalreg-gpt-screenshot.png",
              "aggregateRating": {
                "@type": "AggregateRating",
                "ratingValue": "4.8",
                "ratingCount": "47",
                "bestRating": "5",
                "worstRating": "1"
              },
              "provider": {
                "@type": "Organization",
                "name": "DigitalRegIntel Inc.",
                "url": "https://digitalregintel.com",
                "logo": "https://digitalregintel.com/images/logo.png",
                "description": "Regulatory intelligence platform for AI, crypto, and DeFi companies. Provides real-time monitoring and analysis of digital regulations from 21 U.S. and EU agencies.",
                "foundingDate": "2024",
                "email": "support@digitalregintel.com",
                "contactPoint": {
                  "@type": "ContactPoint",
                  "contactType": "Customer Support",
                  "email": "support@digitalregintel.com",
                  "availableLanguage": ["English"]
                },
                "areaServed": [
                  {
                    "@type": "Place",
                    "name": "United States"
                  },
                  {
                    "@type": "Place",
                    "name": "European Union"
                  }
                ],
                "knowsAbout": [
                  "EU AI Act",
                  "Markets in Crypto-Assets Regulation (MiCA)",
                  "SEC Digital Asset Securities",
                  "Anti-Money Laundering Regulation (AMLR)",
                  "GDPR",
                  "Digital Operational Resilience Act (DORA)",
                  "FTC Act Section 5",
                  "FinCEN AML BSA",
                  "CFTC Commodity Rules"
                ]
              },
              "audience": {
                "@type": "Audience",
                "audienceType": "Business professionals in AI, crypto, DeFi, and fintech",
                "geographicArea": [
                  {
                    "@type": "Place",
                    "name": "United States"
                  },
                  {
                    "@type": "Place",
                    "name": "European Union"
                  }
                ]
              }
            }),
          }}
        />
        {/* Schema Markup - FAQPage */}
        <Script
          id="schema-faq-page"
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "FAQPage",
              "mainEntity": [
                {
                  "@type": "Question",
                  "name": "Do I need a lawyer or compliance background to use DigitalRegIntel?",
                  "acceptedAnswer": {
                    "@type": "Answer",
                    "text": "No. DigitalRegIntel is built for operators, founders, and Chiefs of Staff who need compliance answers quickly. The platform provides cited answers from official regulatory sources without requiring legal expertise."
                  }
                },
                {
                  "@type": "Question",
                  "name": "Is DigitalRegIntel just ChatGPT with a wrapper?",
                  "acceptedAnswer": {
                    "@type": "Answer",
                    "text": "No. DigitalReg GPT is trained exclusively on official regulatory texts from sources like FederalRegister.gov, SEC.gov, EUR-Lex, and 21 other U.S. and EU agencies. It uses zero open-web data, eliminating hallucinations and providing cited, verifiable answers."
                  }
                },
                {
                  "@type": "Question",
                  "name": "Can I cancel my DigitalRegIntel subscription anytime?",
                  "acceptedAnswer": {
                    "@type": "Answer",
                    "text": "Yes. There are no contracts or hidden fees. You can cancel your subscription at any time."
                  }
                },
                {
                  "@type": "Question",
                  "name": "What happens after the 14-day free trial?",
                  "acceptedAnswer": {
                    "@type": "Answer",
                    "text": "After your 14-day trial, you choose between monthly billing at $395/month or annual billing at $325/month (20% savings). No credit card is required to start the trial."
                  }
                },
                {
                  "@type": "Question",
                  "name": "What's included in the free Compliance Scorecard?",
                  "acceptedAnswer": {
                    "@type": "Answer",
                    "text": "The free Scorecard provides your personalized regulatory risk score, identifies the specific regulations that apply to your business from the Core 14, and gives you prioritized next steps. No credit card or commitment required."
                  }
                }
              ]
            }),
          }}
        />
        {/* Schema Markup - Service */}
        <Script
          id="schema-service"
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "Service",
              "serviceType": "Regulatory Intelligence and Compliance Monitoring",
              "provider": {
                "@type": "Organization",
                "name": "DigitalRegIntel Inc.",
                "url": "https://digitalregintel.com"
              },
              "areaServed": [
                {
                  "@type": "Place",
                  "name": "United States"
                },
                {
                  "@type": "Place",
                  "name": "European Union"
                }
              ],
              "audience": {
                "@type": "Audience",
                "audienceType": "AI companies, crypto companies, DeFi companies, fintech startups"
              },
              "hasOfferCatalog": {
                "@type": "OfferCatalog",
                "name": "DigitalRegIntel Services",
                "itemListElement": [
                  {
                    "@type": "Offer",
                    "itemOffered": {
                      "@type": "Service",
                      "name": "Free Compliance Scorecard",
                      "description": "Personalized regulatory risk assessment identifying which of the Core 14 regulations apply to your business"
                    },
                    "price": "0",
                    "priceCurrency": "USD"
                  },
                  {
                    "@type": "Offer",
                    "itemOffered": {
                      "@type": "Service",
                      "name": "DigitalReg GPT",
                      "description": "AI-powered compliance Q&A providing cited answers from official regulatory sources in under 60 seconds"
                    }
                  },
                  {
                    "@type": "Offer",
                    "itemOffered": {
                      "@type": "Service",
                      "name": "Weekly Enforcement Index",
                      "description": "Personalized regulatory brief showing where regulators are taking enforcement actions"
                    }
                  },
                  {
                    "@type": "Offer",
                    "itemOffered": {
                      "@type": "Service",
                      "name": "Real-Time Regulatory Monitoring",
                      "description": "Customized feed tracking 21 U.S. and EU agencies across 1,100+ official documents"
                    }
                  }
                ]
              },
              "termsOfService": "https://digitalregintel.com/terms",
              "description": "DigitalRegIntel provides instant, cited compliance answers for AI Act, MiCA, SEC digital-asset rules, and other Core 14 regulations. Built for operators handling investor due diligence questionnaires and enterprise RFPs."
            }),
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
