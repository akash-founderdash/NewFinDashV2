"use client";

import { Button } from "@ui/components/button";
import { Card, CardContent, CardHeader, CardTitle } from "@ui/components/card";
import { Input } from "@ui/components/input";
import { Label } from "@ui/components/label";
import { Separator } from "@ui/components/separator";
import { Calculator, Calendar, IndianRupee } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { DEFAULT_FIRE_VALUES, FIRE_CONSTANTS } from "../../../lib/constants/fire";
import { type FirePlanInput, type FirePlanResult } from "../../../lib/types/fire";
import { calculateFIRE, validateFireInput } from "../../../lib/utils/fireCalculations";

interface FIRECalculatorFormProps {
	onCalculate: (data: FirePlanInput, result: FirePlanResult) => void;
	initialData?: Partial<FirePlanInput>;
	isLoading?: boolean;
}

export function FIRECalculatorForm({ 
	onCalculate, 
	initialData = {},
	isLoading = false 
}: FIRECalculatorFormProps) {
	const t = useTranslations("fire");
	
	const [formData, setFormData] = useState<FirePlanInput>({
		currentAge: initialData.currentAge || DEFAULT_FIRE_VALUES.currentAge,
		targetRetirementAge: initialData.targetRetirementAge || DEFAULT_FIRE_VALUES.targetRetirementAge,
		currentSavings: initialData.currentSavings || DEFAULT_FIRE_VALUES.currentSavings,
		currentMonthlyExpenses: initialData.currentMonthlyExpenses || DEFAULT_FIRE_VALUES.currentMonthlyExpenses,
		monthlyContribution: initialData.monthlyContribution || DEFAULT_FIRE_VALUES.monthlyContribution,
		expectedAnnualReturn: initialData.expectedAnnualReturn || DEFAULT_FIRE_VALUES.expectedAnnualReturn,
	});

	const [errors, setErrors] = useState<Record<string, string>>({});

	const handleInputChange = (field: keyof FirePlanInput, value: string) => {
		const numValue = parseFloat(value) || 0;
		setFormData((prev: FirePlanInput) => ({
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
			const validation = validateFireInput(formData);
			if (!validation.isValid) {
				setErrors(validation.errors);
				return;
			}

			// Calculate FIRE
			const result = calculateFIRE(formData);
			onCalculate(formData, result);
		} catch (error) {
			console.error("FIRE calculation error:", error);
			setErrors({ general: t("errors.calculationFailed") });
		}
	};

	return (
		<Card className="w-full max-w-4xl">
			<CardHeader className="space-y-2">
				<CardTitle className="flex items-center gap-2 text-2xl">
					<Calculator className="h-6 w-6 text-emerald-600" />
					{t("calculator.title")}
				</CardTitle>
				<p className="text-muted-foreground">{t("calculator.description")}</p>
			</CardHeader>
			<CardContent className="space-y-6">
				{/* Personal Information */}
				<div className="space-y-4">
					<div className="flex items-center gap-2">
						<Calendar className="h-4 w-4 text-blue-600" />
						<h3 className="text-lg font-semibold">{t("sections.personal")}</h3>
					</div>
					<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
						<div className="space-y-2">
							<Label htmlFor="currentAge">{t("fields.currentAge")}</Label>
							<Input
								id="currentAge"
								type="number"
								min={FIRE_CONSTANTS.MIN_AGE}
								max={FIRE_CONSTANTS.MAX_AGE}
								value={formData.currentAge}
								onChange={(e) => handleInputChange("currentAge", e.target.value)}
								className={errors.currentAge ? "border-red-500" : ""}
							/>
							{errors.currentAge && (
								<p className="text-sm text-red-500">{errors.currentAge}</p>
							)}
						</div>
						<div className="space-y-2">
							<Label htmlFor="targetRetirementAge">{t("fields.targetRetirementAge")}</Label>
							<Input
								id="targetRetirementAge"
								type="number"
								min={FIRE_CONSTANTS.MIN_AGE}
								max={FIRE_CONSTANTS.MAX_AGE}
								value={formData.targetRetirementAge}
								onChange={(e) => handleInputChange("targetRetirementAge", e.target.value)}
								className={errors.targetRetirementAge ? "border-red-500" : ""}
							/>
							{errors.targetRetirementAge && (
								<p className="text-sm text-red-500">{errors.targetRetirementAge}</p>
							)}
						</div>
					</div>
				</div>

				<Separator />

				{/* Financial Information */}
				<div className="space-y-4">
					<div className="flex items-center gap-2">
						<IndianRupee className="h-4 w-4 text-green-600" />
						<h3 className="text-lg font-semibold">{t("sections.financial")}</h3>
					</div>
					<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
						<div className="space-y-2">
							<Label htmlFor="currentSavings">{t("fields.currentSavings")}</Label>
							<Input
								id="currentSavings"
								type="number"
								min="0"
								value={formData.currentSavings}
								onChange={(e) => handleInputChange("currentSavings", e.target.value)}
								className={errors.currentSavings ? "border-red-500" : ""}
							/>
							{errors.currentSavings && (
								<p className="text-sm text-red-500">{errors.currentSavings}</p>
							)}
						</div>
						<div className="space-y-2">
							<Label htmlFor="currentMonthlyExpenses">{t("fields.currentMonthlyExpenses")}</Label>
							<Input
								id="currentMonthlyExpenses"
								type="number"
								min="0"
								value={formData.currentMonthlyExpenses}
								onChange={(e) => handleInputChange("currentMonthlyExpenses", e.target.value)}
								className={errors.currentMonthlyExpenses ? "border-red-500" : ""}
							/>
							{errors.currentMonthlyExpenses && (
								<p className="text-sm text-red-500">{errors.currentMonthlyExpenses}</p>
							)}
						</div>
						<div className="space-y-2">
							<Label htmlFor="monthlyContribution">{t("fields.monthlyContribution")}</Label>
							<Input
								id="monthlyContribution"
								type="number"
								min="0"
								value={formData.monthlyContribution}
								onChange={(e) => handleInputChange("monthlyContribution", e.target.value)}
								className={errors.monthlyContribution ? "border-red-500" : ""}
							/>
							{errors.monthlyContribution && (
								<p className="text-sm text-red-500">{errors.monthlyContribution}</p>
							)}
						</div>
						<div className="space-y-2">
							<Label htmlFor="expectedAnnualReturn">{t("fields.expectedAnnualReturn")}</Label>
							<Input
								id="expectedAnnualReturn"
								type="number"
								min="0"
								max="100"
								step="0.1"
								value={formData.expectedAnnualReturn}
								onChange={(e) => handleInputChange("expectedAnnualReturn", e.target.value)}
								className={errors.expectedAnnualReturn ? "border-red-500" : ""}
							/>
							{errors.expectedAnnualReturn && (
								<p className="text-sm text-red-500">{errors.expectedAnnualReturn}</p>
							)}
						</div>
					</div>
				</div>

				{/* Calculate Button */}
				<div className="pt-4">
					<Button 
						onClick={handleCalculate} 
						disabled={isLoading}
						className="w-full bg-gradient-to-r from-emerald-600 to-green-600 hover:from-emerald-700 hover:to-green-700 text-white"
						size="lg"
					>
						{isLoading ? t("calculator.calculating") : t("calculator.calculate")}
					</Button>
				</div>

				{/* General Error */}
				{errors.general && (
					<div className="bg-red-50 border border-red-200 rounded-lg p-4">
						<p className="text-sm text-red-700">{errors.general}</p>
					</div>
				)}
			</CardContent>
		</Card>
	);
}
