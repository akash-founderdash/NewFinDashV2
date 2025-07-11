"use client";

import { Button } from "@ui/components/button";
import { Card, CardContent } from "@ui/components/card";
import { Input } from "@ui/components/input";
import { Label } from "@ui/components/label";
import {
	AlertCircle,
	ArrowLeft,
	Calculator,
	CheckCircle,
	DollarSign,
	IndianRupee,
	PiggyBank,
	Sparkles,
	TrendingUp,
} from "lucide-react";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import GuestUserNotice from "../../../../components/shared/GuestUserNotice";
import {
	type AffordabilityResult,
	calculateAffordability,
} from "../../../../lib/affordability-calculator";
import { useAuth } from "../../../../lib/hooks/use-auth";
import { supabase } from "../../../../lib/supabase";

export default function CanIAffordThisPageClient() {
	const router = useRouter();
	const t = useTranslations("guest");
	const { isAuthenticated } = useAuth();
	const [isLoading, setIsLoading] = useState(false);
	const [result, setResult] = useState<AffordabilityResult | null>(null);
	const [sessionId, setSessionId] = useState<string | null>(null);

	const [formData, setFormData] = useState({
		monthlyIncome: "",
		monthlyExpenses: "",
		currentSavings: "",
		purchaseAmount: "",
	});

	const handleInputChange = (field: string, value: string) => {
		const numericValue = value.replace(/[^0-9]/g, "");
		setFormData((prev) => ({ ...prev, [field]: numericValue }));
	};

	const formatCurrency = (value: string) => {
		if (!value) {
			return "";
		}
		return Number(value).toLocaleString("en-IN");
	};

	const calculatePercentage = (amount: string, total: string) => {
		if (!amount || !total || Number(total) === 0) {
			return "";
		}
		const percentage = (Number(amount) / Number(total)) * 100;
		return percentage.toFixed(1);
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setIsLoading(true);

		try {
			const inputs = {
				monthlyIncome: Number(formData.monthlyIncome),
				monthlyExpenses: Number(formData.monthlyExpenses),
				currentSavings: Number(formData.currentSavings),
				purchaseAmount: Number(formData.purchaseAmount),
			};

			if (Object.values(inputs).some((val) => val <= 0)) {
				toast.error("Please enter valid amounts greater than 0");
				return;
			}

			if (inputs.monthlyExpenses >= inputs.monthlyIncome) {
				toast.error(
					"Monthly expenses should be less than monthly income",
				);
				return;
			}

			const affordabilityResult = calculateAffordability(inputs);
			setResult(affordabilityResult);

			// Only save to database if user is authenticated
			if (isAuthenticated) {
				const { data, error } = await supabase
					.from("afford_sessions")
					.insert({
						income: inputs.monthlyIncome,
						expenses: inputs.monthlyExpenses,
						savings: inputs.currentSavings,
						purchase: inputs.purchaseAmount,
						result: affordabilityResult.result,
						note: affordabilityResult.note,
					})
					.select()
					.single();

				if (error) {
					console.error("Error saving session:", error);
					toast.error("Failed to save session");
				} else {
					setSessionId(data.id);
					router.push(`/can-i-afford-this/${data.id}`, { scroll: false });
				}
			} else {
				// For guest users, just show the result without saving to database
				toast.info(`💡 ${t("savePrompt")} ${t("loginPrompt")}`);
			}
		} catch (error) {
			console.error("Error:", error);
			toast.error("Something went wrong");
		} finally {
			setIsLoading(false);
		}
	};

	const getResultIcon = () => {
		if (!result) {
			return null;
		}
		switch (result.result) {
			case "yes":
				return <CheckCircle className="w-16 h-16 text-emerald-500" />;
			case "savings":
				return <AlertCircle className="w-16 h-16 text-amber-500" />;
			case "no":
				return <AlertCircle className="w-16 h-16 text-red-500" />;
		}
	};

	const getResultGradient = () => {
		if (!result) {
			return "";
		}
		switch (result.result) {
			case "yes":
				return "from-emerald-500 to-teal-600";
			case "savings":
				return "from-amber-500 to-orange-600";
			case "no":
				return "from-red-500 to-pink-600";
		}
	};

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
					{/* Hero Section */}
					<div className="text-center mb-12 animate-slide-up animation-delay-200">
						<div className="inline-flex items-center gap-2 bg-gradient-to-r from-emerald-100 to-teal-100 dark:from-emerald-900 dark:to-teal-900 px-6 py-3 rounded-full mb-6">
							<Sparkles className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
							<span className="text-sm font-medium text-emerald-700 dark:text-emerald-300">
								Smart Purchase Decision
							</span>
						</div>

						<h1 className="text-4xl md:text-6xl font-extrabold mb-4">
							<span className="bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
								Can I Afford This?
							</span>
						</h1>

						<p className="text-xl text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
							Make confident purchase decisions with our
							intelligent affordability calculator
						</p>
					</div>

					<div className="grid lg:grid-cols-2 gap-8">
						{/* Calculator Form */}
						<Card className="bg-white/80 dark:bg-white/10 backdrop-blur-xl border-white/20 shadow-2xl animate-slide-up animation-delay-400">
							<CardContent className="p-8">
								<div className="flex items-center gap-3 mb-8">
									<div className="p-3 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl text-white">
										<Calculator className="w-6 h-6" />
									</div>
									<div>
										<h2 className="text-2xl font-bold text-gray-900 dark:text-white">
											Financial Details
										</h2>
										<p className="text-gray-600 dark:text-gray-400">
											Enter your financial information
											below
										</p>
									</div>
								</div>

								<form
									onSubmit={handleSubmit}
									className="space-y-6"
								>
									<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
										{/* Monthly Income */}
										<div className="space-y-3">
											<Label
												htmlFor="monthlyIncome"
												className="text-gray-700 dark:text-gray-300 font-medium flex items-center gap-2"
											>
												<TrendingUp className="w-4 h-4 text-emerald-500" />
												Monthly Income
											</Label>
											<div className="relative group">
												<IndianRupee className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400 group-focus-within:text-emerald-500 transition-colors" />
												<Input
													id="monthlyIncome"
													placeholder="50,000"
													className="pl-12 h-14 text-lg bg-white/50 dark:bg-white/5 border-gray-200 dark:border-gray-700 focus:border-emerald-500 dark:focus:border-emerald-400 transition-all duration-300"
													value={
														formData.monthlyIncome
													}
													onChange={(
														e: React.ChangeEvent<HTMLInputElement>,
													) =>
														handleInputChange(
															"monthlyIncome",
															e.target.value,
														)
													}
													required
												/>
											</div>
											{formData.monthlyIncome && (
												<div className="space-y-1">
													<p className="text-sm text-emerald-600 dark:text-emerald-400 font-medium">
														₹
														{formatCurrency(
															formData.monthlyIncome,
														)}
													</p>
													<p className="text-xs text-gray-500 dark:text-gray-400">
														Base income
													</p>
												</div>
											)}
										</div>

										{/* Monthly Expenses */}
										<div className="space-y-3">
											<Label
												htmlFor="monthlyExpenses"
												className="text-gray-700 dark:text-gray-300 font-medium flex items-center gap-2"
											>
												<DollarSign className="w-4 h-4 text-red-500" />
												Monthly Expenses
											</Label>
											<div className="relative group">
												<IndianRupee className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400 group-focus-within:text-red-500 transition-colors" />
												<Input
													id="monthlyExpenses"
													placeholder="30,000"
													className="pl-12 h-14 text-lg bg-white/50 dark:bg-white/5 border-gray-200 dark:border-gray-700 focus:border-red-500 dark:focus:border-red-400 transition-all duration-300"
													value={
														formData.monthlyExpenses
													}
													onChange={(
														e: React.ChangeEvent<HTMLInputElement>,
													) =>
														handleInputChange(
															"monthlyExpenses",
															e.target.value,
														)
													}
													required
												/>
											</div>
											{formData.monthlyExpenses &&
												formData.monthlyIncome && (
													<div className="space-y-1">
														<p className="text-sm text-red-600 dark:text-red-400 font-medium">
															₹
															{formatCurrency(
																formData.monthlyExpenses,
															)}
														</p>
														<p className="text-xs text-gray-500 dark:text-gray-400">
															{calculatePercentage(
																formData.monthlyExpenses,
																formData.monthlyIncome,
															)}
															% of income
														</p>
													</div>
												)}
										</div>

										{/* Current Savings */}
										<div className="space-y-3">
											<Label
												htmlFor="currentSavings"
												className="text-gray-700 dark:text-gray-300 font-medium flex items-center gap-2"
											>
												<PiggyBank className="w-4 h-4 text-blue-500" />
												Current Savings
											</Label>
											<div className="relative group">
												<IndianRupee className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
												<Input
													id="currentSavings"
													placeholder="1,00,000"
													className="pl-12 h-14 text-lg bg-white/50 dark:bg-white/5 border-gray-200 dark:border-gray-700 focus:border-blue-500 dark:focus:border-blue-400 transition-all duration-300"
													value={
														formData.currentSavings
													}
													onChange={(
														e: React.ChangeEvent<HTMLInputElement>,
													) =>
														handleInputChange(
															"currentSavings",
															e.target.value,
														)
													}
													required
												/>
											</div>
											{formData.currentSavings &&
												formData.monthlyIncome && (
													<div className="space-y-1">
														<p className="text-sm text-blue-600 dark:text-blue-400 font-medium">
															₹
															{formatCurrency(
																formData.currentSavings,
															)}
														</p>
														<p className="text-xs text-gray-500 dark:text-gray-400">
															{(
																Number(
																	formData.currentSavings,
																) /
																Number(
																	formData.monthlyIncome,
																)
															).toFixed(1)}{" "}
															months of income
														</p>
													</div>
												)}
										</div>

										{/* Purchase Amount */}
										<div className="space-y-3">
											<Label
												htmlFor="purchaseAmount"
												className="text-gray-700 dark:text-gray-300 font-medium flex items-center gap-2"
											>
												<Sparkles className="w-4 h-4 text-purple-500" />
												Purchase Amount
											</Label>
											<div className="relative group">
												<IndianRupee className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400 group-focus-within:text-purple-500 transition-colors" />
												<Input
													id="purchaseAmount"
													placeholder="25,000"
													className="pl-12 h-14 text-lg bg-white/50 dark:bg-white/5 border-gray-200 dark:border-gray-700 focus:border-purple-500 dark:focus:border-purple-400 transition-all duration-300"
													value={
														formData.purchaseAmount
													}
													onChange={(
														e: React.ChangeEvent<HTMLInputElement>,
													) =>
														handleInputChange(
															"purchaseAmount",
															e.target.value,
														)
													}
													required
												/>
											</div>
											{formData.purchaseAmount &&
												formData.monthlyIncome && (
													<div className="space-y-1">
														<p className="text-sm text-purple-600 dark:text-purple-400 font-medium">
															₹
															{formatCurrency(
																formData.purchaseAmount,
															)}
														</p>
														<p className="text-xs text-gray-500 dark:text-gray-400">
															{calculatePercentage(
																formData.purchaseAmount,
																formData.monthlyIncome,
															)}
															% of monthly income
														</p>
													</div>
												)}
										</div>
									</div>

									<Button
										type="submit"
										className="w-full h-14 text-lg font-semibold bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-[1.02]"
										disabled={isLoading}
									>
										<div className="flex items-center gap-2">
											<Calculator className="w-5 h-5" />
											{isLoading
												? "Calculating..."
												: "Calculate Affordability"}
										</div>
									</Button>
								</form>
							</CardContent>
						</Card>

						{/* Result Panel */}
						<div className="animate-slide-up animation-delay-600">
							{result ? (
								<Card
									className={`bg-gradient-to-br ${getResultGradient()} text-white shadow-2xl border-0 overflow-hidden relative`}
								>
									<div className="absolute inset-0 bg-black/10" />
									<CardContent className="p-8 relative z-10">
										<div className="text-center">
											<div className="mb-6">
												{getResultIcon()}
											</div>

											<h3 className="text-3xl font-bold mb-4">
												{result.result === "yes" &&
													"🎉 Yes, you can afford it!"}
												{result.result === "savings" &&
													"⚠️ You can use your savings"}
												{result.result === "no" &&
													"❌ Not recommended right now"}
											</h3>

											<p className="text-lg mb-8 leading-relaxed opacity-90">
												{result.note}
											</p>

											{/* Guest user message */}
											{!isAuthenticated && (
												<GuestUserNotice 
													variant="prominent" 
													className="mb-6"
													translationNamespace="guest"
												/>
											)}

											{sessionId && (
												<div className="bg-white/20 backdrop-blur-sm rounded-xl p-6">
													<p className="text-sm mb-3 opacity-90">
														Share this result:
													</p>
													<div className="bg-white/10 rounded-lg p-3 text-sm font-mono break-all">
														{typeof window !==
															"undefined" &&
															`${window.location.origin}/can-i-afford-this/${sessionId}`}
													</div>
												</div>
											)}
										</div>
									</CardContent>
								</Card>
							) : (
								<Card className="bg-white/40 dark:bg-white/5 backdrop-blur-xl border-white/20 shadow-2xl">
									<CardContent className="p-8 text-center">
										<div className="animate-float">
											<Calculator className="w-24 h-24 text-gray-400 dark:text-gray-600 mx-auto mb-6" />
										</div>
										<h3 className="text-2xl font-bold text-gray-800 dark:text-white mb-4">
											Ready to Calculate?
										</h3>
										<p className="text-gray-600 dark:text-gray-400">
											Fill in your financial details on
											the left to see if you can afford
											your desired purchase.
										</p>
									</CardContent>
								</Card>
							)}
						</div>
					</div>
				</div>
			</div>
		</div>
	);
}
