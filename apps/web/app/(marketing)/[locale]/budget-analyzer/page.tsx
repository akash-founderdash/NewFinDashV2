import type { Metadata } from "next";
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, setRequestLocale } from "next-intl/server";
import { Suspense } from "react";
import { UniversalSEOEnhancement } from "../../../../modules/shared/components/UniversalSEOEnhancement";
import { Card, CardContent } from "../../../../modules/ui/components/card";
import { Skeleton } from "../../../../modules/ui/components/skeleton";

// Import the existing client component
import BudgetAnalyzerPageClient from "./budget-analyzer-client";

interface BudgetAnalyzerPageProps {
	params: Promise<{
		locale: string;
	}>;
}

export async function generateMetadata({ params }: BudgetAnalyzerPageProps): Promise<Metadata> {
  const { locale } = await params;

  return {
    title: 'Budget Analyzer - Personal Finance Management Tool',
    description: 'Analyze your budget, track expenses, and get personalized financial insights. Manage your money effectively with our comprehensive budget analyzer.',
    keywords: 'budget analyzer, expense tracker, financial planning, budget management, personal finance, money management, spending analysis, financial insights, budget tracking, expense categorization',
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
      title: 'Budget Analyzer - Personal Finance Management Tool',
      description: 'Analyze your budget, track expenses, and get personalized financial insights. Manage your money effectively.',
      type: 'website',
      locale: locale,
      url: `${process.env.NEXT_PUBLIC_APP_URL}/${locale}/budget-analyzer`,
      siteName: 'FinHatch',
      images: [
        {
          url: `${process.env.NEXT_PUBLIC_APP_URL}/og-budget-analyzer.jpg`,
          width: 1200,
          height: 630,
          alt: 'Budget Analyzer - Personal Finance Management Tool',
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: 'Budget Analyzer - Personal Finance Management Tool',
      description: 'Analyze your budget, track expenses, and get personalized financial insights.',
      images: [`${process.env.NEXT_PUBLIC_APP_URL}/og-budget-analyzer.jpg`],
      creator: '@financialtools',
    },
    alternates: {
      canonical: `${process.env.NEXT_PUBLIC_APP_URL}/${locale}/budget-analyzer`,
      languages: {
        'en': `${process.env.NEXT_PUBLIC_APP_URL}/en/budget-analyzer`,
        'x-default': `${process.env.NEXT_PUBLIC_APP_URL}/en/budget-analyzer`,
      },
    },
    verification: {
      google: process.env.GOOGLE_SITE_VERIFICATION,
    },
    category: 'finance',
    classification: 'Financial Planning Tools',
    other: {
      'msapplication-TileColor': '#8b5cf6',
      'theme-color': '#8b5cf6',
    },
  };
}

export default async function BudgetAnalyzerPage({ params }: BudgetAnalyzerPageProps) {
	const { locale } = await params;
	setRequestLocale(locale);
	
	// Get translations for client components
	const messages = await getMessages({ locale });
	const budgetAnalyzerMessages = {
		budgetAnalyzer: (messages as any).budgetAnalyzer || {},
		common: (messages as any).common || {},
		auth: (messages as any).auth || {},
	};
	
	return (
		<>
			<UniversalSEOEnhancement 
				tool="budget-analyzer" 
				locale={locale}
			/>
			<NextIntlClientProvider messages={budgetAnalyzerMessages}>
				<Suspense fallback={<CalculatorSkeleton />}>
					<BudgetAnalyzerPageClient />
				</Suspense>
			</NextIntlClientProvider>
		</>
	);
}

function CalculatorSkeleton() {
	return (
		<div className="min-h-screen bg-gradient-to-br from-violet-50 via-purple-50 to-pink-50 dark:from-gray-900 dark:via-purple-900 dark:to-violet-900 relative overflow-hidden">
			{/* Animated Background */}
			<div className="absolute inset-0 overflow-hidden">
				<div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-purple-400 to-pink-400 rounded-full mix-blend-multiply filter blur-xl opacity-20" />
				<div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-br from-blue-400 to-violet-400 rounded-full mix-blend-multiply filter blur-xl opacity-20" />
			</div>

			<div className="container mx-auto px-4 py-6 md:py-8 relative z-10">
				<div className="max-w-7xl mx-auto">
					<div className="text-center mb-8 md:mb-12">
						<Skeleton className="h-8 w-64 mx-auto mb-4" />
						<Skeleton className="h-12 w-96 mx-auto mb-4" />
						<Skeleton className="h-4 w-full max-w-2xl mx-auto" />
					</div>
					
					<Card className="bg-white/80 dark:bg-white/10 backdrop-blur-xl border-white/20 shadow-2xl">
						<CardContent className="p-6 lg:p-8">
							<div className="space-y-6">
								<Skeleton className="h-12 w-full" />
								<div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
									<div className="space-y-4">
										<Skeleton className="h-32 w-full rounded-lg" />
										<Skeleton className="h-24 w-full rounded-lg" />
									</div>
									<div className="space-y-4">
										<Skeleton className="h-32 w-full rounded-lg" />
										<Skeleton className="h-24 w-full rounded-lg" />
									</div>
								</div>
							</div>
						</CardContent>
					</Card>
				</div>
			</div>
		</div>
	);
}
