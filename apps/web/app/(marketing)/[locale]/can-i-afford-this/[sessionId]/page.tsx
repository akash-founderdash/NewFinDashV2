"use client";

import { Card, CardContent } from "@ui/components/card";
import {
	AlertCircle,
	ArrowLeft,
	Calculator,
	CheckCircle,
	DollarSign,
	PiggyBank,
	Share2,
	Sparkles,
	TrendingUp,
} from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { type AffordSession, supabase } from "../../../../../lib/supabase";

export default function AffordSessionPage() {
	const params = useParams();
	const sessionId = params.sessionId as string;
	const [session, setSession] = useState<AffordSession | null>(null);
	const [isLoading, setIsLoading] = useState(true);

	useEffect(() => {
		async function fetchSession() {
			try {
				const { data, error } = await supabase
					.from("afford_sessions")
					.select("*")
					.eq("id", sessionId)
					.single();

				if (error) {
					console.error("Error fetching session:", error);
					toast.error("Session not found");
					return;
				}

				setSession(data);
			} catch (error) {
				console.error("Error:", error);
				toast.error("Failed to load session");
			} finally {
				setIsLoading(false);
			}
		}

		if (sessionId) {
			fetchSession();
		}
	}, [sessionId]);

	const getResultIcon = () => {
		if (!session) {
			return null;
		}
		switch (session.result) {
			case "yes":
				return <CheckCircle className="w-20 h-20 text-emerald-500" />;
			case "savings":
				return <AlertCircle className="w-20 h-20 text-amber-500" />;
			case "no":
				return <AlertCircle className="w-20 h-20 text-red-500" />;
		}
	};

	const getResultGradient = () => {
		if (!session) {
			return "";
		}
		switch (session.result) {
			case "yes":
				return "from-emerald-500 to-teal-600";
			case "savings":
				return "from-amber-500 to-orange-600";
			case "no":
				return "from-red-500 to-pink-600";
		}
	};

	const formatCurrency = (amount: number) => {
		return `₹${amount.toLocaleString("en-IN")}`;
	};

	const calculatePercentage = (amount: number, total: number) => {
		if (total === 0) {
			return "0";
		}
		return ((amount / total) * 100).toFixed(1);
	};

	const copyToClipboard = () => {
		navigator.clipboard.writeText(window.location.href);
		toast.success("Link copied to clipboard!");
	};

	if (isLoading) {
		return (
			<div className="min-h-screen bg-gradient-to-br from-violet-50 via-purple-50 to-pink-50 dark:from-gray-900 dark:via-purple-900 dark:to-violet-900 relative overflow-hidden">
				<div className="absolute inset-0 overflow-hidden">
					<div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-purple-400 to-pink-400 rounded-full mix-blend-multiply filter blur-xl opacity-20" />
					<div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-br from-blue-400 to-violet-400 rounded-full mix-blend-multiply filter blur-xl opacity-20" />
				</div>

				<div className="container mx-auto px-4 py-8 relative z-10">
					<div className="max-w-2xl mx-auto">
						<div className="text-center py-24">
							<div className="w-3 h-3 bg-purple-600 rounded-full mx-auto mb-6" />
							<p className="text-lg text-gray-600 dark:text-gray-300">
								Loading result...
							</p>
						</div>
					</div>
				</div>
			</div>
		);
	}

	if (!session) {
		return (
			<div className="min-h-screen bg-gradient-to-br from-violet-50 via-purple-50 to-pink-50 dark:from-gray-900 dark:via-purple-900 dark:to-violet-900 relative overflow-hidden">
				<div className="absolute inset-0 overflow-hidden">
					<div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-purple-400 to-pink-400 rounded-full mix-blend-multiply filter blur-xl opacity-20" />
					<div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-br from-blue-400 to-violet-400 rounded-full mix-blend-multiply filter blur-xl opacity-20" />
				</div>

				<div className="container mx-auto px-4 py-8 relative z-10">
					<div className="max-w-2xl mx-auto">
						<div className="text-center py-24">
							<div className="w-24 h-24 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center mx-auto mb-6">
								<AlertCircle className="w-12 h-12 text-red-500" />
							</div>
							<h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
								Session Not Found
							</h1>
							<p className="text-xl text-gray-600 dark:text-gray-300 mb-8">
								The calculation you're looking for doesn't exist
								or has been deleted.
							</p>
							<Link
								href="/can-i-afford-this"
								className="inline-flex items-center gap-2 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white px-8 py-4 rounded-xl font-semibold transition-all duration-300 transform hover:scale-105"
							>
								<Calculator className="w-5 h-5" />
								Create New Calculation
							</Link>
						</div>
					</div>
				</div>
			</div>
		);
	}

	return (
		<div className="min-h-screen bg-gradient-to-br from-violet-50 via-purple-50 to-pink-50 dark:from-gray-900 dark:via-purple-900 dark:to-violet-900 relative overflow-hidden">
			{/* Animated Background */}
			<div className="absolute inset-0 overflow-hidden">
				<div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-purple-400 to-pink-400 rounded-full mix-blend-multiply filter blur-xl opacity-20" />
				<div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-br from-blue-400 to-violet-400 rounded-full mix-blend-multiply filter blur-xl opacity-20" />
			</div>

			<div className="container mx-auto px-4 py-8 relative z-10">
				{/* Header */}
				<div className="mb-8 animate-slide-up">
					<Link
						href="/"
						className="inline-flex items-center text-gray-600 dark:text-gray-300 hover:text-purple-600 dark:hover:text-purple-400 transition-all duration-300 group"
					>
						<ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
						<span className="font-medium">Back to Tools</span>
					</Link>
				</div>

				<div className="max-w-4xl mx-auto">
					{/* Header Section */}
					<div className="text-center mb-12 animate-slide-up animation-delay-200">
						<div className="inline-flex items-center gap-2 bg-gradient-to-r from-purple-100 to-pink-100 dark:from-purple-900 dark:to-pink-900 px-6 py-3 rounded-full mb-6">
							<Calculator className="w-5 h-5 text-purple-600 dark:text-purple-400" />
							<span className="text-sm font-medium text-purple-700 dark:text-purple-300">
								Calculated on{" "}
								{new Date(
									session.created_at,
								).toLocaleDateString("en-IN", {
									day: "numeric",
									month: "long",
									year: "numeric",
								})}
							</span>
						</div>

						<h1 className="text-4xl md:text-6xl font-extrabold mb-4">
							<span className="bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
								Your Result
							</span>
						</h1>
					</div>

					<div className="grid lg:grid-cols-3 gap-6 lg:gap-8">
						{/* Financial Overview */}
						<div className="lg:col-span-2 space-y-6 animate-slide-up animation-delay-400">
							<Card className="bg-white/80 dark:bg-white/10 backdrop-blur-xl border-white/20 shadow-2xl">
								<CardContent className="p-4 sm:p-6 lg:p-8">
									<h3 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white mb-4 sm:mb-6 flex items-center gap-2">
										<Sparkles className="w-5 h-5 sm:w-6 sm:h-6 text-purple-500" />
										Financial Overview
									</h3>

									<div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
										<div className="bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-900/20 dark:to-teal-900/20 p-4 sm:p-6 rounded-2xl">
											<div className="flex items-center gap-2 sm:gap-3 mb-2">
												<TrendingUp className="w-4 h-4 sm:w-5 sm:h-5 text-emerald-600" />
												<span className="text-xs sm:text-sm font-medium text-emerald-700 dark:text-emerald-300">
													Monthly Income
												</span>
											</div>
											<p className="text-lg sm:text-2xl font-bold text-emerald-900 dark:text-emerald-100">
												{formatCurrency(session.income)}
											</p>
											<p className="text-xs text-emerald-600 dark:text-emerald-400 mt-1">
												Base income
											</p>
										</div>

										<div className="bg-gradient-to-r from-red-50 to-pink-50 dark:from-red-900/20 dark:to-pink-900/20 p-4 sm:p-6 rounded-2xl">
											<div className="flex items-center gap-2 sm:gap-3 mb-2">
												<DollarSign className="w-4 h-4 sm:w-5 sm:h-5 text-red-600" />
												<span className="text-xs sm:text-sm font-medium text-red-700 dark:text-red-300">
													Monthly Expenses
												</span>
											</div>
											<p className="text-lg sm:text-2xl font-bold text-red-900 dark:text-red-100">
												{formatCurrency(
													session.expenses,
												)}
											</p>
											<p className="text-xs text-red-600 dark:text-red-400 mt-1">
												{calculatePercentage(
													session.expenses,
													session.income,
												)}
												% of income
											</p>
										</div>

										<div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 p-4 sm:p-6 rounded-2xl">
											<div className="flex items-center gap-2 sm:gap-3 mb-2">
												<PiggyBank className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600" />
												<span className="text-xs sm:text-sm font-medium text-blue-700 dark:text-blue-300">
													Current Savings
												</span>
											</div>
											<p className="text-lg sm:text-2xl font-bold text-blue-900 dark:text-blue-100">
												{formatCurrency(
													session.savings,
												)}
											</p>
											<p className="text-xs text-blue-600 dark:text-blue-400 mt-1">
												{(
													session.savings /
													session.income
												).toFixed(1)}{" "}
												months of income
											</p>
										</div>

										<div className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 p-4 sm:p-6 rounded-2xl">
											<div className="flex items-center gap-2 sm:gap-3 mb-2">
												<Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-purple-600" />
												<span className="text-xs sm:text-sm font-medium text-purple-700 dark:text-purple-300">
													Purchase Amount
												</span>
											</div>
											<p className="text-lg sm:text-2xl font-bold text-purple-900 dark:text-purple-100">
												{formatCurrency(
													session.purchase,
												)}
											</p>
											<p className="text-xs text-purple-600 dark:text-purple-400 mt-1">
												{calculatePercentage(
													session.purchase,
													session.income,
												)}
												% of monthly income
											</p>
										</div>
									</div>
								</CardContent>
							</Card>

							{/* Share Section */}
							<Card className="bg-white/80 dark:bg-white/10 backdrop-blur-xl border-white/20 shadow-2xl">
								<CardContent className="p-4 sm:p-8">
									<h3 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
										<Share2 className="w-4 h-4 sm:w-5 sm:h-5 text-blue-500" />
										Share This Result
									</h3>
									<div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4">
										<div className="flex-1 bg-gray-100 dark:bg-gray-800 rounded-xl p-3 sm:p-4 font-mono text-xs sm:text-sm break-all overflow-hidden">
											<span className="line-clamp-2 sm:line-clamp-1">
												{typeof window !== "undefined" &&
													window.location.href}
											</span>
										</div>
										<button
											type="button"
											onClick={copyToClipboard}
											className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white px-4 sm:px-6 py-2 sm:py-3 rounded-xl font-semibold transition-all duration-300 transform hover:scale-105 text-sm sm:text-base whitespace-nowrap"
										>
											Copy
										</button>
									</div>
								</CardContent>
							</Card>
						</div>

						{/* Result Panel */}
						<div className="animate-slide-up animation-delay-600">
							<Card
								className={`bg-gradient-to-br ${getResultGradient()} text-white shadow-2xl border-0 overflow-hidden relative`}
							>
								<div className="absolute inset-0 bg-black/10" />
								<CardContent className="p-6 sm:p-8 relative z-10">
									<div className="text-center">
										<div className="mb-4 sm:mb-6">
											{getResultIcon()}
										</div>

										<h2 className="text-2xl sm:text-3xl font-bold mb-4 sm:mb-6">
											{session.result === "yes" &&
												"🎉 Affordable!"}
											{session.result === "savings" &&
												"⚠️ Use Savings"}
											{session.result === "no" &&
												"❌ Not Yet"}
										</h2>

										<p className="text-base sm:text-lg leading-relaxed opacity-90 mb-6 sm:mb-8 px-2 sm:px-0">
											{session.note}
										</p>

										<Link
											href="/can-i-afford-this"
											className="inline-flex items-center gap-2 bg-white/20 hover:bg-white/30 backdrop-blur-sm px-4 sm:px-6 py-2 sm:py-3 rounded-xl font-semibold transition-all duration-300 transform hover:scale-105 text-sm sm:text-base"
										>
											<Calculator className="w-4 h-4 sm:w-5 sm:h-5" />
											Calculate Another
										</Link>
									</div>
								</CardContent>
							</Card>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
}
