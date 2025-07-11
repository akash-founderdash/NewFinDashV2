import { DollarSign, ShoppingBag, Target } from "lucide-react";
import type { Metadata } from "next";
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import { Suspense } from "react";
import { Card, CardContent } from "../../../../modules/ui/components/card";
import { Skeleton } from "../../../../modules/ui/components/skeleton";
import CanIAffordThisPageClient from "./can-i-afford-this-client";

interface AffordabilityPageProps {
	params: Promise<{
		locale: string;
	}>;
}

export async function generateMetadata({ params }: AffordabilityPageProps): Promise<Metadata> {
  const { locale } = await params;

  return {
    title: 'Can I Afford This? - Affordability Calculator',
    description: 'Calculate if you can afford a purchase based on your income, expenses, and savings. Make informed financial decisions with our affordability calculator.',
    keywords: 'affordability calculator, can i afford this, budget calculator, purchase decision, financial planning, expense analysis, income vs expenses, buying power, financial health, spending decision',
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
      title: 'Affordability Calculator - Can I Afford This?',
      description: 'Calculate if you can afford a purchase based on your income, expenses, and savings. Make smart financial decisions.',
      type: 'website',
      locale: locale,
      url: `${process.env.NEXT_PUBLIC_APP_URL}/${locale}/can-i-afford-this`,
      siteName: 'FinHatch',
      images: [
        {
          url: `${process.env.NEXT_PUBLIC_APP_URL}/og-affordability.jpg`,
          width: 1200,
          height: 630,
          alt: 'Affordability Calculator - Can I Afford This?',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: 'Affordability Calculator - Can I Afford This?',
      description: 'Calculate if you can afford a purchase based on your income, expenses, and savings.',
      images: [`${process.env.NEXT_PUBLIC_APP_URL}/og-affordability.jpg`],
      creator: '@financialtools',
    },
    alternates: {
      canonical: `${process.env.NEXT_PUBLIC_APP_URL}/${locale}/can-i-afford-this`,
      languages: {
        'en': `${process.env.NEXT_PUBLIC_APP_URL}/en/can-i-afford-this`,
        'x-default': `${process.env.NEXT_PUBLIC_APP_URL}/en/can-i-afford-this`,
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

export default async function AffordabilityPage({ params }: AffordabilityPageProps) {
	const { locale } = await params;
	setRequestLocale(locale);
	
	const t = await getTranslations("affordability");

	// Get translations for client components
	const messages = await getMessages({ locale });
	const affordabilityMessages = {
		affordability: (messages as any).affordability || {},
		common: (messages as any).common || {},
		auth: (messages as any).auth || {},
	};

	// JSON-LD structured data for SEO
	const jsonLd = {
		'@context': 'https://schema.org',
		'@type': 'WebApplication',
		name: 'Affordability Calculator',
		description: 'Calculate if you can afford a purchase based on your income, expenses, and savings',
		applicationCategory: 'FinanceApplication',
		operatingSystem: 'Web',
		offers: {
			'@type': 'Offer',
			price: '0',
			priceCurrency: 'USD',
		},
		featureList: [
			'Affordability Analysis',
			'Purchase Decision Support',
			'Budget Impact Assessment',
			'Financial Health Check',
			'Spending Capacity Analysis',
			'Investment Readiness Check'
		],
		url: `${process.env.NEXT_PUBLIC_APP_URL}/${locale}/can-i-afford-this`,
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
		usageInfo: 'Free affordability calculator for smart purchase decisions',
		keywords: 'affordability calculator, can i afford this, budget calculator',
	};
	
	return (
		<>
			<script
				type="application/ld+json"
				dangerouslySetInnerHTML={{
					__html: JSON.stringify(jsonLd),
				}}
			/>
			<NextIntlClientProvider messages={affordabilityMessages}>
				<div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 dark:from-gray-900 dark:via-green-900 dark:to-emerald-900 relative overflow-hidden">
					{/* Animated Background Elements */}
					<div className="absolute inset-0 overflow-hidden pointer-events-none">
						<div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-green-400 to-emerald-400 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse" />
						<div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-br from-emerald-400 to-teal-400 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse animation-delay-2000" />
						<div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-60 h-60 bg-gradient-to-br from-teal-400 to-green-400 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse animation-delay-4000" />
					</div>

					<div className="container mx-auto px-4 py-8 lg:py-16 relative z-10">
						{/* Header Section */}
						<div className="text-center space-y-6 mb-12 lg:mb-16">
							<div className="flex items-center justify-center gap-3 mb-4">
								<div className="relative">
									<ShoppingBag className="w-12 h-12 lg:w-16 lg:h-16 text-green-600 dark:text-green-400" />
									<DollarSign className="w-6 h-6 lg:w-8 lg:h-8 text-emerald-500 absolute -top-1 -right-1 animate-pulse" />
								</div>
							</div>
							
							<div className="space-y-4">
								<h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight">
									<span className="bg-gradient-to-r from-green-600 via-emerald-600 to-teal-600 bg-clip-text text-transparent">
										Can I Afford This?
									</span>
								</h1>
								
								<p className="text-lg md:text-xl lg:text-2xl text-gray-600 dark:text-gray-300 max-w-4xl mx-auto leading-relaxed">
									Make smart financial decisions with our affordability calculator. Check if you can afford a purchase based on your income, expenses, and savings.
								</p>
								
								<div className="flex flex-wrap items-center justify-center gap-4 pt-4">
									<div className="flex items-center gap-2 px-4 py-2 bg-green-100 dark:bg-green-900/30 rounded-full text-sm font-medium text-green-700 dark:text-green-300">
										<Target className="w-4 h-4" />
										<span>Smart Decisions</span>
									</div>
									<div className="flex items-center gap-2 px-4 py-2 bg-emerald-100 dark:bg-emerald-900/30 rounded-full text-sm font-medium text-emerald-700 dark:text-emerald-300">
										<DollarSign className="w-4 h-4" />
										<span>Budget Analysis</span>
									</div>
								</div>
							</div>
						</div>

						{/* Calculator Section */}
						<div className="max-w-6xl mx-auto">
							<Suspense fallback={<CalculatorSkeleton />}>
								<CanIAffordThisPageClient />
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
