import type { Metadata } from "next";
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { FIRECalculatorClient } from "../../../../modules/fire-calculator/components/FIRECalculatorClient";
import { UniversalSEOEnhancement } from "../../../../modules/shared/components/UniversalSEOEnhancement";
import { Skeleton } from "../../../../modules/ui/components/skeleton";

interface FireCalculatorPageProps {
  params: Promise<{
    locale: string;
  }>;
}

export async function generateMetadata({ params }: FireCalculatorPageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'fire.page' });

  return {
    title: 'FIRE Calculator - Financial Independence Retire Early Calculator',
    description: 'Calculate when you can achieve Financial Independence and Retire Early (FIRE). Plan your path to financial freedom with our comprehensive FIRE calculator.',
    keywords: 'FIRE calculator, financial independence, retire early, financial planning, retirement calculator, financial freedom, investment calculator, early retirement, financial goals, wealth building, passive income, retirement planning',
    authors: [{ name: 'FinHatch' }],
    creator: 'FinHatch',
    publisher: 'FinHatch',
    formatDetection: {
      email: false,
      address: false,
      telephone: false,
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
    openGraph: {
      title: 'FIRE Calculator - Plan Your Financial Independence',
      description: 'Calculate when you can achieve Financial Independence and Retire Early with our comprehensive FIRE calculator.',
      type: 'website',
      locale: locale,
      url: `${process.env.NEXT_PUBLIC_APP_URL}/${locale}/fire-calculator`,
      siteName: 'FinHatch',
      images: [
        {
          url: `${process.env.NEXT_PUBLIC_APP_URL}/og-fire-calculator.jpg`,
          width: 1200,
          height: 630,
          alt: 'FIRE Calculator - Financial Independence Retire Early',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: 'FIRE Calculator - Plan Your Financial Independence',
      description: 'Calculate when you can achieve Financial Independence and Retire Early with our comprehensive FIRE calculator.',
      images: [`${process.env.NEXT_PUBLIC_APP_URL}/og-fire-calculator.jpg`],
      creator: '@financialtools',
    },
    alternates: {
      canonical: `${process.env.NEXT_PUBLIC_APP_URL}/${locale}/fire-calculator`,
      languages: {
        'en': `${process.env.NEXT_PUBLIC_APP_URL}/en/fire-calculator`,
        'de': `${process.env.NEXT_PUBLIC_APP_URL}/de/fire-calculator`,
        'x-default': `${process.env.NEXT_PUBLIC_APP_URL}/en/fire-calculator`,
      },
    },
    verification: {
      google: process.env.GOOGLE_SITE_VERIFICATION,
    },
    category: 'finance',
    classification: 'Financial Planning Tools',
    other: {
      'msapplication-TileColor': '#10b981',
      'theme-color': '#10b981',
    },
  };
}

function pick(obj: any, keys: string[]) {
  const result: any = {};
  for (const key of keys) {
    if (key in obj) {
      result[key] = obj[key];
    }
  }
  return result;
}

export default async function FireCalculatorPage({ params }: FireCalculatorPageProps) {
  const { locale } = await params;
  setRequestLocale(locale);

  // Validate locale
  if (!["en", "de"].includes(locale)) {
    notFound();
  }

  // Get translations for client components
  const messages = await getMessages({ locale });
  const fireCalculatorMessages = pick(messages, ['fire', 'common', 'auth']);

  // JSON-LD structured data for SEO
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'FIRE Calculator',
    description: 'Calculate when you can achieve Financial Independence and Retire Early (FIRE)',
    applicationCategory: 'FinanceApplication',
    operatingSystem: 'Web',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
    featureList: [
      'FIRE Calculation',
      'Retirement Planning',
      'Financial Independence Analysis',
      'Investment Projections',
      'Savings Goal Planning',
      'Early Retirement Planning'
    ],
    url: `${process.env.NEXT_PUBLIC_APP_URL}/${locale}/fire-calculator`,
    author: {
      '@type': 'Organization',
      name: 'FinHatch',
    },
    publisher: {
      '@type': 'Organization',
      name: 'FinHatch',
    },
    inLanguage: locale,
    isAccessibleForFree: true,
    usageInfo: 'Free FIRE calculator for retirement and financial independence planning',
    keywords: 'FIRE calculator, financial independence, retire early, retirement planning',
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd),
        }}
      />
      <NextIntlClientProvider messages={fireCalculatorMessages}>
        <Suspense fallback={<Skeleton />}>
          <UniversalSEOEnhancement 
            tool="fire-calculator" 
            locale={locale}
          />
        </Suspense>
        <FIRECalculatorClient />
      </NextIntlClientProvider>
    </>
  );
}