"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import type {
    MoneyDurationInput,
    MoneyDurationResult,
    MoneyDurationSession
} from "../../../lib/types/money-duration";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../../ui/components/tabs";
import { MoneyDurationCalculatorForm } from "./MoneyDurationCalculatorForm";
import { MoneyDurationResults } from "./MoneyDurationResults";
import { MoneyDurationSessionManager } from "./MoneyDurationSessionManager";

interface MoneyDurationCalculatorProps {
	initialData?: Partial<MoneyDurationInput>;
	isGuest?: boolean;
	sessions?: MoneyDurationSession[];
	onSaveSession?: (name: string, input: MoneyDurationInput, result: MoneyDurationResult) => void;
	onLoadSession?: (session: MoneyDurationSession) => void;
	onDeleteSession?: (sessionId: string) => void;
	onExportSession?: (sessionId: string) => void;
}

export function MoneyDurationCalculator({
	initialData = {},
	isGuest = false,
	sessions = [],
	onSaveSession,
	onLoadSession,
	onDeleteSession,
	onExportSession
}: MoneyDurationCalculatorProps) {
	const t = useTranslations("moneyDuration");
	
	const [currentInput, setCurrentInput] = useState<MoneyDurationInput | null>(null);
	const [currentResult, setCurrentResult] = useState<MoneyDurationResult | null>(null);
	const [isLoading, setIsLoading] = useState(false);
	const [activeTab, setActiveTab] = useState<"calculator" | "results" | "sessions">("calculator");

	const handleCalculate = async (input: MoneyDurationInput, result: MoneyDurationResult) => {
		setIsLoading(true);
		try {
			setCurrentInput(input);
			setCurrentResult(result);
			setActiveTab("results");
		} finally {
			setIsLoading(false);
		}
	};

	const handleRecalculate = () => {
		setActiveTab("calculator");
	};

	const handleSaveSession = async (name: string) => {
		if (!currentInput || !currentResult || !onSaveSession) return;
		
		setIsLoading(true);
		try {
			await onSaveSession(name, currentInput, currentResult);
			setActiveTab("sessions");
		} finally {
			setIsLoading(false);
		}
	};

	const handleLoadSession = (session: MoneyDurationSession) => {
		// Convert session data back to input format
		const input: MoneyDurationInput = {
			currentSavings: session.current_savings,
			monthlyExpenses: session.monthly_expenses,
			monthlyIncome: session.monthly_income
		};

		// Convert session data back to result format
		const result: MoneyDurationResult = {
			totalMonths: session.total_months,
			totalYears: session.total_years,
			isInfinite: session.is_infinite,
			isNever: session.is_never,
			netMonthlyBurn: session.net_monthly_burn,
			estimatedEndDate: session.estimated_end_date,
			monthsFromIncome: session.monthly_income && session.monthly_income > 0 
				? Math.max(0, Math.ceil((session.monthly_income - session.monthly_expenses) / session.monthly_expenses * 12))
				: 0,
			monthsFromSavings: Math.ceil(session.current_savings / session.monthly_expenses),
			breakdownMessage: session.is_infinite 
				? t("results.breakdownMessages.infinite")
				: session.is_never 
					? t("results.breakdownMessages.never")
					: t("results.breakdownMessages.finite", { months: session.total_months })
		};

		setCurrentInput(input);
		setCurrentResult(result);
		setActiveTab("results");
		
		if (onLoadSession) {
			onLoadSession(session);
		}
	};

	const handleDeleteSession = async (sessionId: string) => {
		if (!onDeleteSession) return;
		
		setIsLoading(true);
		try {
			await onDeleteSession(sessionId);
		} finally {
			setIsLoading(false);
		}
	};

	const handleExportSession = async (sessionId: string) => {
		if (!onExportSession) return;
		
		setIsLoading(true);
		try {
			await onExportSession(sessionId);
		} finally {
			setIsLoading(false);
		}
	};

	return (
		<div className="w-full max-w-6xl mx-auto">
			<div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl rounded-3xl border-0 shadow-2xl overflow-hidden">
				<div className="p-6 lg:p-8">
					<Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as typeof activeTab)}>
						<TabsList className="grid w-full grid-cols-3 mb-8 bg-gray-100/80 dark:bg-gray-700/50 backdrop-blur-sm border-0 rounded-2xl p-1 h-auto">
							<TabsTrigger 
								value="calculator" 
								className="data-[state=active]:bg-white dark:data-[state=active]:bg-gray-600 data-[state=active]:shadow-lg rounded-xl py-3 px-6 font-semibold transition-all duration-200 text-sm lg:text-base"
							>
								{t("tabs.calculator")}
							</TabsTrigger>
							<TabsTrigger 
								value="results" 
								disabled={!currentResult}
								className="data-[state=active]:bg-white dark:data-[state=active]:bg-gray-600 data-[state=active]:shadow-lg rounded-xl py-3 px-6 font-semibold transition-all duration-200 text-sm lg:text-base disabled:opacity-50"
							>
								{t("tabs.results")}
							</TabsTrigger>
							<TabsTrigger 
								value="sessions"
								className="data-[state=active]:bg-white dark:data-[state=active]:bg-gray-600 data-[state=active]:shadow-lg rounded-xl py-3 px-6 font-semibold transition-all duration-200 text-sm lg:text-base"
							>
								{t("tabs.sessions")}
							</TabsTrigger>
						</TabsList>

						<TabsContent value="calculator" className="space-y-0 mt-0">
							<MoneyDurationCalculatorForm
								onCalculate={handleCalculate}
								initialData={initialData}
								isLoading={isLoading}
								showGuestNotice={isGuest}
							/>
						</TabsContent>

						<TabsContent value="results" className="space-y-0 mt-0">
							{currentInput && currentResult && (
								<MoneyDurationResults
									input={currentInput}
									result={currentResult}
									onRecalculate={handleRecalculate}
									onSaveSession={handleSaveSession}
									isGuest={isGuest}
								/>
							)}
						</TabsContent>

						<TabsContent value="sessions" className="space-y-0 mt-0">
							<MoneyDurationSessionManager
								sessions={sessions}
								onSaveSession={handleSaveSession}
								onLoadSession={handleLoadSession}
								onDeleteSession={handleDeleteSession}
								onExportSession={handleExportSession}
								isLoading={isLoading}
							/>
						</TabsContent>
					</Tabs>
				</div>
			</div>
		</div>
	);
}
