import {
    ArrowRight,
    BarChart3,
    Calculator,
    Clock,
    Flame,
    PiggyBank,
    Sparkles,
    Target
} from "lucide-react";
import { setRequestLocale } from "next-intl/server";
import Link from "next/link";

export default async function Home({
	params,
}: {
	params: Promise<{ locale: string }>;
}) {
	const { locale } = await params;
	setRequestLocale(locale);

	return (
		<div className="min-h-screen bg-gradient-to-br from-violet-50 via-purple-50 to-pink-50 dark:from-gray-900 dark:via-purple-900 dark:to-violet-900 relative overflow-hidden">
			{/* Animated Background Elements */}
			<div className="absolute inset-0 overflow-hidden">
				<div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-purple-400 to-pink-400 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse" />
				<div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-br from-blue-400 to-violet-400 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse animation-delay-2000" />
				<div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-60 h-60 bg-gradient-to-br from-pink-400 to-orange-400 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse animation-delay-4000" />
			</div>

			<div className="container mx-auto px-4 py-16 relative z-10">
				{/* Hero Section */}
				<div className="text-center mb-24 animate-fade-in">
					<div className="inline-flex items-center gap-2 bg-gradient-to-r from-purple-100 to-pink-100 dark:from-purple-900 dark:to-pink-900 px-6 py-3 rounded-full mb-8 animate-bounce-gentle">
						<Sparkles className="w-5 h-5 text-purple-600 dark:text-purple-400" />
						<span className="text-sm font-medium text-purple-700 dark:text-purple-300">
							Smart Financial Decisions
						</span>
					</div>

					<h1 className="text-5xl md:text-7xl font-extrabold mb-6 animate-slide-up">
						<span className="bg-gradient-to-r from-purple-600 via-pink-600 to-orange-500 bg-clip-text text-transparent">
							Money Tools
						</span>
						<br />
						<span className="text-gray-800 dark:text-white">
							Made Simple
						</span>
					</h1>

					<p className="text-xl md:text-2xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto leading-relaxed animate-slide-up animation-delay-200">
						Make confident financial decisions with our beautiful,
						intelligent calculators designed for the modern world
					</p>
				</div>

				{/* Tools Grid */}
				<div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-7xl mx-auto mb-16">
					{/* EMI Calculator Tool - Featured */}
					<Link
						href="/emi-calculator"
						className="md:col-span-2 lg:col-span-1 lg:row-span-2"
					>
						<div className="bg-gradient-to-br from-pink-500 to-rose-600 rounded-3xl p-8 text-white group cursor-pointer transform transition-all duration-500 hover:scale-105 hover:shadow-2xl hover:shadow-pink-500/25 animate-slide-up animation-delay-400 relative overflow-hidden h-full">
							{/* Background Pattern */}
							<div className="absolute inset-0 opacity-10">
								<div className="absolute top-0 right-0 w-32 h-32 bg-white rounded-full transform translate-x-16 -translate-y-16" />
								<div className="absolute bottom-0 left-0 w-24 h-24 bg-white rounded-full transform -translate-x-12 translate-y-12" />
							</div>

							<div className="relative z-10">
								<div className="flex items-center justify-between mb-6">
									<div className="p-4 bg-white/20 rounded-2xl backdrop-blur-sm group-hover:scale-110 transition-transform duration-300">
										<PiggyBank className="w-8 h-8" />
									</div>
									<div className="text-2xl">💰</div>
								</div>

								<h3 className="text-2xl md:text-3xl font-bold mb-4 group-hover:text-pink-100 transition-colors">
									EMI Calculator
								</h3>

								<p className="text-pink-100 mb-6 text-lg leading-relaxed">
									Calculate loan EMIs, interest rates, and total payments. 
									Get detailed breakdowns with interactive charts and amortization schedules.
								</p>

								<div className="flex items-center gap-2 font-semibold group-hover:gap-4 transition-all duration-300">
									<span>Calculate EMI</span>
									<ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
								</div>
							</div>
						</div>
					</Link>

					{/* Budget Analyzer Tool - Featured */}
					<Link href="/budget-analyzer">
						<div className="bg-gradient-to-br from-violet-500 to-purple-600 rounded-3xl p-8 text-white group cursor-pointer transform transition-all duration-500 hover:scale-105 hover:shadow-2xl hover:shadow-violet-500/25 animate-slide-up animation-delay-600 relative overflow-hidden">
							{/* Background Pattern */}
							<div className="absolute inset-0 opacity-10">
								<div className="absolute top-0 right-0 w-20 h-20 bg-white rounded-full transform translate-x-10 -translate-y-10" />
								<div className="absolute bottom-0 left-0 w-16 h-16 bg-white rounded-full transform -translate-x-8 translate-y-8" />
							</div>

							<div className="relative z-10">
								<div className="flex items-center justify-between mb-6">
									<div className="p-4 bg-white/20 rounded-2xl backdrop-blur-sm group-hover:scale-110 transition-transform duration-300">
										<BarChart3 className="w-8 h-8" />
									</div>
									<div className="text-2xl">�</div>
								</div>

								<h3 className="text-2xl font-bold mb-4 group-hover:text-violet-100 transition-colors">
									Budget Analyzer
								</h3>

								<p className="text-violet-100 mb-6">
									Track your monthly expenses, categorize
									spending, and get AI-powered insights to
									optimize your budget.
								</p>

								<div className="flex items-center gap-2 font-semibold group-hover:gap-4 transition-all duration-300">
									<span>Analyze Budget</span>
									<ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
								</div>
							</div>
						</div>
					</Link>

					{/* Can I Afford This Tool */}
					<Link href="/can-i-afford-this">
						<div className="bg-gradient-to-br from-emerald-500 to-teal-600 rounded-3xl p-8 text-white group cursor-pointer transform transition-all duration-500 hover:scale-105 hover:shadow-2xl hover:shadow-emerald-500/25 animate-slide-up animation-delay-700 relative overflow-hidden">
							{/* Background Pattern */}
							<div className="absolute inset-0 opacity-10">
								<div className="absolute top-0 right-0 w-20 h-20 bg-white rounded-full transform translate-x-10 -translate-y-10" />
								<div className="absolute bottom-0 left-0 w-16 h-16 bg-white rounded-full transform -translate-x-8 translate-y-8" />
							</div>

							<div className="relative z-10">
								<div className="flex items-center justify-between mb-6">
									<div className="p-4 bg-white/20 rounded-2xl backdrop-blur-sm group-hover:scale-110 transition-transform duration-300">
										<Calculator className="w-8 h-8" />
									</div>
									<div className="text-2xl">�</div>
								</div>

								<h3 className="text-2xl font-bold mb-4 group-hover:text-emerald-100 transition-colors">
									Can I Afford This?
								</h3>

								<p className="text-emerald-100 mb-6">
									Instantly know if you can afford any
									purchase with our smart calculator that
									considers your income, expenses, and
									savings.
								</p>

								<div className="flex items-center gap-2 font-semibold group-hover:gap-4 transition-all duration-300">
									<span>Try it now</span>
									<ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
								</div>
							</div>
						</div>
					</Link>

					<div className="bg-white/70 dark:bg-white/10 backdrop-blur-xl rounded-3xl p-8 border border-white/20 hover:bg-white/80 dark:hover:bg-white/20 transition-all duration-300 animate-slide-up animation-delay-800 group cursor-not-allowed">
						<div className="flex items-center justify-between mb-6">
							<div className="p-4 bg-gradient-to-br from-orange-500 to-red-600 rounded-2xl text-white opacity-50">
								<Target className="w-8 h-8" />
							</div>
							<div className="text-2xl opacity-50">🎯</div>
						</div>

						<h3 className="text-2xl font-bold text-gray-800 dark:text-white mb-4 opacity-50">
							Goal Planner
						</h3>

						<p className="text-gray-600 dark:text-gray-400 mb-6">
							Plan and track your financial goals with smart
							saving strategies.
						</p>

						<div className="inline-flex items-center gap-2 px-4 py-2 bg-gray-200 dark:bg-gray-700 rounded-full text-sm text-gray-500 dark:text-gray-400">
							<span>Coming Soon</span>
						</div>
					</div>

					{/* FIRE Calculator Tool */}
					<Link href="/fire-calculator">
						<div className="bg-gradient-to-br from-red-500 to-orange-600 rounded-3xl p-8 text-white group cursor-pointer transform transition-all duration-500 hover:scale-105 hover:shadow-2xl hover:shadow-red-500/25 animate-slide-up animation-delay-900 relative overflow-hidden">
							{/* Background Pattern */}
							<div className="absolute inset-0 opacity-10">
								<div className="absolute top-0 right-0 w-20 h-20 bg-white rounded-full transform translate-x-10 -translate-y-10" />
								<div className="absolute bottom-0 left-0 w-16 h-16 bg-white rounded-full transform -translate-x-8 translate-y-8" />
							</div>

							<div className="relative z-10">
								<div className="flex items-center justify-between mb-6">
									<div className="p-4 bg-white/20 rounded-2xl backdrop-blur-sm group-hover:scale-110 transition-transform duration-300">
										<Flame className="w-8 h-8" />
									</div>
									<div className="text-2xl">🔥</div>
								</div>

								<h3 className="text-2xl font-bold mb-4 group-hover:text-red-100 transition-colors">
									FIRE Calculator
								</h3>

								<p className="text-red-100 mb-6">
									Calculate your path to Financial Independence, Retire Early. 
									Plan your savings, investments, and retirement timeline.
								</p>

								<div className="flex items-center gap-2 font-semibold group-hover:gap-4 transition-all duration-300">
									<span>Calculate FIRE</span>
									<ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
								</div>
							</div>
						</div>
					</Link>

					{/* Money Duration Calculator Tool */}
					<Link href="/money-duration">
						<div className="bg-gradient-to-br from-blue-500 to-cyan-600 rounded-3xl p-8 text-white group cursor-pointer transform transition-all duration-500 hover:scale-105 hover:shadow-2xl hover:shadow-blue-500/25 animate-slide-up animation-delay-1000 relative overflow-hidden">
							{/* Background Pattern */}
							<div className="absolute inset-0 opacity-10">
								<div className="absolute top-0 right-0 w-20 h-20 bg-white rounded-full transform translate-x-10 -translate-y-10" />
								<div className="absolute bottom-0 left-0 w-16 h-16 bg-white rounded-full transform -translate-x-8 translate-y-8" />
							</div>

							<div className="relative z-10">
								<div className="flex items-center justify-between mb-6">
									<div className="p-4 bg-white/20 rounded-2xl backdrop-blur-sm group-hover:scale-110 transition-transform duration-300">
										<Clock className="w-8 h-8" />
									</div>
									<div className="text-2xl">⏰</div>
								</div>

								<h3 className="text-2xl font-bold mb-4 group-hover:text-blue-100 transition-colors">
									Money Duration
								</h3>

								<p className="text-blue-100 mb-6">
									Discover how long your savings will last based on your 
									monthly expenses and optional income sources.
								</p>

								<div className="flex items-center gap-2 font-semibold group-hover:gap-4 transition-all duration-300">
									<span>Check Duration</span>
									<ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
								</div>
							</div>
						</div>
					</Link>
				</div>

				{/* CTA Section */}
				<div className="text-center animate-slide-up animation-delay-1300">
					<div className="inline-flex items-center gap-3 bg-white/80 dark:bg-white/10 backdrop-blur-xl px-8 py-4 rounded-full border border-white/20">
						<Sparkles className="w-5 h-5 text-purple-600 dark:text-purple-400" />
						<span className="text-gray-700 dark:text-gray-300 font-medium">
							More tools coming soon to supercharge your financial
							journey
						</span>
					</div>
				</div>
			</div>
		</div>
	);
}
