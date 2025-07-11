"use client";

import { Badge } from "@ui/components/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@ui/components/card";
import { Separator } from "@ui/components/separator";
import {
	Calculator,
	Clock,
	Info,
	Lightbulb,
	Target,
	TrendingUp
} from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "sonner";
import GuestUserNotice from "../../../components/shared/GuestUserNotice";
import { useAuth } from "../../../lib/auth/auth-provider";
import { FirePlanInput, FirePlanResult } from "../../../lib/types/fire";
import { generateSessionId } from "../../../lib/utils/fireCalculations";
import { FIRECalculatorForm } from "./FIRECalculatorForm";
import { FIREResultsDisplay } from "./FIREResultsDisplay";


// Main Component for FIRE Calculator
export function FIRECalculatorClient() {
	const [results, setResults] = useState<FirePlanResult | null>(null);
	const [input, setInput] = useState<FirePlanInput | null>(null);
	const [savedPlans, setSavedPlans] = useState<any[]>([]);
	const [isLoading, setIsLoading] = useState(false);
	const [guestSessionId] = useState(() => generateSessionId());
	const { user, isAuthenticated } = useAuth();
	const t = useTranslations("fire");

	const handleCalculate = async (formInput: FirePlanInput, result: FirePlanResult) => {
		setIsLoading(true);
		try {
			setResults(result);
			setInput(formInput);
		} catch (error) {
			console.error("Error calculating FIRE plan:", error);
		} finally {
			setIsLoading(false);
		}
	};

	const handleSave = async () => {
		if (!results || !input) return;
		
		try {
			if (isAuthenticated && user) {
				// Save to user's plan table
				const payload = {
					userId: user.id,
					name: `FIRE Plan ${new Date().toLocaleDateString()}`,
					currentAge: input.currentAge,
					targetAge: input.targetRetirementAge,
					currentNetWorth: input.currentSavings,
					annualExpenses: input.currentMonthlyExpenses * 12,
					annualIncome: input.currentMonthlyExpenses * 12 + input.monthlyContribution * 12,
					expectedReturn: input.expectedAnnualReturn,
				};

				const response = await fetch("/api/fire-calculator", {
					method: "POST",
					headers: {
						"Content-Type": "application/json",
					},
					body: JSON.stringify(payload),
				});

				if (response.ok) {
					// Refresh saved plans
					loadSavedPlans();
					toast.success("FIRE plan saved successfully!");
				} else {
					const errorData = await response.json();
					console.error("Error saving plan:", errorData);
					toast.error("Failed to save FIRE plan");
				}
			} else {
				// Save to guest calculations table
				const payload = {
					sessionId: guestSessionId,
					currentAge: input.currentAge,
					targetAge: input.targetRetirementAge,
					currentNetWorth: input.currentSavings,
					annualExpenses: input.currentMonthlyExpenses * 12,
					annualIncome: input.currentMonthlyExpenses * 12 + input.monthlyContribution * 12,
					expectedReturn: input.expectedAnnualReturn,
				};

				const response = await fetch("/api/fire-calculator/guest", {
					method: "POST",
					headers: {
						"Content-Type": "application/json",
					},
					body: JSON.stringify(payload),
				});

				if (response.ok) {
					toast.info(`💡 ${t("guest.savePrompt")} ${t("guest.loginPrompt")}`);
				} else {
					const errorData = await response.json();
					console.error("Error saving guest calculation:", errorData);
					toast.error("Something went wrong");
				}
				// Note: For guest users, we don't refresh plans as they're session-based
			}
		} catch (error) {
			console.error("Error saving plan:", error);
		}
	};

	const handleReset = () => {
		setResults(null);
		setInput(null);
	};

	const loadSavedPlans = async () => {
		if (!user?.id) return;
		
		try {
			const response = await fetch(`/api/fire-calculator?user_id=${user.id}`);
			if (response.ok) {
				const data = await response.json();
				setSavedPlans(data.plans || []);
			}
		} catch (error) {
			console.error("Error loading saved plans:", error);
		}
	};

	const handleDeletePlan = async (id: string) => {
		try {
			const response = await fetch(`/api/fire-calculator/${id}`, {
				method: "DELETE",
			});

			if (response.ok) {
				setSavedPlans(savedPlans.filter((plan) => plan.id !== id));
			}
		} catch (error) {
			console.error("Error deleting plan:", error);
		}
	};

	return (
		<div className="min-h-screen bg-gradient-to-br from-orange-50 via-red-50 to-pink-50 dark:from-gray-900 dark:via-red-900 dark:to-orange-900">
			<div className="container mx-auto px-4 py-8">
				{/* Header */}
				<div className="text-center mb-8">
					<div className="inline-flex items-center gap-2 bg-gradient-to-r from-red-100 to-orange-100 dark:from-red-900 dark:to-orange-900 px-4 py-2 rounded-full mb-4">
						<Calculator className="w-5 h-5 text-red-600 dark:text-red-400" />
						<span className="text-sm font-medium text-red-700 dark:text-red-300">
							FIRE Calculator
						</span>
					</div>
					<h1 className="text-4xl md:text-5xl font-bold mb-4">
						<span className="bg-gradient-to-r from-red-600 via-orange-600 to-pink-600 bg-clip-text text-transparent">
							Financial Independence
						</span>
						<br />
						<span className="text-gray-800 dark:text-white">
							Retire Early
						</span>
					</h1>
					<p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
						Calculate your path to financial independence and early retirement. 
						Plan your savings, investments, and timeline to achieve FIRE.
					</p>
				</div>

				{/* Info Cards */}
				<div className="grid md:grid-cols-3 gap-6 mb-8">
					<Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
						<CardHeader className="pb-3">
							<CardTitle className="flex items-center gap-2 text-lg">
								<Target className="w-5 h-5 text-red-600 dark:text-red-400" />
								What is FIRE?
							</CardTitle>
						</CardHeader>
						<CardContent className="pt-0">
							<p className="text-sm text-gray-600 dark:text-gray-400">
								FIRE stands for Financial Independence, Retire Early. It's a movement 
								focused on extreme savings and investment to retire much earlier than traditional retirement.
							</p>
						</CardContent>
					</Card>

					<Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
						<CardHeader className="pb-3">
							<CardTitle className="flex items-center gap-2 text-lg">
								<TrendingUp className="w-5 h-5 text-orange-600 dark:text-orange-400" />
								25x Rule
							</CardTitle>
						</CardHeader>
						<CardContent className="pt-0">
							<p className="text-sm text-gray-600 dark:text-gray-400">
								The 25x rule suggests you need 25 times your annual expenses 
								saved to retire safely, assuming a 4% withdrawal rate.
							</p>
						</CardContent>
					</Card>

					<Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm">
						<CardHeader className="pb-3">
							<CardTitle className="flex items-center gap-2 text-lg">
								<Clock className="w-5 h-5 text-pink-600 dark:text-pink-400" />
								Time Horizon
							</CardTitle>
						</CardHeader>
						<CardContent className="pt-0">
							<p className="text-sm text-gray-600 dark:text-gray-400">
								Most FIRE practitioners aim to retire in 10-20 years by saving 
								50-70% of their income and investing aggressively.
							</p>
						</CardContent>
					</Card>
				</div>

				<div className="grid lg:grid-cols-3 gap-8">
					{/* Calculator Form */}
					<div className="lg:col-span-2">
						<Card className="bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm">
							<CardHeader>
								<CardTitle className="flex items-center gap-2">
									<Calculator className="w-6 h-6 text-red-600 dark:text-red-400" />
									FIRE Calculator
								</CardTitle>
							</CardHeader>
							<CardContent>
								<FIRECalculatorForm
									onCalculate={handleCalculate}
									isLoading={isLoading}
								/>
								
								{results && input && (
									<div className="mt-8">
										<Separator className="mb-6" />
										<FIREResultsDisplay
											input={input}
											result={results}
											onSave={user ? handleSave : undefined}
											showSaveButton={!!user}
										/>
										
										{/* Guest user notice */}
										{!isAuthenticated && (
											<div className="mt-6">
												<GuestUserNotice 
													variant="subtle" 
													translationNamespace="fire.guest"
												/>
											</div>
										)}
									</div>
								)}
							</CardContent>
						</Card>
					</div>

					{/* Sidebar */}
					<div className="space-y-6">
						{/* FIRE Types */}
						<Card className="bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm">
							<CardHeader>
								<CardTitle className="flex items-center gap-2">
									<Info className="w-5 h-5 text-blue-600 dark:text-blue-400" />
									FIRE Types
								</CardTitle>
							</CardHeader>
							<CardContent className="space-y-3">
								<div>
									<Badge className="mb-1">Lean FIRE</Badge>
									<p className="text-sm text-gray-600 dark:text-gray-400">
										Living minimally on $30,000-$50,000/year
									</p>
								</div>
								<div>
									<Badge className="mb-1">Regular FIRE</Badge>
									<p className="text-sm text-gray-600 dark:text-gray-400">
										Maintaining current lifestyle in retirement
									</p>
								</div>
								<div>
									<Badge className="mb-1">Fat FIRE</Badge>
									<p className="text-sm text-gray-600 dark:text-gray-400">
										Luxurious retirement with $100,000+ annual spending
									</p>
								</div>
							</CardContent>
						</Card>

						{/* Tips */}
						<Card className="bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm">
							<CardHeader>
								<CardTitle className="flex items-center gap-2">
									<Lightbulb className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
									FIRE Tips
								</CardTitle>
							</CardHeader>
							<CardContent className="space-y-3">
								<div className="flex items-start gap-2">
									<div className="w-2 h-2 rounded-full bg-red-500 mt-2 flex-shrink-0" />
									<p className="text-sm text-gray-600 dark:text-gray-400">
										Track every expense to identify areas for cost reduction
									</p>
								</div>
								<div className="flex items-start gap-2">
									<div className="w-2 h-2 rounded-full bg-orange-500 mt-2 flex-shrink-0" />
									<p className="text-sm text-gray-600 dark:text-gray-400">
										Invest in low-cost index funds for long-term growth
									</p>
								</div>
								<div className="flex items-start gap-2">
									<div className="w-2 h-2 rounded-full bg-pink-500 mt-2 flex-shrink-0" />
									<p className="text-sm text-gray-600 dark:text-gray-400">
										Increase income through side hustles or career advancement
									</p>
								</div>
								<div className="flex items-start gap-2">
									<div className="w-2 h-2 rounded-full bg-red-500 mt-2 flex-shrink-0" />
									<p className="text-sm text-gray-600 dark:text-gray-400">
										Automate savings to avoid lifestyle inflation
									</p>
								</div>
							</CardContent>
						</Card>
					</div>
				</div>
			</div>
		</div>
	);
}
