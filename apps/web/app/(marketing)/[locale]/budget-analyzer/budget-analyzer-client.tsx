"use client";

import {
    AlertCircle,
    ArrowLeft,
    BarChart3,
    BookOpen,
    Briefcase,
    Building2,
    Calendar,
    Car,
    CheckCircle,
    ChevronDown,
    ChevronUp,
    Clock,
    CreditCard,
    DollarSign,
    Eye,
    EyeOff,
    Gamepad2,
    Goal,
    Heart,
    History,
    Home,
    IndianRupee,
    LineChart,
    Minus,
    PieChart,
    PiggyBank,
    Plus,
    Shield,
    ShoppingBag,
    Sparkles,
    Target,
    TrendingDown,
    TrendingUp,
    UtensilsCrossed,
    Wallet,
    Zap,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
    type BudgetSummary,
    type CreateSavingsGoalInput,
    createExpense,
    createSavingsGoal,
    generateFinancialInsights,
    getActiveSavingsGoal,
    getExpenseCategories,
    getMonthlyBudgetSummary,
    getOrCreateMonthlyBudget,
    updateMonthlyIncome,
    updateSavingsGoal,
} from "../../../../lib/budget-analyzer";
import { useRequireAuth } from "../../../../lib/hooks/use-auth";
import type { ExpenseCategory, SavingsGoal } from "../../../../lib/supabase";
import { Button } from "../../../../modules/ui/components/button";
import {
    Card,
    CardContent,
    CardHeader,
    CardTitle,
} from "../../../../modules/ui/components/card";
import { Input } from "../../../../modules/ui/components/input";
import { Label } from "../../../../modules/ui/components/label";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "../../../../modules/ui/components/select";
import {
    Tabs,
    TabsContent,
    TabsList,
    TabsTrigger,
} from "../../../../modules/ui/components/tabs";

export default function BudgetAnalyzerPageClient() {
	// Authentication check
	const { user, isLoading: authLoading, isAuthenticated } = useRequireAuth();

	const [isLoading, setIsLoading] = useState(false);
	const [budgetSummary, setBudgetSummary] = useState<BudgetSummary | null>(
		null,
	);
	const [categories, setCategories] = useState<ExpenseCategory[]>([]);
	const [showBalance, setShowBalance] = useState(true);

	// Current month/year (for demo, using current date)
	const currentDate = new Date();
	const [selectedMonth] = useState(currentDate.getMonth() + 1);
	const [selectedYear] = useState(currentDate.getFullYear());

	// Use actual user ID from auth
	const userId = user?.id || "demo-user-123";

	// Form states
	const [incomeForm, setIncomeForm] = useState({ amount: "" });
	const [expenseForm, setExpenseForm] = useState({
		category_id: "",
		amount: "",
		description: "",
		type: "expense" as "income" | "expense",
	});

	// Advanced features state
	const [monthlyHistory, setMonthlyHistory] = useState<BudgetSummary[]>([]);
	const [savingsTarget, setSavingsTarget] = useState({
		amount: "",
		targetDate: "",
	});
	const [activeSavingsGoal, setActiveSavingsGoal] =
		useState<SavingsGoal | null>(null);
	const [showAdvancedAnalytics, setShowAdvancedAnalytics] = useState(false);
	const [comparisonPeriod, setComparisonPeriod] = useState(3); // months
	const [activeTab, setActiveTab] = useState("income");

	// Load data on mount
	useEffect(() => {
		if (isAuthenticated && user) {
			loadData();
		}
	}, [selectedMonth, selectedYear, isAuthenticated, user]);

	// Keyboard shortcuts
	useEffect(() => {
		const handleKeyDown = (event: KeyboardEvent) => {
			// Only handle shortcuts when not in an input field
			if (
				event.target instanceof HTMLInputElement ||
				event.target instanceof HTMLTextAreaElement
			) {
				return;
			}

			if (event.key === "1") {
				setActiveTab("income");
			} else if (event.key === "2") {
				setActiveTab("expenses");
			} else if (event.key === "3") {
				setActiveTab("overview");
			} else if (event.key === "4") {
				setActiveTab("analytics");
			} else if (event.key === "5") {
				setActiveTab("reports");
			} else if (event.key === "6") {
				setActiveTab("insights");
			} else if (event.key === "+" || event.key === "a") {
				setActiveTab("expenses");
				setTimeout(() => {
					document.getElementById("expense-amount")?.focus();
				}, 100);
			}
		};

		window.addEventListener("keydown", handleKeyDown);
		return () => window.removeEventListener("keydown", handleKeyDown);
	}, []);

	const loadData = async () => {
		setIsLoading(true);
		try {
			// Load budget summary
			const summary = await getMonthlyBudgetSummary(
				userId,
				selectedMonth,
				selectedYear,
			);
			setBudgetSummary(summary);

			// Load categories
			const cats = await getExpenseCategories("expense");
			setCategories(cats);

			// Load active savings goal
			const activeGoal = await getActiveSavingsGoal(userId);
			setActiveSavingsGoal(activeGoal);

			// Set savings target form if goal exists
			if (activeGoal) {
				setSavingsTarget({
					amount: activeGoal.target_amount.toString(),
					targetDate: activeGoal.target_date,
				});
			}

			// Load historical data for comparison (last 6 months)
			const history: BudgetSummary[] = [];
			for (let i = 1; i <= 6; i++) {
				let month = selectedMonth - i;
				let year = selectedYear;

				if (month <= 0) {
					month += 12;
					year -= 1;
				}

				const historicalSummary = await getMonthlyBudgetSummary(
					userId,
					month,
					year,
				);
				if (historicalSummary) {
					history.push(historicalSummary);
				}
			}
			setMonthlyHistory(history.reverse()); // Oldest first

			// Generate fresh insights on every load to ensure they're up to date
			if (summary) {
			
				await generateFinancialInsights(
					userId,
					selectedMonth,
					selectedYear,
				);
				// Reload summary to get latest insights
				const updatedSummary = await getMonthlyBudgetSummary(
					userId,
					selectedMonth,
					selectedYear,
				);
		
				setBudgetSummary(updatedSummary);
			}

			// Set income form if budget exists
			if (summary?.budget.total_income) {
				setIncomeForm({
					amount: summary.budget.total_income.toString(),
				});
			}
		} catch (error) {
			console.error("Error loading data:", error);
			toast.error("Failed to load budget data");
		} finally {
			setIsLoading(false);
		}
	};

	const handleIncomeSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		if (!incomeForm.amount) {
			return;
		}

		setIsLoading(true);
		try {
			const result = await updateMonthlyIncome(userId, {
				amount: Number(incomeForm.amount),
				month: selectedMonth,
				year: selectedYear,
			});

			if (result) {
				toast.success("Monthly income updated successfully");
				await loadData();
			} else {
				toast.error("Failed to update income");
			}
		} catch (error) {
			console.error("Error updating income:", error);
			toast.error("Failed to update income");
		} finally {
			setIsLoading(false);
		}
	};

	const handleExpenseSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		if (!expenseForm.category_id || !expenseForm.amount) {
			toast.error("Please fill in required fields");
			return;
		}

		setIsLoading(true);
		try {
			// First get the budget to ensure we have a budget_id
			const budget = await getOrCreateMonthlyBudget(
				userId,
				selectedMonth,
				selectedYear,
			);
			if (!budget) {
				toast.error("Failed to create budget");
				return;
			}

			const result = await createExpense(userId, budget.id, {
				category_id: expenseForm.category_id,
				amount: Number(expenseForm.amount),
				description: expenseForm.description,
				type: expenseForm.type,
			});

			if (result) {
				toast.success("Expense added successfully");
				setExpenseForm({
					category_id: "",
					amount: "",
					description: "",
					type: "expense",
				});
				await loadData();

				// Generate insights after adding expense
				await generateFinancialInsights(
					userId,
					selectedMonth,
					selectedYear,
				);
			} else {
				toast.error("Failed to add expense");
			}
		} catch (error) {
			console.error("Error adding expense:", error);
			toast.error("Failed to add expense");
		} finally {
			setIsLoading(false);
		}
	};

	const handleSavingsGoalSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		if (!savingsTarget.amount || !savingsTarget.targetDate) {
			toast.error("Please fill in both amount and target date");
			return;
		}



		setIsLoading(true);
		try {
			const goalData: CreateSavingsGoalInput = {
				target_amount: Number(savingsTarget.amount),
				target_date: savingsTarget.targetDate,
				title: `₹${formatCurrency(Number(savingsTarget.amount))} Savings Goal`,
				description: `Goal to save ₹${formatCurrency(Number(savingsTarget.amount))} by ${new Date(savingsTarget.targetDate).toLocaleDateString("en-IN")}`,
			};


			let result: any;
			if (activeSavingsGoal) {
				// Update existing goal
				result = await updateSavingsGoal(
					userId,
					activeSavingsGoal.id,
					goalData,
				);
			} else {
				// Create new goal
				result = await createSavingsGoal(userId, goalData);
			}


			if (result) {
				toast.success(
					activeSavingsGoal
						? "Savings goal updated successfully"
						: "Savings goal created successfully",
				);
				setActiveSavingsGoal(result);
				await loadData();
			} else {
				toast.error("Failed to save savings goal");
			}
		} catch (error) {
			console.error("Error saving savings goal:", error);
			toast.error("Failed to save savings goal");
		} finally {
			setIsLoading(false);
		}
	};

	const formatCurrency = (value: number) => {
		return value.toLocaleString("en-IN");
	};

	const getHealthIcon = () => {
		if (!budgetSummary) {
			return <Target className="w-5 h-5" />;
		}

		switch (budgetSummary.financialHealth) {
			case "healthy":
				return <CheckCircle className="w-5 h-5 text-emerald-500" />;
			case "risky":
				return <AlertCircle className="w-5 h-5 text-amber-500" />;
			case "overspending":
				return <AlertCircle className="w-5 h-5 text-red-500" />;
		}
	};

	const getHealthColor = () => {
		if (!budgetSummary) {
			return "from-gray-500 to-gray-600";
		}

		switch (budgetSummary.financialHealth) {
			case "healthy":
				return "from-emerald-500 to-teal-600";
			case "risky":
				return "from-amber-500 to-orange-600";
			case "overspending":
				return "from-red-500 to-pink-600";
		}
	};

	const getHealthMessage = () => {
		if (!budgetSummary) {
			return "Set up your budget to get started";
		}

		switch (budgetSummary.financialHealth) {
			case "healthy":
				return "Your finances are looking great!";
			case "risky":
				return "Keep an eye on your spending";
			case "overspending":
				return "You're over budget this month";
		}
	};

	// Icon mapping function to convert string names to Lucide React components
	const getIconComponent = (iconName?: string) => {
		const iconMap: Record<string, React.ComponentType<any>> = {
			Wallet,
			Briefcase,
			Building2,
			TrendingUp,
			Plus,
			UtensilsCrossed,
			Car,
			Home,
			Zap,
			Heart,
			ShoppingBag,
			Gamepad2,
			BookOpen,
			Shield,
			PiggyBank,
			CreditCard,
			Minus,
			Calendar,
			Target,
			Goal,
			BarChart3,
			LineChart,
			History,
		};

		const IconComponent = iconName ? iconMap[iconName] : Calendar;
		return IconComponent || Calendar;
	};

	// Show loading while checking authentication
	if (authLoading) {
		return (
			<div className="min-h-screen bg-gradient-to-br from-violet-50 via-purple-50 to-pink-50 dark:from-gray-900 dark:via-purple-900 dark:to-violet-900 flex items-center justify-center">
				<div className="text-center">
					<div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4" />
					<p className="text-gray-600 dark:text-gray-400">
						Loading...
					</p>
				</div>
			</div>
		);
	}

	// Don't render if not authenticated (useRequireAuth will redirect)
	if (!isAuthenticated) {
		return null;
	}

	return (
		<div className="min-h-screen bg-gradient-to-br from-violet-50 via-purple-50 to-pink-50 dark:from-gray-900 dark:via-purple-900 dark:to-violet-900 relative overflow-hidden">
			{/* Animated Background */}
			<div className="absolute inset-0 overflow-hidden">
				<div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-purple-400 to-pink-400 rounded-full mix-blend-multiply filter blur-xl opacity-20" />
				<div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-br from-blue-400 to-violet-400 rounded-full mix-blend-multiply filter blur-xl opacity-20" />
			</div>

			<div className="container mx-auto px-4 py-6 md:py-8 relative z-10">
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

				<div className="max-w-7xl mx-auto">
					{/* Hero Section */}
					<div className="text-center mb-8 md:mb-12 animate-slide-up animation-delay-200">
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

					{/* Financial Health Overview */}
					<Card className="bg-white/80 dark:bg-white/10 backdrop-blur-xl border-white/20 shadow-2xl mb-6 md:mb-8 animate-slide-up animation-delay-400">
						<CardContent className="p-4 md:p-8">
							<div className="flex flex-col md:flex-row md:items-center justify-between mb-4 md:mb-6">
								<div className="flex items-center gap-3 mb-4 md:mb-0">
									{getHealthIcon()}
									<div>
										<h3 className="text-xl md:text-2xl font-bold text-gray-900 dark:text-white">
											{new Date(
												selectedYear,
												selectedMonth - 1,
											).toLocaleDateString("en-IN", {
												month: "long",
												year: "numeric",
											})}
										</h3>
										<div className="flex flex-col md:flex-row md:items-center gap-2 md:gap-4">
											<p className="text-sm md:text-base text-gray-600 dark:text-gray-400">
												{getHealthMessage()}
											</p>
											{budgetSummary?.expenses.length && (
												<span className="text-xs md:text-sm bg-purple-100 dark:bg-purple-900/20 text-purple-700 dark:text-purple-300 px-2 py-1 rounded-full w-fit">
													{
														budgetSummary.expenses
															.length
													}{" "}
													transactions
												</span>
											)}
										</div>
									</div>
								</div>

								<div className="flex items-center gap-2">
									{/* Quick Action: Add Expense */}
									<Button
										variant="outline"
										size="sm"
										onClick={() => setActiveTab("expenses")}
										className="text-purple-600 border-purple-200 hover:bg-purple-50 dark:text-purple-400 dark:border-purple-800 dark:hover:bg-purple-900/20 text-xs md:text-sm"
									>
										<Plus className="w-3 md:w-4 h-3 md:h-4 mr-1" />
										<span className="hidden sm:inline">
											Add Expense
										</span>
										<span className="sm:hidden">Add</span>
									</Button>

									<Button
										variant="ghost"
										size="sm"
										onClick={() =>
											setShowBalance(!showBalance)
										}
										className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
									>
										{showBalance ? (
											<EyeOff className="w-3 md:w-4 h-3 md:h-4" />
										) : (
											<Eye className="w-3 md:w-4 h-3 md:h-4" />
										)}
									</Button>
								</div>
							</div>

							<div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-6">
								{/* Income */}
								<div className="bg-gradient-to-br from-emerald-500 to-teal-600 p-3 md:p-6 rounded-xl md:rounded-2xl text-white">
									<div className="flex items-center justify-between mb-1 md:mb-2">
										<TrendingUp className="w-4 md:w-6 h-4 md:h-6" />
										<span className="text-emerald-100 text-xs md:text-sm">
											Income
										</span>
									</div>
									<div className="text-lg md:text-2xl font-bold truncate">
										{showBalance
											? `₹${formatCurrency(budgetSummary?.budget.total_income || 0)}`
											: "••••••"}
									</div>
									<div className="text-xs md:text-sm text-emerald-100 mt-1 truncate">
										{budgetSummary?.budget.total_income
											? "Set for this month"
											: "Not set yet"}
									</div>
								</div>

								{/* Expenses */}
								<div className="bg-gradient-to-br from-red-500 to-pink-600 p-3 md:p-6 rounded-xl md:rounded-2xl text-white">
									<div className="flex items-center justify-between mb-1 md:mb-2">
										<TrendingDown className="w-4 md:w-6 h-4 md:h-6" />
										<span className="text-red-100 text-xs md:text-sm">
											Expenses
										</span>
									</div>
									<div className="text-lg md:text-2xl font-bold truncate">
										{showBalance
											? `₹${formatCurrency(budgetSummary?.budget.total_expenses || 0)}`
											: "••••••"}
									</div>
									<div className="text-xs md:text-sm text-red-100 mt-1 truncate">
										{budgetSummary?.expenses.length || 0}{" "}
										transactions
									</div>
								</div>

								{/* Balance */}
								<div
									className={`bg-gradient-to-br ${getHealthColor()} p-3 md:p-6 rounded-xl md:rounded-2xl text-white`}
								>
									<div className="flex items-center justify-between mb-1 md:mb-2">
										<DollarSign className="w-4 md:w-6 h-4 md:h-6" />
										<span className="text-white/80 text-xs md:text-sm">
											Balance
										</span>
									</div>
									<div className="text-lg md:text-2xl font-bold truncate">
										{showBalance
											? `₹${formatCurrency((budgetSummary?.budget.total_income || 0) - (budgetSummary?.budget.total_expenses || 0))}`
											: "••••••"}
									</div>
									<div className="text-xs md:text-sm text-white/80 mt-1 truncate">
										{(budgetSummary?.budget.total_income ||
											0) >=
										(budgetSummary?.budget.total_expenses ||
											0)
											? "Surplus"
											: "Deficit"}
									</div>
								</div>

								{/* Quick Stats */}
								<div className="bg-gradient-to-br from-purple-500 to-violet-600 p-3 md:p-6 rounded-xl md:rounded-2xl text-white">
									<div className="flex items-center justify-between mb-1 md:mb-2">
										<BarChart3 className="w-4 md:w-6 h-4 md:h-6" />
										<span className="text-purple-100 text-xs md:text-sm">
											This Month
										</span>
									</div>
									<div className="text-lg md:text-2xl font-bold">
										{budgetSummary?.budget.total_income
											? `${((budgetSummary.budget.total_expenses / budgetSummary.budget.total_income) * 100).toFixed(0)}%`
											: "0%"}
									</div>
									<div className="text-xs md:text-sm text-purple-100 mt-1 truncate">
										Budget used
									</div>
								</div>
							</div>

							{/* Enhanced Progress Section */}
							{budgetSummary?.budget?.total_income &&
								budgetSummary.budget.total_income > 0 && (
									<div className="mt-6 space-y-4">
										<div className="flex justify-between items-center text-sm text-gray-600 dark:text-gray-400">
											<span>Budget Progress</span>
											<div className="flex items-center gap-4">
												<span>
													₹
													{formatCurrency(
														budgetSummary.budget
															.total_expenses,
													)}{" "}
													/ ₹
													{formatCurrency(
														budgetSummary.budget
															.total_income,
													)}
												</span>
												<span className="font-medium">
													{(
														(budgetSummary.budget
															.total_expenses /
															budgetSummary.budget
																.total_income) *
														100
													).toFixed(1)}
													%
												</span>
											</div>
										</div>
										<div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3 relative overflow-hidden">
											<div
												className={`h-3 rounded-full bg-gradient-to-r ${getHealthColor()} transition-all duration-500 relative`}
												style={{
													width: `${Math.min(100, (budgetSummary.budget.total_expenses / budgetSummary.budget.total_income) * 100)}%`,
												}}
											>
												{/* Animated shine effect */}
												<div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-pulse" />
											</div>
											{/* Warning threshold marker at 80% */}
											<div
												className="absolute top-0 h-3 w-0.5 bg-amber-400"
												style={{ left: "80%" }}
											/>
										</div>

										{/* Smart recommendations */}
										<div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
											<div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
												<Target className="w-4 h-4 text-blue-500" />
												<span>
													Remaining budget:{" "}
													<strong className="text-blue-600 dark:text-blue-400">
														₹
														{formatCurrency(
															Math.max(
																0,
																budgetSummary
																	.budget
																	.total_income -
																	budgetSummary
																		.budget
																		.total_expenses,
															),
														)}
													</strong>
												</span>
											</div>
											<div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
												<Calendar className="w-4 h-4 text-purple-500" />
												<span>
													Daily budget:{" "}
													<strong className="text-purple-600 dark:text-purple-400">
														₹
														{formatCurrency(
															Math.round(
																Math.max(
																	0,
																	budgetSummary
																		.budget
																		.total_income -
																		budgetSummary
																			.budget
																			.total_expenses,
																) /
																	(new Date(
																		selectedYear,
																		selectedMonth,
																		0,
																	).getDate() -
																		new Date().getDate() +
																		1),
															),
														)}
													</strong>
												</span>
											</div>
										</div>
									</div>
								)}
						</CardContent>
					</Card>

					{/* Main Content Tabs */}
					<Tabs
						value={activeTab}
						onValueChange={setActiveTab}
						className="space-y-8"
					>
						<div className="flex flex-col gap-4">
							<TabsList className="grid w-full grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 bg-white/50 dark:bg-white/10 backdrop-blur-xl p-2 rounded-2xl">
								<TabsTrigger
									value="income"
									className="rounded-xl text-xs md:text-sm px-2 py-2"
								>
									<span className="hidden sm:inline">
										Set Income
									</span>
									<span className="sm:hidden">Income</span>
								</TabsTrigger>
								<TabsTrigger
									value="expenses"
									className="rounded-xl text-xs md:text-sm px-2 py-2"
								>
									<span className="hidden sm:inline">
										Add Expense
									</span>
									<span className="sm:hidden">Expense</span>
								</TabsTrigger>
								<TabsTrigger
									value="overview"
									className="rounded-xl text-xs md:text-sm px-2 py-2"
								>
									Overview
								</TabsTrigger>
								<TabsTrigger
									value="analytics"
									className="rounded-xl text-xs md:text-sm px-2 py-2"
								>
									Analytics
								</TabsTrigger>
								<TabsTrigger
									value="reports"
									className="rounded-xl text-xs md:text-sm px-2 py-2"
								>
									Reports
								</TabsTrigger>
								<TabsTrigger
									value="insights"
									className="rounded-xl text-xs md:text-sm px-2 py-2"
								>
									Insights
								</TabsTrigger>
							</TabsList>

							{/* Keyboard shortcuts hint */}
							<div className="hidden lg:flex items-center justify-center gap-2 text-xs text-gray-500 dark:text-gray-400 bg-white/30 dark:bg-white/5 px-3 py-2 rounded-lg">
								<span>Quick keys:</span>
								<kbd className="px-1.5 py-0.5 bg-gray-200 dark:bg-gray-700 rounded">
									1-6
								</kbd>
								<span>for tabs,</span>
								<kbd className="px-1.5 py-0.5 bg-gray-200 dark:bg-gray-700 rounded">
									+
								</kbd>
								<span>to add expense</span>
							</div>
						</div>

						{/* Set Income Tab */}
						<TabsContent value="income">
							<Card className="bg-white/80 dark:bg-white/10 backdrop-blur-xl border-white/20 shadow-2xl">
								<CardHeader>
									<CardTitle className="flex items-center gap-3">
										<div className="p-3 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl text-white">
											<TrendingUp className="w-6 h-6" />
										</div>
										<div>
											<h2 className="text-2xl font-bold text-gray-900 dark:text-white">
												Set Monthly Income
											</h2>
											<p className="text-gray-600 dark:text-gray-400">
												Update your monthly income to
												track your budget
											</p>
										</div>
									</CardTitle>
								</CardHeader>
								<CardContent>
									<form
										onSubmit={handleIncomeSubmit}
										className="space-y-6"
									>
										<div className="space-y-3">
											<Label
												htmlFor="income"
												className="text-gray-700 dark:text-gray-300 font-medium flex items-center gap-2"
											>
												<IndianRupee className="w-4 h-4 text-emerald-500" />
												Monthly Income
											</Label>
											<div className="relative group">
												<IndianRupee className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400 group-focus-within:text-emerald-500 transition-colors" />
												<Input
													id="income"
													placeholder="50,000"
													className="pl-12 h-14 text-lg bg-white/50 dark:bg-white/5 border-gray-200 dark:border-gray-700 focus:border-emerald-500 dark:focus:border-emerald-400 transition-all duration-300"
													value={incomeForm.amount}
													onChange={(e) =>
														setIncomeForm({
															amount: e.target.value.replace(
																/[^0-9]/g,
																"",
															),
														})
													}
													required
												/>
											</div>
											{incomeForm.amount && (
												<p className="text-sm text-emerald-600 dark:text-emerald-400 font-medium">
													₹
													{formatCurrency(
														Number(
															incomeForm.amount,
														),
													)}
												</p>
											)}
										</div>

										<Button
											type="submit"
											disabled={
												isLoading || !incomeForm.amount
											}
											className="w-full h-14 text-lg bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
										>
											{isLoading
												? "Updating..."
												: "Update Income"}
										</Button>
									</form>
								</CardContent>
							</Card>
						</TabsContent>

						{/* Add Expense Tab */}
						<TabsContent value="expenses">
							<Card className="bg-white/80 dark:bg-white/10 backdrop-blur-xl border-white/20 shadow-2xl">
								<CardHeader>
									<CardTitle className="flex items-center gap-3">
										<div className="p-3 bg-gradient-to-br from-red-500 to-pink-600 rounded-2xl text-white">
											<Plus className="w-6 h-6" />
										</div>
										<div>
											<h2 className="text-2xl font-bold text-gray-900 dark:text-white">
												Add Expense
											</h2>
											<p className="text-gray-600 dark:text-gray-400">
												Track your spending by category
											</p>
										</div>
									</CardTitle>
								</CardHeader>
								<CardContent>
									<form
										onSubmit={handleExpenseSubmit}
										className="space-y-6"
									>
										<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
											{/* Category */}
											<div className="space-y-3">
												<Label className="text-gray-700 dark:text-gray-300 font-medium">
													Category
												</Label>
												<Select
													value={
														expenseForm.category_id
													}
													onValueChange={(value) =>
														setExpenseForm(
															(prev) => ({
																...prev,
																category_id:
																	value,
															}),
														)
													}
												>
													<SelectTrigger className="h-14 bg-white/50 dark:bg-white/5 border-gray-200 dark:border-gray-700">
														<SelectValue placeholder="Select category" />
													</SelectTrigger>
													<SelectContent>
														{categories.map(
															(category) => {
																const IconComponent =
																	getIconComponent(
																		category.icon,
																	);
																return (
																	<SelectItem
																		key={
																			category.id
																		}
																		value={
																			category.id
																		}
																	>
																		<div className="flex items-center gap-3">
																			<div
																				className="w-6 h-6 rounded flex items-center justify-center text-white text-xs"
																				style={{
																					backgroundColor:
																						category.color,
																				}}
																			>
																				<IconComponent className="w-3 h-3" />
																			</div>
																			<span>
																				{
																					category.name
																				}
																			</span>
																		</div>
																	</SelectItem>
																);
															},
														)}
													</SelectContent>
												</Select>
											</div>

											{/* Amount */}
											<div className="space-y-3">
												<Label className="text-gray-700 dark:text-gray-300 font-medium flex items-center gap-2">
													<IndianRupee className="w-4 h-4 text-red-500" />
													Amount
												</Label>
												<div className="relative group">
													<IndianRupee className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400 group-focus-within:text-red-500 transition-colors" />
													<Input
														id="expense-amount"
														placeholder="1,000"
														className="pl-12 h-14 text-lg bg-white/50 dark:bg-white/5 border-gray-200 dark:border-gray-700 focus:border-red-500 dark:focus:border-red-400 transition-all duration-300"
														value={
															expenseForm.amount
														}
														onChange={(e) =>
															setExpenseForm(
																(prev) => ({
																	...prev,
																	amount: e.target.value.replace(
																		/[^0-9]/g,
																		"",
																	),
																}),
															)
														}
														required
													/>
												</div>
											</div>
										</div>

										{/* Description */}
										<div className="space-y-3">
											<Label className="text-gray-700 dark:text-gray-300 font-medium">
												Description (Optional)
											</Label>
											<Input
												placeholder="e.g., Grocery shopping at supermarket"
												className="h-14 bg-white/50 dark:bg-white/5 border-gray-200 dark:border-gray-700"
												value={expenseForm.description}
												onChange={(e) =>
													setExpenseForm((prev) => ({
														...prev,
														description:
															e.target.value,
													}))
												}
											/>
										</div>

										<Button
											type="submit"
											disabled={
												isLoading ||
												!expenseForm.category_id ||
												!expenseForm.amount
											}
											className="w-full h-14 text-lg bg-gradient-to-r from-red-500 to-pink-600 hover:from-red-600 hover:to-pink-700 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
										>
											{isLoading
												? "Adding..."
												: "Add Expense"}
										</Button>
									</form>
								</CardContent>
							</Card>
						</TabsContent>

						{/* Overview Tab */}
						<TabsContent value="overview">
							<div className="space-y-8">
								{/* Quick Stats Grid */}
								<div className="grid grid-cols-2 md:grid-cols-4 gap-4">
									{/* Total Expenses */}
									<div className="bg-white/80 dark:bg-white/10 backdrop-blur-xl border-white/20 shadow-lg p-4 rounded-xl">
										<div className="flex items-center gap-2 mb-2">
											<CreditCard className="w-5 h-5 text-red-500" />
											<span className="text-sm text-gray-600 dark:text-gray-400">
												Total Expenses
											</span>
										</div>
										<p className="text-xl font-bold text-gray-900 dark:text-white">
											₹
											{formatCurrency(
												budgetSummary?.budget
													.total_expenses || 0,
											)}
										</p>
										<p className="text-xs text-gray-500 dark:text-gray-400">
											{budgetSummary?.expenses.length ||
												0}{" "}
											transactions
										</p>
									</div>

									{/* Average Transaction */}
									<div className="bg-white/80 dark:bg-white/10 backdrop-blur-xl border-white/20 shadow-lg p-4 rounded-xl">
										<div className="flex items-center gap-2 mb-2">
											<BarChart3 className="w-5 h-5 text-blue-500" />
											<span className="text-sm text-gray-600 dark:text-gray-400">
												Avg Transaction
											</span>
										</div>
										<p className="text-xl font-bold text-gray-900 dark:text-white">
											₹
											{formatCurrency(
												budgetSummary?.expenses.length
													? Math.round(
															(budgetSummary
																.budget
																.total_expenses ||
																0) /
																budgetSummary
																	.expenses
																	.length,
														)
													: 0,
											)}
										</p>
									</div>

									{/* Top Category */}
									<div className="bg-white/80 dark:bg-white/10 backdrop-blur-xl border-white/20 shadow-lg p-4 rounded-xl">
										<div className="flex items-center gap-2 mb-2">
											<PieChart className="w-5 h-5 text-purple-500" />
											<span className="text-sm text-gray-600 dark:text-gray-400">
												Top Category
											</span>
										</div>
										<p className="text-sm font-bold text-gray-900 dark:text-white truncate">
											{budgetSummary?.categoryBreakdown[0]
												?.category.name || "N/A"}
										</p>
										<p className="text-xs text-gray-500 dark:text-gray-400">
											{budgetSummary?.categoryBreakdown[0]?.percentage.toFixed(
												1,
											) || 0}
											% of spending
										</p>
									</div>

									{/* Savings Rate */}
									<div className="bg-white/80 dark:bg-white/10 backdrop-blur-xl border-white/20 shadow-lg p-4 rounded-xl">
										<div className="flex items-center gap-2 mb-2">
											<PiggyBank className="w-5 h-5 text-emerald-500" />
											<span className="text-sm text-gray-600 dark:text-gray-400">
												Savings Rate
											</span>
										</div>
										<p className="text-xl font-bold text-gray-900 dark:text-white">
											{budgetSummary?.budget.total_income
												? Math.max(
														0,
														((budgetSummary.budget
															.total_income -
															(budgetSummary
																.budget
																.total_expenses ||
																0)) /
															budgetSummary.budget
																.total_income) *
															100,
													).toFixed(1)
												: 0}
											%
										</p>
									</div>
								</div>

								{/* Main Content Grid */}
								<div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
									{/* Recent Expenses */}
									<Card className="bg-white/80 dark:bg-white/10 backdrop-blur-xl border-white/20 shadow-2xl">
										<CardHeader>
											<CardTitle className="flex items-center justify-between">
												<div className="flex items-center gap-3">
													<Calendar className="w-6 h-6 text-purple-600" />
													Recent Expenses
												</div>
												<span className="text-sm text-gray-500 dark:text-gray-400">
													Last{" "}
													{Math.min(
														5,
														budgetSummary?.expenses
															.length || 0,
													)}
												</span>
											</CardTitle>
										</CardHeader>
										<CardContent>
											<div className="space-y-3">
												{budgetSummary?.expenses
													.slice(0, 5)
													.map((expense) => {
														const IconComponent =
															getIconComponent(
																expense.category
																	?.icon,
															);
														return (
															<div
																key={expense.id}
																className="p-3 sm:p-4 bg-white/50 dark:bg-white/5 rounded-xl hover:bg-white/70 dark:hover:bg-white/10 transition-colors"
															>
																<div className="flex items-center justify-between">
																	<div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
																		<div
																			className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg flex items-center justify-center text-white flex-shrink-0"
																			style={{
																				backgroundColor:
																					expense
																						.category
																						?.color,
																			}}
																		>
																			<IconComponent className="w-4 h-4 sm:w-5 sm:h-5" />
																		</div>
																		<div className="min-w-0 flex-1">
																			<p className="font-medium text-gray-900 dark:text-white text-sm sm:text-base truncate">
																				{expense.description ||
																					expense
																						.category
																						?.name}
																			</p>
																			<p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 truncate">
																				{
																					expense
																						.category
																						?.name
																				}
																			</p>
																		</div>
																	</div>
																	<span className="font-bold text-red-600 dark:text-red-400 text-sm sm:text-base flex-shrink-0 ml-2">
																		₹
																		{formatCurrency(
																			Number(
																				expense.amount,
																			),
																		)}
																	</span>
																</div>
																{/* Timestamp row - separate on mobile */}
																<div className="mt-2 text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1">
																	<Calendar className="w-3 h-3" />
																	<span>
																		{new Date(
																			expense.date,
																		).toLocaleDateString(
																			"en-IN",
																			{
																				day: "numeric",
																				month: "short",
																				hour: "2-digit",
																				minute: "2-digit",
																			},
																		)}
																	</span>
																</div>
															</div>
														);
													})}

												{(!budgetSummary?.expenses ||
													budgetSummary.expenses
														.length === 0) && (
													<div className="text-center py-8 text-gray-500 dark:text-gray-400">
														<Calendar className="w-12 h-12 mx-auto mb-4 opacity-50" />
														<p>
															No expenses recorded
															yet
														</p>
														<p className="text-sm mt-1">
															Add your first
															expense to get
															started
														</p>
													</div>
												)}
											</div>
										</CardContent>
									</Card>

									{/* Enhanced Category Breakdown */}
									<Card className="bg-white/80 dark:bg-white/10 backdrop-blur-xl border-white/20 shadow-2xl">
										<CardHeader>
											<CardTitle className="flex items-center justify-between">
												<div className="flex items-center gap-3">
													<PieChart className="w-6 h-6 text-purple-600" />
													Category Breakdown
												</div>
												<span className="text-sm text-gray-500 dark:text-gray-400">
													{budgetSummary
														?.categoryBreakdown
														.length || 0}{" "}
													categories
												</span>
											</CardTitle>
										</CardHeader>
										<CardContent>
											<div className="space-y-4">
												{budgetSummary?.categoryBreakdown.map(
													(category, index) => {
														const IconComponent =
															getIconComponent(
																category
																	.category
																	.icon,
															);
														return (
															<div
																key={
																	category
																		.category
																		.id
																}
																className="space-y-3"
															>
																<div className="flex items-center justify-between">
																	<div className="flex items-center gap-3">
																		<span className="text-gray-400 text-sm w-6">
																			#
																			{index +
																				1}
																		</span>
																		<div
																			className="w-8 h-8 rounded-lg flex items-center justify-center text-white text-sm"
																			style={{
																				backgroundColor:
																					category
																						.category
																						.color,
																			}}
																		>
																			<IconComponent className="w-4 h-4" />
																		</div>
																		<div>
																			<span className="font-medium text-gray-900 dark:text-white">
																				{
																					category
																						.category
																						.name
																				}
																			</span>
																			<div className="text-xs text-gray-500 dark:text-gray-400">
																				{
																					budgetSummary.expenses.filter(
																						(
																							e,
																						) =>
																							e.category_id ===
																							category
																								.category
																								.id,
																					)
																						.length
																				}{" "}
																				transactions
																			</div>
																		</div>
																	</div>
																	<div className="text-right">
																		<p className="font-bold text-gray-900 dark:text-white">
																			₹
																			{formatCurrency(
																				category.total,
																			)}
																		</p>
																		<p className="text-sm text-gray-500 dark:text-gray-400">
																			{category.percentage.toFixed(
																				1,
																			)}
																			%
																		</p>
																	</div>
																</div>
																<div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
																	<div
																		className="h-2 rounded-full transition-all duration-500"
																		style={{
																			width: `${category.percentage}%`,
																			backgroundColor:
																				category
																					.category
																					.color,
																		}}
																	/>
																</div>
															</div>
														);
													},
												)}

												{(!budgetSummary?.categoryBreakdown ||
													budgetSummary
														.categoryBreakdown
														.length === 0) && (
													<div className="text-center py-8 text-gray-500 dark:text-gray-400">
														<PieChart className="w-12 h-12 mx-auto mb-4 opacity-50" />
														<p>
															No expenses to
															analyze yet
														</p>
														<p className="text-sm mt-1">
															Start tracking to
															see category
															breakdown
														</p>
													</div>
												)}
											</div>
										</CardContent>
									</Card>
								</div>

								{/* Monthly Financial Health Summary */}
								{budgetSummary && (
									<Card className="bg-white/80 dark:bg-white/10 backdrop-blur-xl border-white/20 shadow-2xl">
										<CardHeader>
											<CardTitle className="flex items-center gap-3">
												<Zap className="w-6 h-6 text-purple-600" />
												Financial Health Summary
											</CardTitle>
										</CardHeader>
										<CardContent>
											<div className="grid grid-cols-1 md:grid-cols-3 gap-6">
												{/* Budget Utilization */}
												<div className="text-center">
													<div className="w-20 h-20 mx-auto mb-4 relative">
														<div className="w-full h-full rounded-full border-8 border-gray-200 dark:border-gray-700" />
														<div
															className={`absolute inset-0 rounded-full border-8 border-transparent transition-all duration-1000 ${
																budgetSummary.financialHealth ===
																"healthy"
																	? "border-t-emerald-500 border-r-emerald-500"
																	: budgetSummary.financialHealth ===
																			"risky"
																		? "border-t-amber-500 border-r-amber-500"
																		: "border-t-red-500 border-r-red-500"
															}`}
															style={{
																transform: `rotate(${
																	budgetSummary
																		.budget
																		.total_income
																		? Math.min(
																				360,
																				(budgetSummary
																					.budget
																					.total_expenses /
																					budgetSummary
																						.budget
																						.total_income) *
																					360,
																			)
																		: 0
																}deg)`,
															}}
														/>
														<div className="absolute inset-0 flex items-center justify-center">
															<span className="text-lg font-bold text-gray-900 dark:text-white">
																{budgetSummary
																	.budget
																	.total_income
																	? Math.round(
																			(budgetSummary
																				.budget
																				.total_expenses /
																				budgetSummary
																					.budget
																					.total_income) *
																				100,
																		)
																	: 0}
																%
															</span>
														</div>
													</div>
													<h4 className="font-semibold text-gray-900 dark:text-white">
														Budget Used
													</h4>
													<p className="text-sm text-gray-500 dark:text-gray-400">
														₹
														{formatCurrency(
															budgetSummary.budget
																.total_expenses,
														)}{" "}
														of ₹
														{formatCurrency(
															budgetSummary.budget
																.total_income ||
																0,
														)}
													</p>
												</div>

												{/* Spending Velocity */}
												<div className="text-center">
													<div className="w-20 h-20 mx-auto mb-4 flex items-center justify-center bg-gradient-to-br from-blue-500 to-purple-600 rounded-full text-white">
														<Zap className="w-10 h-10" />
													</div>
													<h4 className="font-semibold text-gray-900 dark:text-white">
														Daily Average
													</h4>
													<p className="text-lg font-bold text-blue-600 dark:text-blue-400">
														₹
														{formatCurrency(
															Math.round(
																(budgetSummary
																	.budget
																	.total_expenses ||
																	0) /
																	new Date().getDate(),
															),
														)}
													</p>
													<p className="text-sm text-gray-500 dark:text-gray-400">
														per day
													</p>
												</div>

												{/* Projection */}
												<div className="text-center">
													<div
														className={`w-20 h-20 mx-auto mb-4 flex items-center justify-center rounded-full text-white ${
															budgetSummary.financialHealth ===
															"healthy"
																? "bg-gradient-to-br from-emerald-500 to-teal-600"
																: budgetSummary.financialHealth ===
																		"risky"
																	? "bg-gradient-to-br from-amber-500 to-orange-600"
																	: "bg-gradient-to-br from-red-500 to-pink-600"
														}`}
													>
														<Target className="w-10 h-10" />
													</div>
													<h4 className="font-semibold text-gray-900 dark:text-white">
														Month-end Projection
													</h4>
													<p
														className={`text-lg font-bold ${
															budgetSummary.financialHealth ===
															"healthy"
																? "text-emerald-600 dark:text-emerald-400"
																: budgetSummary.financialHealth ===
																		"risky"
																	? "text-amber-600 dark:text-amber-400"
																	: "text-red-600 dark:text-red-400"
														}`}
													>
														₹
														{formatCurrency(
															Math.round(
																((budgetSummary
																	.budget
																	.total_expenses ||
																	0) /
																	new Date().getDate()) *
																	new Date(
																		selectedYear,
																		selectedMonth,
																		0,
																	).getDate(),
															),
														)}
													</p>
													<p className="text-sm text-gray-500 dark:text-gray-400">
														estimated
													</p>
												</div>
											</div>
										</CardContent>
									</Card>
								)}
							</div>
						</TabsContent>

						{/* Analytics Tab */}
						<TabsContent value="analytics">
							<div className="space-y-8">
								{/* Monthly History Comparison */}
								<Card className="bg-white/80 dark:bg-white/10 backdrop-blur-xl border-white/20 shadow-2xl">
									<CardHeader>
										<div className="flex items-center justify-between">
											<CardTitle className="flex items-center gap-3">
												<History className="w-6 h-6 text-purple-600" />
												Monthly History Comparison
											</CardTitle>
											<Select
												value={comparisonPeriod.toString()}
												onValueChange={(value) =>
													setComparisonPeriod(
														Number(value),
													)
												}
											>
												<SelectTrigger className="w-32">
													<SelectValue />
												</SelectTrigger>
												<SelectContent>
													<SelectItem value="3">
														3 Months
													</SelectItem>
													<SelectItem value="6">
														6 Months
													</SelectItem>
													<SelectItem value="12">
														12 Months
													</SelectItem>
												</SelectContent>
											</Select>
										</div>
									</CardHeader>
									<CardContent>
										{monthlyHistory.length > 0 ? (
											<div className="space-y-6">
												{/* Trend Cards */}
												<div className="grid grid-cols-1 md:grid-cols-3 gap-4">
													{/* Average Income */}
													<div className="bg-emerald-50 dark:bg-emerald-900/20 p-4 rounded-xl">
														<div className="flex items-center gap-2 mb-2">
															<TrendingUp className="w-5 h-5 text-emerald-600" />
															<span className="text-sm font-medium text-emerald-800 dark:text-emerald-200">
																Avg Income
															</span>
														</div>
														<p className="text-2xl font-bold text-emerald-700 dark:text-emerald-300">
															₹
															{formatCurrency(
																Math.round(
																	monthlyHistory.reduce(
																		(
																			sum,
																			h,
																		) =>
																			sum +
																			(h
																				.budget
																				.total_income ||
																				0),
																		0,
																	) /
																		monthlyHistory.length,
																),
															)}
														</p>
													</div>

													{/* Average Expenses */}
													<div className="bg-red-50 dark:bg-red-900/20 p-4 rounded-xl">
														<div className="flex items-center gap-2 mb-2">
															<TrendingDown className="w-5 h-5 text-red-600" />
															<span className="text-sm font-medium text-red-800 dark:text-red-200">
																Avg Expenses
															</span>
														</div>
														<p className="text-2xl font-bold text-red-700 dark:text-red-300">
															₹
															{formatCurrency(
																Math.round(
																	monthlyHistory.reduce(
																		(
																			sum,
																			h,
																		) =>
																			sum +
																			(h
																				.budget
																				.total_expenses ||
																				0),
																		0,
																	) /
																		monthlyHistory.length,
																),
															)}
														</p>
													</div>

													{/* Average Savings */}
													<div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-xl">
														<div className="flex items-center gap-2 mb-2">
															<PiggyBank className="w-5 h-5 text-blue-600" />
															<span className="text-sm font-medium text-blue-800 dark:text-blue-200">
																Avg Savings
															</span>
														</div>
														<p className="text-2xl font-bold text-blue-700 dark:text-blue-300">
															₹
															{formatCurrency(
																Math.round(
																	monthlyHistory.reduce(
																		(
																			sum,
																			h,
																		) =>
																			sum +
																			((h
																				.budget
																				.total_income ||
																				0) -
																				(h
																					.budget
																					.total_expenses ||
																					0)),
																		0,
																	) /
																		monthlyHistory.length,
																),
															)}
														</p>
													</div>
												</div>

												{/* Monthly Breakdown */}
												<div className="space-y-4">
													<h3 className="text-lg font-semibold text-gray-900 dark:text-white">
														Monthly Breakdown
													</h3>
													{monthlyHistory.map(
														(history, _index) => {
															const savings =
																(history.budget
																	.total_income ||
																	0) -
																(history.budget
																	.total_expenses ||
																	0);
															const savingsPercentage =
																history.budget
																	.total_income
																	? (savings /
																			history
																				.budget
																				.total_income) *
																		100
																	: 0;

															return (
																<div
																	key={`${history.budget.month}-${history.budget.year}`}
																	className="p-4 bg-white/50 dark:bg-white/5 rounded-xl"
																>
																	<div className="flex items-center justify-between mb-3">
																		<h4 className="font-semibold text-gray-900 dark:text-white">
																			{new Date(
																				history
																					.budget
																					.year,
																				history
																					.budget
																					.month -
																					1,
																			).toLocaleDateString(
																				"en-IN",
																				{
																					month: "long",
																					year: "numeric",
																				},
																			)}
																		</h4>
																		<div
																			className={`px-3 py-1 rounded-full text-xs font-medium ${
																				savings >=
																				0
																					? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/20 dark:text-emerald-300"
																					: "bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-300"
																			}`}
																		>
																			{savings >=
																			0
																				? `+${savingsPercentage.toFixed(1)}% saved`
																				: `${savingsPercentage.toFixed(1)}% deficit`}
																		</div>
																	</div>

																	<div className="grid grid-cols-3 gap-4 text-sm">
																		<div>
																			<p className="text-gray-500 dark:text-gray-400">
																				Income
																			</p>
																			<p className="font-semibold text-emerald-600 dark:text-emerald-400">
																				₹
																				{formatCurrency(
																					history
																						.budget
																						.total_income ||
																						0,
																				)}
																			</p>
																		</div>
																		<div>
																			<p className="text-gray-500 dark:text-gray-400">
																				Expenses
																			</p>
																			<p className="font-semibold text-red-600 dark:text-red-400">
																				₹
																				{formatCurrency(
																					history
																						.budget
																						.total_expenses ||
																						0,
																				)}
																			</p>
																		</div>
																		<div>
																			<p className="text-gray-500 dark:text-gray-400">
																				{savings >=
																				0
																					? "Savings"
																					: "Deficit"}
																			</p>
																			<p
																				className={`font-semibold ${
																					savings >=
																					0
																						? "text-blue-600 dark:text-blue-400"
																						: "text-orange-600 dark:text-orange-400"
																				}`}
																			>
																				₹
																				{formatCurrency(
																					Math.abs(
																						savings,
																					),
																				)}
																			</p>
																		</div>
																	</div>

																	{/* Progress bar */}
																	<div className="mt-3">
																		<div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
																			<div
																				className={`h-2 rounded-full transition-all duration-500 ${
																					savings >=
																					0
																						? "bg-gradient-to-r from-emerald-500 to-blue-500"
																						: "bg-gradient-to-r from-red-500 to-orange-500"
																				}`}
																				style={{
																					width: `${Math.min(100, Math.abs(savingsPercentage))}%`,
																				}}
																			/>
																		</div>
																	</div>
																</div>
															);
														},
													)}
												</div>
											</div>
										) : (
											<div className="text-center py-12 text-gray-500 dark:text-gray-400">
												<History className="w-16 h-16 mx-auto mb-4 opacity-50" />
												<h3 className="text-lg font-medium mb-2">
													No historical data available
												</h3>
												<p>
													Keep using the budget
													analyzer to build your
													financial history
												</p>
											</div>
										)}
									</CardContent>
								</Card>

								{/* Savings Goals */}
								<Card className="bg-white/80 dark:bg-white/10 backdrop-blur-xl border-white/20 shadow-2xl">
									<CardHeader>
										<CardTitle className="flex items-center gap-3">
											<Target className="w-6 h-6 text-purple-600" />
											Savings Goals & Targets
										</CardTitle>
									</CardHeader>
									<CardContent>
										<form
											onSubmit={handleSavingsGoalSubmit}
											className="space-y-6"
										>
											{/* Set Savings Target */}
											<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
												<div className="space-y-3">
													<Label className="text-gray-700 dark:text-gray-300 font-medium flex items-center gap-2">
														<Target className="w-4 h-4 text-purple-500" />
														Savings Target Amount
													</Label>
													<div className="relative group">
														<IndianRupee className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400 group-focus-within:text-purple-500 transition-colors" />
														<Input
															placeholder="10,000"
															className="pl-12 h-12 bg-white/50 dark:bg-white/5 border-gray-200 dark:border-gray-700 focus:border-purple-500 dark:focus:border-purple-400"
															value={
																savingsTarget.amount
															}
															onChange={(e) =>
																setSavingsTarget(
																	(prev) => ({
																		...prev,
																		amount: e.target.value.replace(
																			/[^0-9]/g,
																			"",
																		),
																	}),
																)
															}
															required
														/>
													</div>
												</div>

												<div className="space-y-3">
													<Label className="text-gray-700 dark:text-gray-300 font-medium flex items-center gap-2">
														<Calendar className="w-4 h-4 text-purple-500" />
														Target Date
													</Label>
													<Input
														type="date"
														className="h-12 bg-white/50 dark:bg-white/5 border-gray-200 dark:border-gray-700 focus:border-purple-500 dark:focus:border-purple-400"
														value={
															savingsTarget.targetDate
														}
														onChange={(e) =>
															setSavingsTarget(
																(prev) => ({
																	...prev,
																	targetDate:
																		e.target
																			.value,
																}),
															)
														}
														min={
															new Date()
																.toISOString()
																.split("T")[0]
														}
														required
													/>
												</div>
											</div>

											{/* Submit Button */}
											<div className="flex gap-3">
												<Button
													type="submit"
													className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white shadow-lg h-12"
													disabled={
														isLoading ||
														!savingsTarget.amount ||
														!savingsTarget.targetDate
													}
												>
													<Target className="w-4 h-4 mr-2" />
													{activeSavingsGoal
														? "Update Savings Goal"
														: "Set Savings Goal"}
												</Button>
												{activeSavingsGoal && (
													<Button
														type="button"
														variant="outline"
														className="px-6 h-12"
														onClick={() => {
															setSavingsTarget({
																amount: "",
																targetDate: "",
															});
															setActiveSavingsGoal(
																null,
															);
														}}
													>
														Clear
													</Button>
												)}
											</div>

											{/* Current Progress */}
											{savingsTarget.amount && (
												<div className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 p-6 rounded-xl">
													<h4 className="font-semibold text-gray-900 dark:text-white mb-4">
														Current Progress
													</h4>

													<div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
														<div>
															<p className="text-sm text-gray-500 dark:text-gray-400">
																Target Amount
															</p>
															<p className="text-xl font-bold text-purple-600 dark:text-purple-400">
																₹
																{formatCurrency(
																	Number(
																		savingsTarget.amount,
																	),
																)}
															</p>
														</div>
														<div>
															<p className="text-sm text-gray-500 dark:text-gray-400">
																Current Savings
															</p>
															<p className="text-xl font-bold text-emerald-600 dark:text-emerald-400">
																₹
																{formatCurrency(
																	Math.max(
																		0,
																		(budgetSummary
																			?.budget
																			.total_income ||
																			0) -
																			(budgetSummary
																				?.budget
																				.total_expenses ||
																				0),
																	),
																)}
															</p>
														</div>
														<div>
															<p className="text-sm text-gray-500 dark:text-gray-400">
																Progress
															</p>
															<p className="text-xl font-bold text-blue-600 dark:text-blue-400">
																{Number(
																	savingsTarget.amount,
																) > 0
																	? Math.min(
																			100,
																			(Math.max(
																				0,
																				(budgetSummary
																					?.budget
																					.total_income ||
																					0) -
																					(budgetSummary
																						?.budget
																						.total_expenses ||
																						0),
																			) /
																				Number(
																					savingsTarget.amount,
																				)) *
																				100,
																		).toFixed(
																			1,
																		)
																	: 0}
																%
															</p>
														</div>
													</div>

													<div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-4">
														<div
															className="h-4 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 transition-all duration-500"
															style={{
																width: `${
																	Number(
																		savingsTarget.amount,
																	) > 0
																		? Math.min(
																				100,
																				(Math.max(
																					0,
																					(budgetSummary
																						?.budget
																						.total_income ||
																						0) -
																						(budgetSummary
																							?.budget
																							.total_expenses ||
																							0),
																				) /
																					Number(
																						savingsTarget.amount,
																					)) *
																					100,
																			)
																		: 0
																}%`,
															}}
														/>
													</div>

													{savingsTarget.targetDate && (
														<div className="mt-4 text-sm text-gray-600 dark:text-gray-400">
															<p>
																Target date:{" "}
																{new Date(
																	savingsTarget.targetDate,
																).toLocaleDateString(
																	"en-IN",
																	{
																		day: "numeric",
																		month: "long",
																		year: "numeric",
																	},
																)}
															</p>
															{new Date(
																savingsTarget.targetDate,
															) > new Date() && (
																<p>
																	{Math.ceil(
																		(new Date(
																			savingsTarget.targetDate,
																		).getTime() -
																			new Date().getTime()) /
																			(1000 *
																				60 *
																				60 *
																				24),
																	)}{" "}
																	days
																	remaining
																</p>
															)}
														</div>
													)}
												</div>
											)}
										</form>
									</CardContent>
								</Card>

								{/* Advanced Category Analytics */}
								<Card className="bg-white/80 dark:bg-white/10 backdrop-blur-xl border-white/20 shadow-2xl">
									<CardHeader>
										<CardTitle className="flex items-center gap-3">
											<BarChart3 className="w-6 h-6 text-purple-600" />
											Category Trends Analysis
										</CardTitle>
									</CardHeader>
									<CardContent>
										{budgetSummary?.categoryBreakdown
											.length ? (
											<div className="space-y-6">
												{/* Top Categories */}
												<div>
													<h4 className="font-semibold text-gray-900 dark:text-white mb-4">
														Top Spending Categories
													</h4>
													<div className="space-y-3">
														{budgetSummary.categoryBreakdown
															.sort(
																(a, b) =>
																	b.total -
																	a.total,
															)
															.slice(0, 5)
															.map(
																(
																	category,
																	index,
																) => {
																	const IconComponent =
																		getIconComponent(
																			category
																				.category
																				.icon,
																		);
																	const avgFromHistory =
																		monthlyHistory.length >
																		0
																			? monthlyHistory.reduce(
																					(
																						sum,
																						h,
																					) => {
																						const catExpense =
																							h.categoryBreakdown.find(
																								(
																									c,
																								) =>
																									c
																										.category
																										.id ===
																									category
																										.category
																										.id,
																							);
																						return (
																							sum +
																							(catExpense
																								? catExpense.total
																								: 0)
																						);
																					},
																					0,
																				) /
																				monthlyHistory.length
																			: 0;

																	const isIncreasing =
																		category.total >
																		avgFromHistory;

																	return (
																		<div
																			key={
																				category
																					.category
																					.id
																			}
																			className="flex items-center justify-between p-4 bg-white/50 dark:bg-white/5 rounded-xl"
																		>
																			<div className="flex items-center gap-4">
																				<div className="flex items-center gap-1 text-gray-400 text-sm w-8">
																					#
																					{index +
																						1}
																				</div>
																				<div
																					className="w-10 h-10 rounded-lg flex items-center justify-center text-white"
																					style={{
																						backgroundColor:
																							category
																								.category
																								.color,
																					}}
																				>
																					<IconComponent className="w-5 h-5" />
																				</div>
																				<div>
																					<p className="font-medium text-gray-900 dark:text-white">
																						{
																							category
																								.category
																								.name
																						}
																					</p>
																					<div className="flex items-center gap-2 text-sm">
																						<span className="text-gray-500 dark:text-gray-400">
																							{category.percentage.toFixed(
																								1,
																							)}
																							%
																							of
																							total
																						</span>
																						{avgFromHistory >
																							0 && (
																							<div
																								className={`flex items-center gap-1 ${
																									isIncreasing
																										? "text-red-500"
																										: "text-emerald-500"
																								}`}
																							>
																								{isIncreasing ? (
																									<ChevronUp className="w-3 h-3" />
																								) : (
																									<ChevronDown className="w-3 h-3" />
																								)}
																								<span className="text-xs">
																									{Math.abs(
																										((category.total -
																											avgFromHistory) /
																											avgFromHistory) *
																											100,
																									).toFixed(
																										1,
																									)}
																									%
																								</span>
																							</div>
																						)}
																					</div>
																				</div>
																			</div>
																			<div className="text-right">
																				<p className="font-bold text-gray-900 dark:text-white">
																					₹
																					{formatCurrency(
																						category.total,
																					)}
																				</p>
																				{avgFromHistory >
																					0 && (
																					<p className="text-sm text-gray-500 dark:text-gray-400">
																						Avg:
																						₹
																						{formatCurrency(
																							Math.round(
																								avgFromHistory,
																							),
																						)}
																					</p>
																				)}
																			</div>
																		</div>
																	);
																},
															)}
													</div>
												</div>
											</div>
										) : (
											<div className="text-center py-12 text-gray-500 dark:text-gray-400">
												<BarChart3 className="w-16 h-16 mx-auto mb-4 opacity-50" />
												<h3 className="text-lg font-medium mb-2">
													No spending data available
												</h3>
												<p>
													Add some expenses to see
													detailed category analysis
												</p>
											</div>
										)}
									</CardContent>
								</Card>
							</div>
						</TabsContent>

						{/* Insights Tab */}
						<TabsContent value="insights">
							<Card className="bg-white/80 dark:bg-white/10 backdrop-blur-xl border-white/20 shadow-2xl">
								<CardHeader>
									<CardTitle className="flex items-center gap-3">
										<Sparkles className="w-6 h-6 text-purple-600" />
										Financial Insights
									</CardTitle>
								</CardHeader>
								<CardContent>
									<div className="space-y-3 sm:space-y-4">
										{budgetSummary?.insights.map(
											(insight) => (
												<div
													key={insight.id}
													className={`p-4 sm:p-6 rounded-xl border-l-4 ${
														insight.insight_type ===
														"achievement"
															? "bg-emerald-50 dark:bg-emerald-900/20 border-emerald-500"
															: insight.insight_type ===
																	"warning"
																? "bg-red-50 dark:bg-red-900/20 border-red-500"
																: "bg-amber-50 dark:bg-amber-900/20 border-amber-500"
													}`}
												>
													<div className="flex items-start gap-3 sm:gap-4">
														<div
															className={`p-1.5 sm:p-2 rounded-full flex-shrink-0 ${
																insight.insight_type ===
																"achievement"
																	? "bg-emerald-500"
																	: insight.insight_type ===
																			"warning"
																		? "bg-red-500"
																		: "bg-amber-500"
															}`}
														>
															{insight.insight_type ===
															"achievement" ? (
																<CheckCircle className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
															) : (
																<AlertCircle className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
															)}
														</div>
														<div className="flex-1 min-w-0">
															<h4 className="font-bold text-gray-900 dark:text-white text-sm sm:text-base mb-2">
																{insight.title}
															</h4>
															<p className="text-gray-700 dark:text-gray-300 text-sm sm:text-base mb-2">
																{insight.description}
															</p>
															{/* Timestamp row - separate on mobile */}
															<div className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
																<Clock className="w-3 h-3" />
																<span>
																	{new Date(
																		insight.created_at,
																	).toLocaleDateString(
																		"en-IN",
																		{
																			day: "numeric",
																			month: "short",
																			hour: "2-digit",
																			minute: "2-digit",
																		},
																	)}
																</span>
															</div>
														</div>
													</div>
												</div>
											),
										)}

										{(!budgetSummary?.insights ||
											budgetSummary.insights.length ===
												0) && (
											<div className="text-center py-8 text-gray-500 dark:text-gray-400">
												<Sparkles className="w-12 h-12 mx-auto mb-4 opacity-50" />
												<p>
													Add some expenses to get
													personalized insights
												</p>
											</div>
										)}
									</div>
								</CardContent>
							</Card>
						</TabsContent>

						{/* Reports Tab */}
						<TabsContent value="reports">
							<div className="space-y-8">
								{/* Monthly Summary Report */}
								<Card className="bg-white/80 dark:bg-white/10 backdrop-blur-xl border-white/20 shadow-2xl">
									<CardHeader>
										<CardTitle className="flex items-center gap-3">
											<PieChart className="w-6 h-6 text-purple-600" />
											Monthly Financial Report
										</CardTitle>
									</CardHeader>
									<CardContent>
										<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
											{/* Income Summary */}
											<div className="bg-emerald-50 dark:bg-emerald-900/20 p-6 rounded-xl">
												<div className="flex items-center gap-3 mb-4">
													<TrendingUp className="w-8 h-8 text-emerald-600" />
													<h3 className="text-lg font-semibold text-emerald-800 dark:text-emerald-200">
														Income
													</h3>
												</div>
												<p className="text-3xl font-bold text-emerald-700 dark:text-emerald-300">
													₹
													{formatCurrency(
														budgetSummary?.budget
															.total_income || 0,
													)}
												</p>
												<p className="text-sm text-emerald-600 dark:text-emerald-400 mt-2">
													Monthly earnings
												</p>
											</div>

											{/* Expenses Summary */}
											<div className="bg-red-50 dark:bg-red-900/20 p-6 rounded-xl">
												<div className="flex items-center gap-3 mb-4">
													<TrendingDown className="w-8 h-8 text-red-600" />
													<h3 className="text-lg font-semibold text-red-800 dark:text-red-200">
														Expenses
													</h3>
												</div>
												<p className="text-3xl font-bold text-red-700 dark:text-red-300">
													₹
													{formatCurrency(
														budgetSummary?.budget
															.total_expenses ||
															0,
													)}
												</p>
												<p className="text-sm text-red-600 dark:text-red-400 mt-2">
													Total spending
												</p>
											</div>

											{/* Savings Summary */}
											<div
												className={`p-6 rounded-xl ${
													(
														budgetSummary?.budget
															.total_income || 0
													) >=
													(
														budgetSummary?.budget
															.total_expenses || 0
													)
														? "bg-blue-50 dark:bg-blue-900/20"
														: "bg-orange-50 dark:bg-orange-900/20"
												}`}
											>
												<div className="flex items-center gap-3 mb-4">
													<Target
														className={`w-8 h-8 ${
															(
																budgetSummary
																	?.budget
																	.total_income ||
																	0
															) >=
															(
																budgetSummary
																	?.budget
																	.total_expenses ||
																	0
															)
																? "text-blue-600"
																: "text-orange-600"
														}`}
													/>
													<h3
														className={`text-lg font-semibold ${
															(
																budgetSummary
																	?.budget
																	.total_income ||
																	0
															) >=
															(
																budgetSummary
																	?.budget
																	.total_expenses ||
																	0
															)
																? "text-blue-800 dark:text-blue-200"
																: "text-orange-800 dark:text-orange-200"
														}`}
													>
														{(budgetSummary?.budget
															.total_income ||
															0) >=
														(budgetSummary?.budget
															.total_expenses ||
															0)
															? "Savings"
															: "Deficit"}
													</h3>
												</div>
												<p
													className={`text-3xl font-bold ${
														(
															budgetSummary
																?.budget
																.total_income ||
																0
														) >=
														(
															budgetSummary
																?.budget
																.total_expenses ||
																0
														)
															? "text-blue-700 dark:text-blue-300"
															: "text-orange-700 dark:text-orange-300"
													}`}
												>
													₹
													{formatCurrency(
														Math.abs(
															(budgetSummary
																?.budget
																.total_income ||
																0) -
																(budgetSummary
																	?.budget
																	.total_expenses ||
																	0),
														),
													)}
												</p>
												<p
													className={`text-sm mt-2 ${
														(
															budgetSummary
																?.budget
																.total_income ||
																0
														) >=
														(
															budgetSummary
																?.budget
																.total_expenses ||
																0
														)
															? "text-blue-600 dark:text-blue-400"
															: "text-orange-600 dark:text-orange-400"
													}`}
												>
													{(budgetSummary?.budget
														.total_income || 0) >=
													(budgetSummary?.budget
														.total_expenses || 0)
														? "Money saved"
														: "Over budget"}
												</p>
											</div>
										</div>
									</CardContent>
								</Card>

								{/* Detailed Expense Breakdown */}
								<Card className="bg-white/80 dark:bg-white/10 backdrop-blur-xl border-white/20 shadow-2xl">
									<CardHeader>
										<CardTitle className="flex items-center gap-3">
											<Calendar className="w-6 h-6 text-purple-600" />
											All Expenses This Month
										</CardTitle>
									</CardHeader>
									<CardContent>
										<div className="space-y-4">
											{budgetSummary?.expenses.length ? (
												<>
													{budgetSummary.expenses.map(
														(expense, index) => {
															const IconComponent =
																getIconComponent(
																	expense
																		.category
																		?.icon,
																);
															return (
																<div
																	key={
																		expense.id
																	}
																	className="flex items-center justify-between p-4 bg-white/50 dark:bg-white/5 rounded-xl hover:bg-white/70 dark:hover:bg-white/10 transition-colors"
																>
																	<div className="flex items-center gap-4">
																		<span className="text-gray-400 text-sm w-8">
																			#
																			{index +
																				1}
																		</span>
																		<div
																			className="w-10 h-10 rounded-lg flex items-center justify-center text-white"
																			style={{
																				backgroundColor:
																					expense
																						.category
																						?.color,
																			}}
																		>
																			<IconComponent className="w-5 h-5" />
																		</div>
																		<div>
																			<p className="font-medium text-gray-900 dark:text-white">
																				{expense.description ||
																					expense
																						.category
																						?.name}
																			</p>
																			<p className="text-sm text-gray-500 dark:text-gray-400">
																				{
																					expense
																						.category
																						?.name
																				}{" "}
																				•{" "}
																				{new Date(
																					expense.date,
																				).toLocaleDateString(
																					"en-IN",
																					{
																						day: "numeric",
																						month: "short",
																						year: "numeric",
																					},
																				)}
																			</p>
																		</div>
																	</div>
																	<span className="font-bold text-red-600 dark:text-red-400 text-lg">
																		₹
																		{formatCurrency(
																			Number(
																				expense.amount,
																			),
																		)}
																	</span>
																</div>
															);
														},
													)}

													{/* Total Summary */}
													<div className="border-t border-gray-200 dark:border-gray-700 pt-4 mt-6">
														<div className="flex items-center justify-between p-4 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-xl">
															<div className="flex items-center gap-3">
																<div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-600 rounded-lg flex items-center justify-center">
																	<DollarSign className="w-5 h-5 text-white" />
																</div>
																<div>
																	<p className="font-bold text-gray-900 dark:text-white">
																		Total
																		Expenses
																	</p>
																	<p className="text-sm text-gray-500 dark:text-gray-400">
																		{
																			budgetSummary
																				.expenses
																				.length
																		}{" "}
																		transactions
																	</p>
																</div>
															</div>
															<span className="font-bold text-2xl text-purple-600 dark:text-purple-400">
																₹
																{formatCurrency(
																	budgetSummary
																		.budget
																		.total_expenses,
																)}
															</span>
														</div>
													</div>
												</>
											) : (
												<div className="text-center py-12 text-gray-500 dark:text-gray-400">
													<Calendar className="w-16 h-16 mx-auto mb-4 opacity-50" />
													<h3 className="text-lg font-medium mb-2">
														No expenses recorded
													</h3>
													<p>
														Start tracking your
														expenses to see detailed
														reports here
													</p>
												</div>
											)}
										</div>
									</CardContent>
								</Card>
							</div>
						</TabsContent>
					</Tabs>
				</div>

				{/* Floating Action Button for Quick Expense */}
				<div className="fixed bottom-4 md:bottom-8 right-4 md:right-8 z-50">
					<Button
						onClick={() => {
							setActiveTab("expenses");
							setTimeout(() => {
								document
									.getElementById("expense-amount")
									?.focus();
							}, 100);
						}}
						className="w-14 h-14 md:w-16 md:h-16 rounded-full bg-gradient-to-r from-purple-500 to-pink-600 hover:from-purple-600 hover:to-pink-700 text-white shadow-2xl hover:shadow-3xl transition-all duration-300 transform hover:scale-110 group"
					>
						<Plus className="w-6 h-6 md:w-8 md:h-8 group-hover:rotate-90 transition-transform duration-300" />
					</Button>
				</div>
			</div>

			{/* Custom CSS for animations */}
			<style jsx>{`
        @keyframes slide-up {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        .animate-slide-up {
          animation: slide-up 0.6s ease-out forwards;
        }
        
        .animation-delay-200 {
          animation-delay: 0.2s;
          opacity: 0;
        }
        
        .animation-delay-400 {
          animation-delay: 0.4s;
          opacity: 0;
        }
        
        @keyframes float {
          0%, 100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-10px);
          }
        }
        
        .animate-float {
          animation: float 3s ease-in-out infinite;
        }
        
        @keyframes pulse-soft {
          0%, 100% {
            opacity: 1;
          }
          50% {
            opacity: 0.8;
          }
        }
        
        .animate-pulse-soft {
          animation: pulse-soft 2s ease-in-out infinite;
        }
      `}</style>
		</div>
	);
}
