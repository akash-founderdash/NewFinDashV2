import { Clock, Timer, Zap } from "lucide-react";
import type { Metadata } from "next";
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import { Suspense } from "react";
import { MoneyDurationCalculatorClient } from "../../../../modules/money-duration/components/MoneyDurationCalculatorClient";
import { UniversalSEOEnhancement } from "../../../../modules/shared/components/UniversalSEOEnhancement";
import { Card, CardContent } from "../../../../modules/ui/components/card";
import { Skeleton } from "../../../../modules/ui/components/skeleton";

interface MoneyDurationPageProps {
	params: Promise<{
		locale: string;
	}>;
}

export async function generateMetadata({ params }: MoneyDurationPageProps): Promise<Metadata> {
  const { locale } = await params;

  return {
    title: 'How Long Will My Money Last? - Money Duration Calculator',
    description: 'Calculate how long your savings will last based on your monthly expenses and income. Plan your financial future with our money duration calculator.',
    keywords: 'money duration calculator, savings calculator, how long will money last, financial planning, retirement planning, budget planning, expense calculator, financial duration, money management, cash flow calculator',
    authors: [{ name: 'FinDash' }],
    creator: 'FinDash',
    publisher: 'FinDash',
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
      title: 'Money Duration Calculator - How Long Will Your Money Last?',
      description: 'Calculate how long your savings will last based on your monthly expenses and income. Free financial planning tool.',
      type: 'website',
      locale: locale,
      url: `${process.env.NEXT_PUBLIC_APP_URL}/${locale}/money-duration`,
      siteName: 'FinDash',
      images: [
        {
          url: `${process.env.NEXT_PUBLIC_APP_URL}/og-money-duration.jpg`,
          width: 1200,
          height: 630,
          alt: 'Money Duration Calculator - How Long Will Your Money Last?',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: 'Money Duration Calculator - How Long Will Your Money Last?',
      description: 'Calculate how long your savings will last based on your monthly expenses and income.',
      images: [`${process.env.NEXT_PUBLIC_APP_URL}/og-money-duration.jpg`],
      creator: '@financialtools',
    },
    alternates: {
      canonical: `${process.env.NEXT_PUBLIC_APP_URL}/${locale}/money-duration`,
      languages: {
        'en': `${process.env.NEXT_PUBLIC_APP_URL}/en/money-duration`,
        'x-default': `${process.env.NEXT_PUBLIC_APP_URL}/en/money-duration`,
      },
    },
    verification: {
      google: process.env.GOOGLE_SITE_VERIFICATION,
    },
    category: 'finance',
    classification: 'Financial Planning Tools',
    other: {
      'msapplication-TileColor': '#3b82f6',
      'theme-color': '#3b82f6',
    },
  };
}

export default async function MoneyDurationPage({ params }: MoneyDurationPageProps) {
	const { locale } = await params;
	setRequestLocale(locale);
	
	const t = await getTranslations("moneyDuration");

	// Get translations for client components
	const messages = await getMessages({ locale });
	const moneyDurationMessages = {
		moneyDuration: (messages as any).moneyDuration || {},
		common: (messages as any).common || {},
		auth: (messages as any).auth || {},
	};

	// JSON-LD structured data for SEO
	const jsonLd = {
		'@context': 'https://schema.org',
		'@type': 'WebApplication',
		name: 'Money Duration Calculator',
		description: 'Calculate how long your savings will last based on your monthly expenses and income',
		applicationCategory: 'FinanceApplication',
		operatingSystem: 'Web',
		offers: {
			'@type': 'Offer',
			price: '0',
			priceCurrency: 'USD',
		},
		featureList: [
			'Money Duration Calculation',
			'Savings Analysis',
			'Expense Planning',
			'Financial Duration Planning',
			'Cash Flow Analysis',
			'Retirement Planning'
		],
		url: `${process.env.NEXT_PUBLIC_APP_URL}/${locale}/money-duration`,
		author: {
			'@type': 'Organization',
			name: 'FinDash',
		},
		publisher: {
			'@type': 'Organization',
			name: 'FinDash',
		},
		inLanguage: locale,
		isAccessibleForFree: true,
		usageInfo: 'Free money duration calculator for financial planning and cash flow analysis',
		keywords: 'money duration calculator, savings calculator, financial planning',
	};
	
	return (
		<>
			<UniversalSEOEnhancement 
				tool="money-duration" 
				locale={locale}
			/>
			<script
				type="application/ld+json"
				dangerouslySetInnerHTML={{
					__html: JSON.stringify(jsonLd),
				}}
			/>
			<NextIntlClientProvider messages={moneyDurationMessages}>
				<div className="min-h-screen bg-gradient-to-br from-blue-50 via-cyan-50 to-indigo-50 dark:from-gray-900 dark:via-blue-900 dark:to-indigo-900 relative overflow-hidden">
					{/* Animated Background Elements */}
					<div className="absolute inset-0 overflow-hidden pointer-events-none">
						<div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-blue-400 to-cyan-400 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse" />
						<div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-br from-cyan-400 to-indigo-400 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse animation-delay-2000" />
						<div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-60 h-60 bg-gradient-to-br from-indigo-400 to-blue-400 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse animation-delay-4000" />
					</div>

					<div className="container mx-auto px-4 py-8 lg:py-16 relative z-10">
						{/* Header Section */}
						<div className="text-center space-y-6 mb-12 lg:mb-16">
							<div className="flex items-center justify-center gap-3 mb-4">
								<div className="relative">
									<Clock className="w-12 h-12 lg:w-16 lg:h-16 text-blue-600 dark:text-blue-400" />
									<Zap className="w-6 h-6 lg:w-8 lg:h-8 text-cyan-500 absolute -top-1 -right-1 animate-pulse" />
								</div>
							</div>
							
							<div className="space-y-4">
								<h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight">
									<span className="bg-gradient-to-r from-blue-600 via-cyan-600 to-indigo-600 bg-clip-text text-transparent">
										{t("page.title")}
									</span>
								</h1>
								
								<p className="text-lg md:text-xl lg:text-2xl text-gray-600 dark:text-gray-300 max-w-4xl mx-auto leading-relaxed">
									{t("page.description")}
								</p>
								
								<div className="flex flex-wrap items-center justify-center gap-4 pt-4">
									<div className="flex items-center gap-2 px-4 py-2 bg-blue-100 dark:bg-blue-900/30 rounded-full text-sm font-medium text-blue-700 dark:text-blue-300">
										<Timer className="w-4 h-4" />
										<span>Instant Results</span>
									</div>
									<div className="flex items-center gap-2 px-4 py-2 bg-cyan-100 dark:bg-cyan-900/30 rounded-full text-sm font-medium text-cyan-700 dark:text-cyan-300">
										<Clock className="w-4 h-4" />
										<span>Accurate Calculations</span>
									</div>
								</div>
							</div>
						</div>

						{/* Calculator Section */}
						<div className="max-w-6xl mx-auto">
							<Suspense fallback={<CalculatorSkeleton />}>
								<MoneyDurationCalculatorClient />
							</Suspense>
						</div>
					</div>
				</div>
			</NextIntlClientProvider>
		</>
	);
}

function CalculatorSkeleton() {
	return (
		<div className="w-full max-w-6xl mx-auto">
			<Card className="border-0 shadow-2xl bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl">
				<CardContent className="p-6 lg:p-8">
					{/* Header skeleton */}
					<div className="space-y-4 mb-8">
						<Skeleton className="h-8 w-64 mx-auto" />
						<Skeleton className="h-4 w-full max-w-2xl mx-auto" />
					</div>
					
					{/* Form skeleton */}
					<div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
						{/* Input section */}
						<div className="space-y-6">
							<div className="space-y-2">
								<Skeleton className="h-4 w-32" />
								<Skeleton className="h-12 w-full" />
							</div>
							<div className="space-y-2">
								<Skeleton className="h-4 w-32" />
								<Skeleton className="h-12 w-full" />
							</div>
							<div className="space-y-2">
								<Skeleton className="h-4 w-32" />
								<Skeleton className="h-12 w-full" />
							</div>
							<Skeleton className="h-12 w-full" />
						</div>
						
						{/* Results section */}
						<div className="space-y-6">
							<Skeleton className="h-6 w-40" />
							<div className="space-y-4">
								<Skeleton className="h-32 w-full rounded-lg" />
								<Skeleton className="h-24 w-full rounded-lg" />
								<Skeleton className="h-16 w-full rounded-lg" />
							</div>
						</div>
					</div>
				</CardContent>
			</Card>
		</div>
	);
}
