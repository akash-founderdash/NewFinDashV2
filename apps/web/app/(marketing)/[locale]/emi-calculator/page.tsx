import { NextIntlClientProvider } from 'next-intl';
import { getMessages, getTranslations, setRequestLocale } from 'next-intl/server';
import { EnhancedEMICalculator } from '../../../../modules/emi-calculator';

interface Props {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'emiCalculator.page' });

  return {
    title: t('title'),
    description: t('description'),
    keywords: 'EMI calculator, loan calculator, monthly installment, interest calculator, loan EMI, home loan, car loan, personal loan, education loan, mortgage calculator, financial planning, loan planning, EMI planning, interest calculation, loan comparison, financial tools, banking calculator, loan affordability, monthly payment calculator, loan analysis',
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
      title: t('title'),
      description: t('description'),
      type: 'website',
      locale: locale,
      url: `${process.env.NEXT_PUBLIC_APP_URL}/${locale}/emi-calculator`,
      siteName: 'FinHatch',
      images: [
        {
          url: `${process.env.NEXT_PUBLIC_APP_URL}/og-emi-calculator.jpg`,
          width: 1200,
          height: 630,
          alt: t('title'),
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: t('title'),
      description: t('description'),
      images: [`${process.env.NEXT_PUBLIC_APP_URL}/og-emi-calculator.jpg`],
      creator: '@financialtools',
    },
    alternates: {
      canonical: `${process.env.NEXT_PUBLIC_APP_URL}/${locale}/emi-calculator`,
      languages: {
        'en': `${process.env.NEXT_PUBLIC_APP_URL}/en/emi-calculator`,
        'x-default': `${process.env.NEXT_PUBLIC_APP_URL}/en/emi-calculator`,
      },
    },
    verification: {
      google: process.env.GOOGLE_SITE_VERIFICATION,
    },
    category: 'finance',
    classification: 'FinHatch',
    other: {
      'msapplication-TileColor': '#8b5cf6',
      'theme-color': '#8b5cf6',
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

export default async function EMICalculatorRoute({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  // Get translations for client components
  const messages = await getMessages({ locale });
  const emiCalculatorMessages = pick(messages, ['emiCalculator', 'common', 'auth']);
  
  const t = await getTranslations({ locale, namespace: 'emiCalculator.page' });

  // JSON-LD structured data for SEO
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: t('title'),
    description: t('description'),
    applicationCategory: 'FinanceApplication',
    operatingSystem: 'Web',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
    featureList: [
      'EMI Calculation',
      'Loan Planning',
      'Interest Calculation',
      'Payment Breakdown',
      'Loan Comparison',
      'Financial Planning'
    ],
    url: `${process.env.NEXT_PUBLIC_APP_URL}/${locale}/emi-calculator`,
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
    usageInfo: 'Free to use EMI calculator for loan planning and financial analysis',
    keywords: 'EMI calculator, loan calculator, monthly installment, interest calculator, financial planning',
  };

  // Authentication will be handled client-side using the auth client
  // Remove hardcoded isAuthenticated value to let client-side handle it

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd),
        }}
      />
      <NextIntlClientProvider messages={emiCalculatorMessages}>
        <EnhancedEMICalculator />
      </NextIntlClientProvider>
    </>
  );
}
