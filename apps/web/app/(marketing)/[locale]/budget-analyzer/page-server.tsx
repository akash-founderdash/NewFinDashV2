import { PieChart, Target, TrendingUp } from "lucide-react";
import type { Metadata } from "next";
import { NextIntlClientProvider } from 'next-intl';
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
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
	
	const t = await getTranslations("budgetAnalyzer");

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
				<div className="min-h-screen bg-gradient-to-br from-purple-50 via-violet-50 to-indigo-50 dark:from-gray-900 dark:via-purple-900 dark:to-violet-900 relative overflow-hidden">
					{/* Animated Background Elements */}
					<div className="absolute inset-0 overflow-hidden pointer-events-none">
						<div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-purple-400 to-violet-400 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse" />
						<div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-br from-violet-400 to-indigo-400 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse animation-delay-2000" />
						<div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-60 h-60 bg-gradient-to-br from-indigo-400 to-purple-400 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse animation-delay-4000" />
					</div>

					<div className="container mx-auto px-4 py-8 lg:py-16 relative z-10">
						{/* Header Section */}
						<div className="text-center space-y-6 mb-12 lg:mb-16">
							<div className="flex items-center justify-center gap-3 mb-4">
								<div className="relative">
									<PieChart className="w-12 h-12 lg:w-16 lg:h-16 text-purple-600 dark:text-purple-400" />
									<TrendingUp className="w-6 h-6 lg:w-8 lg:h-8 text-violet-500 absolute -top-1 -right-1 animate-pulse" />
								</div>
							</div>
							
							<div className="space-y-4">
								<h1 className="text-4xl md:text-5xl lg:text-6xl font-extrabold tracking-tight">
									<span className="bg-gradient-to-r from-purple-600 via-violet-600 to-indigo-600 bg-clip-text text-transparent">
										Budget Analyzer
									</span>
								</h1>
								
								<p className="text-lg md:text-xl lg:text-2xl text-gray-600 dark:text-gray-300 max-w-4xl mx-auto leading-relaxed">
									Analyze your budget, track expenses, and get personalized financial insights. Take control of your finances with our comprehensive budget management tool.
								</p>
								
								<div className="flex flex-wrap items-center justify-center gap-4 pt-4">
									<div className="flex items-center gap-2 px-4 py-2 bg-purple-100 dark:bg-purple-900/30 rounded-full text-sm font-medium text-purple-700 dark:text-purple-300">
										<Target className="w-4 h-4" />
										<span>Smart Insights</span>
									</div>
									<div className="flex items-center gap-2 px-4 py-2 bg-violet-100 dark:bg-violet-900/30 rounded-full text-sm font-medium text-violet-700 dark:text-violet-300">
										<PieChart className="w-4 h-4" />
										<span>Detailed Analysis</span>
									</div>
								</div>
							</div>
						</div>

						{/* Calculator Section */}
						<div className="max-w-6xl mx-auto">
							<Suspense fallback={<CalculatorSkeleton />}>
								<BudgetAnalyzerPageClient />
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
