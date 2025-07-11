"use client";

import { Calculator, IndianRupee, TrendingDown } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { DEFAULT_MONEY_DURATION_VALUES } from "../../../lib/constants/money-duration";
import type { MoneyDurationInput, MoneyDurationResult } from "../../../lib/types/money-duration";
import { calculateMoneyDuration, validateMoneyDurationInput } from "../../../lib/utils/moneyDurationCalculations";
import { Button } from "../../ui/components/button";
import { Input } from "../../ui/components/input";
import { Label } from "../../ui/components/label";

interface MoneyDurationCalculatorFormProps {
	onCalculate: (data: MoneyDurationInput, result: MoneyDurationResult) => void;
	initialData?: Partial<MoneyDurationInput>;
	isLoading?: boolean;
	showGuestNotice?: boolean;
}

export function MoneyDurationCalculatorForm({ 
	onCalculate, 
	initialData = {},
	isLoading = false,
	showGuestNotice = false
}: MoneyDurationCalculatorFormProps) {
	const t = useTranslations("moneyDuration");
	
	const [formData, setFormData] = useState<MoneyDurationInput>({
		currentSavings: initialData.currentSavings || DEFAULT_MONEY_DURATION_VALUES.currentSavings,
		monthlyExpenses: initialData.monthlyExpenses || DEFAULT_MONEY_DURATION_VALUES.monthlyExpenses,
		monthlyIncome: initialData.monthlyIncome || DEFAULT_MONEY_DURATION_VALUES.monthlyIncome,
	});

	const [errors, setErrors] = useState<Record<string, string>>({});

	const handleInputChange = (field: keyof MoneyDurationInput, value: string) => {
		const numValue = parseFloat(value) || 0;
		
		setFormData((prev: MoneyDurationInput) => ({
			...prev,
			[field]: numValue
		}));
		
		// Clear error when user starts typing
		if (errors[field as string]) {
			setErrors((prev) => ({
				...prev,
				[field]: ""
			}));
		}
	};

	const handleCalculate = () => {
		try {
			// Validate inputs
			const validation = validateMoneyDurationInput(formData);
			if (!validation.isValid) {
				setErrors(validation.errors);
				return;
			}

			// Calculate money duration
			const result = calculateMoneyDuration(formData);
			onCalculate(formData, result);
		} catch (error) {
			console.error("Money duration calculation error:", error);
			setErrors({ general: t("form.errors.currentSavings.required") });
		}
	};

	const formatCurrency = (value: number) => {
		return new Intl.NumberFormat("en-IN", {
			style: "currency",
			currency: "INR",
			minimumFractionDigits: 0,
			maximumFractionDigits: 0,
		}).format(value);
	};

	const getPercentageOfIncome = (amount: number, income: number) => {
		if (income <= 0) return "";
		return `(${((amount / income) * 100).toFixed(1)}% of income)`;
	};

	const getMonthsOfIncome = (savings: number, income: number) => {
		if (income <= 0) return "";
		return `(${(savings / income).toFixed(1)} months of income)`;
	};

	return (
		<div className="space-y-8">
			{/* Header Section */}
			<div className="text-center space-y-4">
				<div className="flex items-center justify-center gap-3">
					<div className="p-3 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-2xl text-white">
						<Calculator className="h-6 w-6" />
					</div>
				</div>
				<div>
					<h2 className="text-2xl lg:text-3xl font-bold text-gray-900 dark:text-white mb-2">
						{t("calculator.title")}
					</h2>
					<p className="text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
						{t("calculator.description")}
					</p>
				</div>
				
				{showGuestNotice && (
					<div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-4 max-w-md mx-auto">
						<p className="text-sm text-blue-700 dark:text-blue-300">
							{t("guestMode.description")}
						</p>
					</div>
				)}
			</div>

			{/* Form Grid */}
			<div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
				{/* Input Section */}
				<div className="space-y-8">
					{/* Current Savings */}
					<div className="space-y-4">
						<div className="flex items-center gap-3">
							<div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-xl">
								<IndianRupee className="h-5 w-5 text-green-600 dark:text-green-400" />
							</div>
							<h3 className="text-lg font-semibold text-gray-900 dark:text-white">
								{t("sections.savings")}
							</h3>
						</div>
						<div className="space-y-3">
							<Label htmlFor="currentSavings" className="text-sm font-medium text-gray-700 dark:text-gray-300">
								{t("form.currentSavings.label")}
							</Label>
							<div className="relative">
								<Input
									id="currentSavings"
									type="number"
									min="0"
									value={formData.currentSavings}
									onChange={(e) => handleInputChange("currentSavings", e.target.value)}
									className={`h-12 text-base pl-4 pr-4 border-2 rounded-xl transition-all duration-200 ${
										errors.currentSavings 
											? "border-red-300 focus:border-red-500" 
											: "border-gray-200 dark:border-gray-600 focus:border-blue-500"
									}`}
									placeholder={t("form.currentSavings.placeholder")}
								/>
							</div>
							{formData.currentSavings > 0 && formData.monthlyExpenses > 0 && (
								<p className="text-xs text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-800/50 rounded-lg px-3 py-2">
									💰 {formatCurrency(formData.currentSavings)} {getMonthsOfIncome(formData.currentSavings, formData.monthlyExpenses)}
								</p>
							)}
							{errors.currentSavings && (
								<p className="text-sm text-red-500 flex items-center gap-2">
									⚠️ {errors.currentSavings}
								</p>
							)}
							<p className="text-xs text-gray-500 dark:text-gray-400">
								{t("form.currentSavings.description")}
							</p>
						</div>
					</div>

					{/* Monthly Expenses */}
					<div className="space-y-4">
						<div className="flex items-center gap-3">
							<div className="p-2 bg-red-100 dark:bg-red-900/30 rounded-xl">
								<TrendingDown className="h-5 w-5 text-red-600 dark:text-red-400" />
							</div>
							<h3 className="text-lg font-semibold text-gray-900 dark:text-white">
								{t("sections.expenses")}
							</h3>
						</div>
						<div className="space-y-3">
							<Label htmlFor="monthlyExpenses" className="text-sm font-medium text-gray-700 dark:text-gray-300">
								{t("form.monthlyExpenses.label")}
							</Label>
							<div className="relative">
								<Input
									id="monthlyExpenses"
									type="number"
									min="0"
									value={formData.monthlyExpenses}
									onChange={(e) => handleInputChange("monthlyExpenses", e.target.value)}
									className={`h-12 text-base pl-4 pr-4 border-2 rounded-xl transition-all duration-200 ${
										errors.monthlyExpenses 
											? "border-red-300 focus:border-red-500" 
											: "border-gray-200 dark:border-gray-600 focus:border-blue-500"
									}`}
									placeholder={t("form.monthlyExpenses.placeholder")}
								/>
							</div>
							{formData.monthlyExpenses > 0 && formData.monthlyIncome && formData.monthlyIncome > 0 && (
								<p className="text-xs text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-800/50 rounded-lg px-3 py-2">
									📊 {formatCurrency(formData.monthlyExpenses)} {getPercentageOfIncome(formData.monthlyExpenses, formData.monthlyIncome)}
								</p>
							)}
							{errors.monthlyExpenses && (
								<p className="text-sm text-red-500 flex items-center gap-2">
									⚠️ {errors.monthlyExpenses}
								</p>
							)}
							<p className="text-xs text-gray-500 dark:text-gray-400">
								{t("form.monthlyExpenses.description")}
							</p>
						</div>
					</div>

					{/* Monthly Income */}
					<div className="space-y-4">
						<div className="flex items-center gap-3">
							<div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-xl">
								<IndianRupee className="h-5 w-5 text-blue-600 dark:text-blue-400" />
							</div>
							<h3 className="text-lg font-semibold text-gray-900 dark:text-white">
								{t("sections.income")}
							</h3>
						</div>
						<div className="space-y-3">
							<Label htmlFor="monthlyIncome" className="text-sm font-medium text-gray-700 dark:text-gray-300">
								{t("form.monthlyIncome.label")}
							</Label>
							<div className="relative">
								<Input
									id="monthlyIncome"
									type="number"
									min="0"
									value={formData.monthlyIncome}
									onChange={(e) => handleInputChange("monthlyIncome", e.target.value)}
									className={`h-12 text-base pl-4 pr-4 border-2 rounded-xl transition-all duration-200 ${
										errors.monthlyIncome 
											? "border-red-300 focus:border-red-500" 
											: "border-gray-200 dark:border-gray-600 focus:border-blue-500"
									}`}
									placeholder={t("form.monthlyIncome.placeholder")}
								/>
							</div>
							{formData.monthlyIncome && formData.monthlyIncome > 0 && (
								<p className="text-xs text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-800/50 rounded-lg px-3 py-2">
									💵 {formatCurrency(formData.monthlyIncome)} monthly income
								</p>
							)}
							{errors.monthlyIncome && (
								<p className="text-sm text-red-500 flex items-center gap-2">
									⚠️ {errors.monthlyIncome}
								</p>
							)}
							<p className="text-xs text-gray-500 dark:text-gray-400">
								{t("form.monthlyIncome.description")}
							</p>
						</div>
					</div>
				</div>

				{/* Quick Results Preview or Placeholder */}
				<div className="space-y-6">
					<div className="space-y-4">
						<h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
							<div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-xl">
								<Calculator className="h-5 w-5 text-purple-600 dark:text-purple-400" />
							</div>
							Quick Preview
						</h3>
						
						<div className="grid grid-cols-1 gap-4">
							{/* Net Monthly Burn Preview */}
							<div className="bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20 rounded-xl p-4 border border-blue-200/50 dark:border-blue-700/50">
								<p className="text-sm text-blue-700 dark:text-blue-300 font-medium mb-1">Monthly Net Burn</p>
								<p className="text-2xl font-bold text-blue-900 dark:text-blue-100">
									{formData.monthlyExpenses && formData.monthlyIncome !== undefined
										? formatCurrency(Math.max(0, formData.monthlyExpenses - (formData.monthlyIncome || 0)))
										: "—"
									}
								</p>
								<p className="text-xs text-blue-600 dark:text-blue-400 mt-1">
									{formData.monthlyExpenses && formData.monthlyIncome !== undefined && (formData.monthlyIncome >= formData.monthlyExpenses)
										? "✅ Income covers expenses!"
										: "Money spent from savings each month"
									}
								</p>
							</div>
							
							{/* Quick Duration Estimate */}
							<div className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-xl p-4 border border-green-200/50 dark:border-green-700/50">
								<p className="text-sm text-green-700 dark:text-green-300 font-medium mb-1">Estimated Duration</p>
								<p className="text-2xl font-bold text-green-900 dark:text-green-100">
									{formData.currentSavings && formData.monthlyExpenses && formData.monthlyIncome !== undefined
										? (() => {
												const netBurn = formData.monthlyExpenses - (formData.monthlyIncome || 0);
												if (netBurn <= 0) return "∞";
												const months = Math.floor(formData.currentSavings / netBurn);
												const years = Math.floor(months / 12);
												return years > 0 ? `${years}+ years` : `${months} months`;
											})()
										: "—"
									}
								</p>
								<p className="text-xs text-green-600 dark:text-green-400 mt-1">
									Calculate for detailed breakdown
								</p>
							</div>
						</div>
					</div>
				</div>
			</div>

			{/* Calculate Button */}
			<div className="flex justify-center pt-6">
				<Button 
					onClick={handleCalculate} 
					disabled={isLoading}
					className="w-full max-w-md bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white font-semibold py-4 px-8 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105"
					size="lg"
				>
					{isLoading ? (
						<div className="flex items-center gap-2">
							<div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
							{t("calculator.calculating")}
						</div>
					) : (
						<div className="flex items-center gap-2">
							<Calculator className="h-5 w-5" />
							{t("calculator.calculate")}
						</div>
					)}
				</Button>
			</div>

			{/* Error Display */}
			{errors.general && (
				<div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-4 max-w-md mx-auto">
					<p className="text-sm text-red-700 dark:text-red-300 flex items-center gap-2">
						⚠️ {errors.general}
					</p>
				</div>
			)}
		</div>
	);
}
