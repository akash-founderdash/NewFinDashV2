"use client";

import { Badge } from "@ui/components/badge";
import { Button } from "@ui/components/button";
import { Card, CardContent, CardHeader, CardTitle } from "@ui/components/card";
import {
    AlertTriangle,
    Calendar,
    CheckCircle,
    Clock,
    IndianRupee,
    Save,
    Target,
    TrendingUp,
    XCircle
} from "lucide-react";
import { useTranslations } from "next-intl";
import { UI_CONSTANTS } from "../../../lib/constants/fire";
import { type FirePlanInput, type FirePlanResult } from "../../../lib/types/fire";
import { formatCurrency, formatPercentage } from "../../../lib/utils/fireCalculations";

interface FIREResultsDisplayProps {
	result: FirePlanResult;
	input: FirePlanInput;
	onSave?: () => Promise<void>;
	isSaving?: boolean;
	showSaveButton?: boolean;
	className?: string;
}

export function FIREResultsDisplay({
	result,
	input,
	onSave,
	isSaving = false,
	showSaveButton = true,
	className = ""
}: FIREResultsDisplayProps) {
	const t = useTranslations("fire");

	const getStatusIcon = () => {
		switch (result.financialStatus) {
			case "ahead":
				return <CheckCircle className="h-5 w-5 text-blue-500" />;
			case "on_track":
				return <Target className="h-5 w-5 text-emerald-500" />;
			case "behind":
				return <Clock className="h-5 w-5 text-amber-500" />;
			case "unrealistic":
				return <XCircle className="h-5 w-5 text-red-500" />;
			default:
				return <AlertTriangle className="h-5 w-5 text-gray-500" />;
		}
	};

	const getStatusColor = () => {
		switch (result.financialStatus) {
			case "ahead":
				return UI_CONSTANTS.STATUS_COLORS.AHEAD;
			case "on_track":
				return UI_CONSTANTS.STATUS_COLORS.ON_TRACK;
			case "behind":
				return UI_CONSTANTS.STATUS_COLORS.BEHIND;
			case "unrealistic":
				return UI_CONSTANTS.STATUS_COLORS.UNREALISTIC;
			default:
				return "gray";
		}
	};

	const getStatusGradient = () => {
		switch (result.financialStatus) {
			case "ahead":
				return "from-blue-500 to-cyan-500";
			case "on_track":
				return "from-emerald-500 to-green-500";
			case "behind":
				return "from-amber-500 to-orange-500";
			case "unrealistic":
				return "from-red-500 to-rose-500";
			default:
				return "from-gray-500 to-gray-600";
		}
	};

	return (
		<div className={`space-y-6 ${className}`}>
			{/* Status Overview */}
			<Card className="border-2 border-dashed">
				<CardHeader className="text-center">
					<div className={`mx-auto w-16 h-16 rounded-full bg-gradient-to-r ${getStatusGradient()} flex items-center justify-center mb-4`}>
						{getStatusIcon()}
					</div>
					<CardTitle className="text-2xl mb-2">{t("results.title")}</CardTitle>
					<Badge status={getStatusColor() as "success" | "info" | "warning" | "error"}>
						{t(`status.${result.financialStatus}`)}
					</Badge>
				</CardHeader>
				<CardContent className="text-center space-y-4">
					<div className="grid grid-cols-1 md:grid-cols-3 gap-6">
						<div className="space-y-2">
							<div className="flex items-center justify-center gap-2">
								<IndianRupee className="h-4 w-4 text-emerald-600" />
								<span className="text-sm font-medium text-muted-foreground">
									{t("results.requiredAmount")}
								</span>
							</div>
							<p className="text-2xl font-bold text-emerald-600">
								{formatCurrency(result.requiredFireAmount)}
							</p>
						</div>
						<div className="space-y-2">
							<div className="flex items-center justify-center gap-2">
								<Calendar className="h-4 w-4 text-blue-600" />
								<span className="text-sm font-medium text-muted-foreground">
									{t("results.yearsToFire")}
								</span>
							</div>
							<p className="text-2xl font-bold text-blue-600">
								{result.yearsToFire.toFixed(1)} years
							</p>
						</div>
						<div className="space-y-2">
							<div className="flex items-center justify-center gap-2">
								<Target className="h-4 w-4 text-purple-600" />
								<span className="text-sm font-medium text-muted-foreground">
									{t("results.projectedAge")}
								</span>
							</div>
							<p className="text-2xl font-bold text-purple-600">
								{Math.round(result.projectedRetirementAge)}
							</p>
						</div>
					</div>
				</CardContent>
			</Card>

			{/* Detailed Results */}
			<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
				{/* Financial Summary */}
				<Card>
					<CardHeader>
						<CardTitle className="flex items-center gap-2">
							<TrendingUp className="h-5 w-5 text-green-600" />
							Financial Summary
						</CardTitle>
					</CardHeader>
					<CardContent className="space-y-4">
						<div className="flex justify-between items-center">
							<span className="text-sm text-muted-foreground">
								{t("results.monthlyExpensesAtRetirement")}
							</span>
							<span className="font-semibold">
								{formatCurrency(result.monthlyExpensesAtRetirement)}
							</span>
						</div>
						<div className="flex justify-between items-center">
							<span className="text-sm text-muted-foreground">
								{t("results.totalContributions")}
							</span>
							<span className="font-semibold text-blue-600">
								{formatCurrency(result.totalContributions)}
							</span>
						</div>
						<div className="flex justify-between items-center">
							<span className="text-sm text-muted-foreground">
								{t("results.totalGrowth")}
							</span>
							<span className="font-semibold text-green-600">
								{formatCurrency(result.totalGrowth)}
							</span>
						</div>
						<div className="flex justify-between items-center pt-2 border-t">
							<span className="text-sm text-muted-foreground">
								Annual Expenses
							</span>
							<span className="font-semibold">
								{formatCurrency(result.annualExpenses)}
							</span>
						</div>
					</CardContent>
				</Card>

				{/* Your Inputs */}
				<Card>
					<CardHeader>
						<CardTitle className="flex items-center gap-2">
							<Calendar className="h-5 w-5 text-blue-600" />
							Your Inputs
						</CardTitle>
					</CardHeader>
					<CardContent className="space-y-4">
						<div className="flex justify-between items-center">
							<span className="text-sm text-muted-foreground">Current Age</span>
							<span className="font-semibold">{input.currentAge}</span>
						</div>
						<div className="flex justify-between items-center">
							<span className="text-sm text-muted-foreground">Target Retirement Age</span>
							<span className="font-semibold">{input.targetRetirementAge}</span>
						</div>
						<div className="flex justify-between items-center">
							<span className="text-sm text-muted-foreground">Current Savings</span>
							<span className="font-semibold">{formatCurrency(input.currentSavings)}</span>
						</div>
						<div className="flex justify-between items-center">
							<span className="text-sm text-muted-foreground">Monthly Expenses</span>
							<span className="font-semibold">{formatCurrency(input.currentMonthlyExpenses)}</span>
						</div>
						<div className="flex justify-between items-center">
							<span className="text-sm text-muted-foreground">Monthly Contribution</span>
							<span className="font-semibold">{formatCurrency(input.monthlyContribution)}</span>
						</div>
						<div className="flex justify-between items-center">
							<span className="text-sm text-muted-foreground">Expected Return</span>
							<span className="font-semibold">{formatPercentage(input.expectedAnnualReturn)}</span>
						</div>
					</CardContent>
				</Card>
			</div>

			{/* Save Button */}
			{showSaveButton && onSave && (
				<div className="flex justify-center">
					<Button
						onClick={onSave}
						disabled={isSaving}
						className="bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-700 hover:to-green-700 text-white"
						size="lg"
					>
						<Save className="h-4 w-4 mr-2" />
						{isSaving ? t("plans.saving") : t("plans.save")}
					</Button>
				</div>
			)}
		</div>
	);
}
