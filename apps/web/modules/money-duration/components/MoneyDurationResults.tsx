"use client";

import {
    AlertTriangle,
    BookOpen,
    Calculator,
    Calendar,
    CheckCircle,
    Clock,
    IndianRupee,
    Infinity,
    Lightbulb,
    TrendingDown,
    TrendingUp
} from "lucide-react";
import { useTranslations } from "next-intl";
import GuestUserNotice from "../../../components/shared/GuestUserNotice";
import type { MoneyDurationInput, MoneyDurationResult } from "../../../lib/types/money-duration";
import { Button } from "../../ui/components/button";
import { Card, CardContent, CardHeader, CardTitle } from "../../ui/components/card";
import { Progress } from "../../ui/components/progress";
import { Separator } from "../../ui/components/separator";

interface MoneyDurationResultsProps {
	input: MoneyDurationInput;
	result: MoneyDurationResult;
	onRecalculate: () => void;
	onSaveSession?: (name: string) => void;
	isGuest?: boolean;
}

export function MoneyDurationResults({ 
	input, 
	result, 
	onRecalculate, 
	onSaveSession,
	isGuest = false 
}: MoneyDurationResultsProps) {
	const t = useTranslations("moneyDuration");
	
	const formatCurrency = (value: number) => {
		return new Intl.NumberFormat("en-IN", {
			style: "currency",
			currency: "INR",
			minimumFractionDigits: 0,
			maximumFractionDigits: 0,
		}).format(value);
	};

	const formatDate = (date: Date | null) => {
		if (!date) return t("results.never");
		return new Intl.DateTimeFormat("en-IN", {
			year: "numeric",
			month: "long",
			day: "numeric"
		}).format(date);
	};

	const getResultIcon = () => {
		if (result.isInfinite) return <Infinity className="h-6 w-6 text-green-600" />;
		if (result.isNever) return <AlertTriangle className="h-6 w-6 text-red-600" />;
		if (result.totalYears > 10) return <CheckCircle className="h-6 w-6 text-green-600" />;
		if (result.totalYears > 5) return <Clock className="h-6 w-6 text-yellow-600" />;
		return <AlertTriangle className="h-6 w-6 text-red-600" />;
	};

	const getResultStatusColor = () => {
		if (result.isInfinite) return "bg-green-50 border-green-200 text-green-800";
		if (result.isNever) return "bg-red-50 border-red-200 text-red-800";
		if (result.totalYears > 10) return "bg-green-50 border-green-200 text-green-800";
		if (result.totalYears > 5) return "bg-yellow-50 border-yellow-200 text-yellow-800";
		return "bg-red-50 border-red-200 text-red-800";
	};

	const getProgressPercentage = () => {
		if (result.isInfinite || result.isNever) return 0;
		// Show progress based on years (capped at 30 years for display)
		const maxYears = 30;
		return Math.min((result.totalYears / maxYears) * 100, 100);
	};

	const getRecommendations = () => {
		const recommendations = [];
		
		if (result.isNever) {
			recommendations.push({
				icon: <AlertTriangle className="h-4 w-4 text-red-600" />,
				text: t("results.recommendations.reduceExpenses"),
				type: "urgent" as const
			});
			recommendations.push({
				icon: <TrendingUp className="h-4 w-4 text-green-600" />,
				text: t("results.recommendations.increaseIncome"),
				type: "important" as const
			});
		} else if (result.totalYears < 2) {
			recommendations.push({
				icon: <TrendingDown className="h-4 w-4 text-red-600" />,
				text: t("results.recommendations.buildEmergencyFund"),
				type: "urgent" as const
			});
			recommendations.push({
				icon: <Calculator className="h-4 w-4 text-blue-600" />,
				text: t("results.recommendations.budgetOptimization"),
				type: "important" as const
			});
		} else if (result.totalYears < 5) {
			recommendations.push({
				icon: <TrendingUp className="h-4 w-4 text-green-600" />,
				text: t("results.recommendations.diversifyIncome"),
				type: "helpful" as const
			});
			recommendations.push({
				icon: <BookOpen className="h-4 w-4 text-blue-600" />,
				text: t("results.recommendations.financialPlanning"),
				type: "helpful" as const
			});
		}
		
		return recommendations;
	};

	return (
		<div className="space-y-6">
			{/* Main Result Card */}
			<Card className="w-full">
				<CardHeader>
					<CardTitle className="flex items-center gap-2 text-2xl">
						{getResultIcon()}
						{t("results.title")}
					</CardTitle>
				</CardHeader>
				<CardContent className="space-y-6">
					{/* Primary Result */}
					<div className={`p-6 rounded-lg border ${getResultStatusColor()}`}>
						<div className="text-center space-y-2">
							<h3 className="text-2xl font-bold">
								{result.isInfinite ? t("results.infinite") : 
								 result.isNever ? t("results.never") :
								 t("results.duration", { 
									 years: Math.floor(result.totalYears || 0), 
									 months: Math.floor((result.totalMonths || 0) % 12) 
								 })}
							</h3>
							<p className="text-lg">{result.breakdownMessage}</p>
							{result.estimatedEndDate && (
								<p className="text-sm opacity-75">
									{t("results.endDate", { date: formatDate(result.estimatedEndDate) })}
								</p>
							)}
						</div>
					</div>

					{/* Progress Bar */}
					{!result.isInfinite && !result.isNever && (
						<div className="space-y-2">
							<div className="flex justify-between text-sm">
								<span>{t("results.timelineProgress")}</span>
								<span>{result.totalYears.toFixed(1)} {t("results.years")}</span>
							</div>
							<Progress 
								value={getProgressPercentage()} 
								className="h-2" 
							/>
						</div>
					)}

					{/* Key Metrics */}
					<div className="grid grid-cols-1 md:grid-cols-3 gap-4">
						<div className="space-y-2 text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
							<IndianRupee className="h-5 w-5 mx-auto text-blue-600" />
							<p className="text-sm text-muted-foreground">{t("results.metrics.monthlySavings")}</p>
							<p className="text-lg font-semibold">
								{formatCurrency(Math.abs(result.netMonthlyBurn))}
							</p>
						</div>
						<div className="space-y-2 text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
							<Calendar className="h-5 w-5 mx-auto text-green-600" />
							<p className="text-sm text-muted-foreground">{t("results.metrics.fromSavings")}</p>
							<p className="text-lg font-semibold">
								{result.monthsFromSavings} {t("results.months")}
							</p>
						</div>
						<div className="space-y-2 text-center p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
							<TrendingUp className="h-5 w-5 mx-auto text-purple-600" />
							<p className="text-sm text-muted-foreground">{t("results.metrics.fromIncome")}</p>
							<p className="text-lg font-semibold">
								{result.monthsFromIncome > 0 ? `${result.monthsFromIncome} ${t("results.months")}` : t("results.notApplicable")}
							</p>
						</div>
					</div>

					{/* Input Summary */}
					<div className="space-y-4">
						<h4 className="text-lg font-semibold">{t("results.inputSummary")}</h4>
						<div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
							<div className="flex justify-between">
								<span className="text-muted-foreground">{t("form.currentSavings.label")}:</span>
								<span className="font-medium">{formatCurrency(input.currentSavings)}</span>
							</div>
							<div className="flex justify-between">
								<span className="text-muted-foreground">{t("form.monthlyExpenses.label")}:</span>
								<span className="font-medium">{formatCurrency(input.monthlyExpenses)}</span>
							</div>
							<div className="flex justify-between">
								<span className="text-muted-foreground">{t("form.monthlyIncome.label")}:</span>
								<span className="font-medium">
									{input.monthlyIncome && input.monthlyIncome > 0 
										? formatCurrency(input.monthlyIncome)
										: t("results.notProvided")
									}
								</span>
							</div>
						</div>
					</div>

					<Separator />

					{/* Recommendations */}
					{getRecommendations().length > 0 && (
						<div className="space-y-4">
							<h4 className="text-lg font-semibold flex items-center gap-2">
								<Lightbulb className="h-5 w-5 text-yellow-600" />
								{t("results.recommendations.title")}
							</h4>
							<div className="space-y-3">
								{getRecommendations().map((rec, index) => (
									<div key={index} className="flex items-start gap-3 p-3 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
										{rec.icon}
										<p className="text-sm">{rec.text}</p>
									</div>
								))}
							</div>
						</div>
					)}

					{/* Actions */}
					<div className="flex flex-col sm:flex-row gap-3 pt-4">
						<Button 
							onClick={onRecalculate} 
							variant="outline" 
							className="flex-1"
						>
							{t("results.actions.recalculate")}
						</Button>
						{!isGuest && onSaveSession && (
							<Button 
								onClick={() => onSaveSession("Money Duration Calculation")} 
								className="flex-1"
							>
								{t("results.actions.saveSession")}
							</Button>
						)}
					</div>

					{/* Guest Mode Notice */}
					{isGuest && (
						<GuestUserNotice 
							variant="subtle" 
							translationNamespace="moneyDuration.guest"
						/>
					)}
				</CardContent>
			</Card>
		</div>
	);
}
