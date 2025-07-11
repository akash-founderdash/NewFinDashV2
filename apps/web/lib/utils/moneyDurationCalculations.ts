/**
 * Money Duration Calculator Utilities
 * Following project requirements: Performance optimized, error handling, TypeScript compliant
 */

import {
    CURRENCY_FORMAT,
    DURATION_STATUS,
    MONEY_DURATION_CONSTANTS,
} from "../constants/money-duration";
import type {
    DurationStatus,
    MoneyDurationInput,
    MoneyDurationResult,
    MoneyDurationValidationResult,
    WhatIfScenario,
} from "../types/money-duration";

/**
 * Core money duration calculation function
 * Calculates how long savings will last based on expenses and income
 */
export function calculateMoneyDuration(input: MoneyDurationInput): MoneyDurationResult {
	try {
		// Validate input first
		const validation = validateMoneyDurationInput(input);
		if (!validation.isValid) {
			throw new Error(
				`Invalid input: ${Object.values(validation.errors).join(", ")}`,
			);
		}

		const { currentSavings, monthlyExpenses, monthlyIncome = 0 } = input;

		// Calculate net monthly burn (expenses minus income)
		const netMonthlyBurn = monthlyExpenses - monthlyIncome;

		// If income covers or exceeds expenses, money lasts forever
		if (netMonthlyBurn <= 0) {
			return {
				totalMonths: MONEY_DURATION_CONSTANTS.STATUS_THRESHOLDS.INFINITE_THRESHOLD,
				totalYears: MONEY_DURATION_CONSTANTS.STATUS_THRESHOLDS.INFINITE_THRESHOLD / MONEY_DURATION_CONSTANTS.MONTHS_PER_YEAR,
				isInfinite: true,
				isNever: false,
				netMonthlyBurn: 0,
				estimatedEndDate: null,
				monthsFromIncome: MONEY_DURATION_CONSTANTS.STATUS_THRESHOLDS.INFINITE_THRESHOLD,
				monthsFromSavings: 0,
				breakdownMessage: monthlyIncome >= monthlyExpenses 
					? "Your income covers all expenses - your money will last forever!"
					: "Your income exceeds your expenses - you're building wealth!",
			};
		}

		// Calculate total months savings will last
		const totalMonths = Math.floor(currentSavings / netMonthlyBurn);
		const totalYears = totalMonths / MONEY_DURATION_CONSTANTS.MONTHS_PER_YEAR;

		// Calculate estimated end date
		const estimatedEndDate = new Date();
		estimatedEndDate.setMonth(estimatedEndDate.getMonth() + totalMonths);

		// Calculate breakdown
		const monthsFromIncome = monthlyIncome > 0 ? Math.floor(currentSavings / monthlyExpenses) : 0;
		const monthsFromSavings = totalMonths;

		// Create breakdown message
		const breakdownMessage = createBreakdownMessage(
			totalMonths,
			totalYears,
			monthlyIncome,
			monthlyExpenses,
			netMonthlyBurn,
		);

		return {
			totalMonths: Math.max(0, totalMonths),
			totalYears: Math.max(0, totalYears),
			isInfinite: false,
			isNever: totalMonths <= 0,
			netMonthlyBurn,
			estimatedEndDate: totalMonths > 0 ? estimatedEndDate : null,
			monthsFromIncome,
			monthsFromSavings,
			breakdownMessage,
		};
	} catch (error) {
		const calculationError = new MoneyDurationCalculatorError({
			code: "CALCULATION_ERROR",
			message:
				error instanceof Error
					? error.message
					: "Unknown calculation error",
			details: { input },
		});
		throw calculationError;
	}
}

/**
 * Validate money duration input parameters
 */
export function validateMoneyDurationInput(input: MoneyDurationInput): MoneyDurationValidationResult {
	const errors: Record<string, string> = {};

	// Current savings validation
	if (typeof input.currentSavings !== "number" || input.currentSavings < 0) {
		errors.currentSavings = "Current savings must be a positive number";
	}

	if (input.currentSavings > MONEY_DURATION_CONSTANTS.MAX_AMOUNT) {
		errors.currentSavings = `Current savings cannot exceed ${formatCurrency(MONEY_DURATION_CONSTANTS.MAX_AMOUNT)}`;
	}

	// Monthly expenses validation
	if (typeof input.monthlyExpenses !== "number" || input.monthlyExpenses <= 0) {
		errors.monthlyExpenses = "Monthly expenses must be a positive number";
	}

	if (input.monthlyExpenses > MONEY_DURATION_CONSTANTS.MAX_AMOUNT) {
		errors.monthlyExpenses = `Monthly expenses cannot exceed ${formatCurrency(MONEY_DURATION_CONSTANTS.MAX_AMOUNT)}`;
	}

	// Monthly income validation (optional)
	if (input.monthlyIncome !== undefined) {
		if (typeof input.monthlyIncome !== "number" || input.monthlyIncome < 0) {
			errors.monthlyIncome = "Monthly income must be a positive number or zero";
		}

		if (input.monthlyIncome > MONEY_DURATION_CONSTANTS.MAX_AMOUNT) {
			errors.monthlyIncome = `Monthly income cannot exceed ${formatCurrency(MONEY_DURATION_CONSTANTS.MAX_AMOUNT)}`;
		}
	}

	return {
		isValid: Object.keys(errors).length === 0,
		errors,
	};
}

/**
 * Generate what-if scenarios for money duration
 */
export function generateWhatIfScenarios(input: MoneyDurationInput): WhatIfScenario[] {
	const scenarios: WhatIfScenario[] = [];
	const baseResult = calculateMoneyDuration(input);

	// Scenario 1: 10% expense reduction
	const expense10Reduction = {
		...input,
		monthlyExpenses: input.monthlyExpenses * (1 - MONEY_DURATION_CONSTANTS.SCENARIO_PERCENTAGES.EXPENSE_REDUCTION_10),
	};
	const expense10Result = calculateMoneyDuration(expense10Reduction);
	scenarios.push({
		name: "10% Expense Reduction",
		description: "Reduce monthly expenses by 10%",
		modifiedInput: expense10Reduction,
		result: expense10Result,
		percentageChange: calculatePercentageChange(baseResult.totalMonths, expense10Result.totalMonths),
		type: "expense_reduction",
	});

	// Scenario 2: 20% expense reduction
	const expense20Reduction = {
		...input,
		monthlyExpenses: input.monthlyExpenses * (1 - MONEY_DURATION_CONSTANTS.SCENARIO_PERCENTAGES.EXPENSE_REDUCTION_20),
	};
	const expense20Result = calculateMoneyDuration(expense20Reduction);
	scenarios.push({
		name: "20% Expense Reduction",
		description: "Reduce monthly expenses by 20%",
		modifiedInput: expense20Reduction,
		result: expense20Result,
		percentageChange: calculatePercentageChange(baseResult.totalMonths, expense20Result.totalMonths),
		type: "expense_reduction",
	});

	// Scenario 3: 10% income increase
	const income10Increase = {
		...input,
		monthlyIncome: (input.monthlyIncome || 0) + (input.monthlyExpenses * MONEY_DURATION_CONSTANTS.SCENARIO_PERCENTAGES.INCOME_INCREASE_10),
	};
	const income10Result = calculateMoneyDuration(income10Increase);
	scenarios.push({
		name: "10% Income Increase",
		description: "Increase monthly income by 10% of expenses",
		modifiedInput: income10Increase,
		result: income10Result,
		percentageChange: calculatePercentageChange(baseResult.totalMonths, income10Result.totalMonths),
		type: "income_increase",
	});

	// Scenario 4: 20% income increase
	const income20Increase = {
		...input,
		monthlyIncome: (input.monthlyIncome || 0) + (input.monthlyExpenses * MONEY_DURATION_CONSTANTS.SCENARIO_PERCENTAGES.INCOME_INCREASE_20),
	};
	const income20Result = calculateMoneyDuration(income20Increase);
	scenarios.push({
		name: "20% Income Increase",
		description: "Increase monthly income by 20% of expenses",
		modifiedInput: income20Increase,
		result: income20Result,
		percentageChange: calculatePercentageChange(baseResult.totalMonths, income20Result.totalMonths),
		type: "income_increase",
	});

	return scenarios;
}

/**
 * Determine duration status based on months remaining
 */
export function getDurationStatus(totalMonths: number, isInfinite: boolean, isNever: boolean): DurationStatus {
	if (isNever) {
		return DURATION_STATUS.NEVER;
	}

	if (isInfinite) {
		return DURATION_STATUS.INFINITE;
	}

	if (totalMonths <= MONEY_DURATION_CONSTANTS.STATUS_THRESHOLDS.CRITICAL_MONTHS) {
		return DURATION_STATUS.CRITICAL;
	}

	if (totalMonths <= MONEY_DURATION_CONSTANTS.STATUS_THRESHOLDS.WARNING_MONTHS) {
		return DURATION_STATUS.WARNING;
	}

	return DURATION_STATUS.HEALTHY;
}

/**
 * Format currency according to project standards
 */
export function formatCurrency(amount: number): string {
	return new Intl.NumberFormat(CURRENCY_FORMAT.LOCALE, {
		style: "currency",
		currency: CURRENCY_FORMAT.CURRENCY,
		minimumFractionDigits: CURRENCY_FORMAT.DECIMAL_PLACES,
		maximumFractionDigits: CURRENCY_FORMAT.DECIMAL_PLACES,
	}).format(amount);
}

/**
 * Format duration with appropriate precision
 */
export function formatDuration(totalMonths: number, isInfinite: boolean, isNever: boolean): string {
	if (isNever) {
		return "Never (expenses exceed income)";
	}

	if (isInfinite) {
		return "Infinite";
	}

	const years = Math.floor(totalMonths / MONEY_DURATION_CONSTANTS.MONTHS_PER_YEAR);
	const months = totalMonths % MONEY_DURATION_CONSTANTS.MONTHS_PER_YEAR;

	if (years === 0) {
		return `${months} month${months !== 1 ? "s" : ""}`;
	}

	if (months === 0) {
		return `${years} year${years !== 1 ? "s" : ""}`;
	}

	return `${years} year${years !== 1 ? "s" : ""} and ${months} month${months !== 1 ? "s" : ""}`;
}

/**
 * Format percentage values
 */
export function formatPercentage(value: number, decimals = 1): string {
	return `${value.toFixed(decimals)}%`;
}

/**
 * Get motivational message based on duration status
 */
export function getMotivationalMessage(result: MoneyDurationResult): string {
	const status = getDurationStatus(result.totalMonths, result.isInfinite, result.isNever);

	switch (status) {
		case DURATION_STATUS.NEVER:
			return "Your expenses exceed your income. Consider reducing expenses or increasing income.";
		case DURATION_STATUS.CRITICAL:
			return "Your money will run out soon. Take immediate action to reduce expenses or increase income.";
		case DURATION_STATUS.WARNING:
			return "You have limited time remaining. Consider optimizing your budget and exploring additional income sources.";
		case DURATION_STATUS.HEALTHY:
			return "You're in a good position! Consider investing your savings to potentially extend their duration.";
		case DURATION_STATUS.INFINITE:
			return "Congratulations! Your income covers your expenses. You're building wealth!";
		default:
			return "Keep tracking your finances to maintain financial stability.";
	}
}

/**
 * Generate session ID for guest users
 */
export function generateSessionId(): string {
	return `guest_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Get status color for UI components
 */
export function getStatusColor(status: DurationStatus): string {
	switch (status) {
		case DURATION_STATUS.HEALTHY:
			return "green";
		case DURATION_STATUS.WARNING:
			return "yellow";
		case DURATION_STATUS.CRITICAL:
			return "red";
		case DURATION_STATUS.INFINITE:
			return "blue";
		case DURATION_STATUS.NEVER:
			return "gray";
		default:
			return "gray";
	}
}

/**
 * Create a detailed breakdown message
 */
function createBreakdownMessage(
	totalMonths: number,
	totalYears: number,
	monthlyIncome: number,
	monthlyExpenses: number,
	netMonthlyBurn: number,
): string {
	const formattedDuration = formatDuration(totalMonths, false, totalMonths <= 0);
	const formattedBurn = formatCurrency(netMonthlyBurn);

	if (totalMonths <= 0) {
		return `Your expenses (${formatCurrency(monthlyExpenses)}) exceed your income (${formatCurrency(monthlyIncome)}). Your savings won't last.`;
	}

	if (monthlyIncome > 0) {
		return `With a net monthly burn of ${formattedBurn}, your savings will last ${formattedDuration}.`;
	}

	return `With monthly expenses of ${formatCurrency(monthlyExpenses)} and no income, your savings will last ${formattedDuration}.`;
}

/**
 * Calculate percentage change between two values
 */
function calculatePercentageChange(original: number, modified: number): number {
	if (original === 0) return 0;
	return ((modified - original) / original) * 100;
}

/**
 * Custom error class for money duration calculator
 */
export class MoneyDurationCalculatorError extends Error {
	public code: string;
	public field?: string;
	public details?: Record<string, unknown>;

	constructor(options: {
		code: string;
		message: string;
		field?: string;
		details?: Record<string, unknown>;
	}) {
		super(options.message);
		this.name = "MoneyDurationCalculatorError";
		this.code = options.code;
		this.field = options.field;
		this.details = options.details;
	}
}

/**
 * Calculate progress percentage towards a goal
 */
export function calculateProgress(current: number, target: number): number {
	if (target === 0) return 0;
	return Math.min(100, Math.max(0, (current / target) * 100));
}

/**
 * Validate session name
 */
export function validateSessionName(name: string): boolean {
	return (
		typeof name === "string" &&
		name.trim().length >= MONEY_DURATION_CONSTANTS.VALIDATION_RULES.MIN_NAME_LENGTH &&
		name.trim().length <= MONEY_DURATION_CONSTANTS.VALIDATION_RULES.MAX_NAME_LENGTH
	);
}

/**
 * Clean and format input values
 */
export function cleanInputValue(value: string | number): number {
	if (typeof value === "number") {
		return Math.max(0, Math.round(value));
	}

	// Remove non-numeric characters except decimal point
	const cleaned = value.toString().replace(/[^0-9.]/g, "");
	const parsed = parseFloat(cleaned);

	return isNaN(parsed) ? 0 : Math.max(0, Math.round(parsed));
}

/**
 * Format large numbers with appropriate units
 */
export function formatLargeNumber(num: number): string {
	if (num >= 10000000) {
		return `${(num / 10000000).toFixed(1)} Cr`;
	}
	if (num >= 100000) {
		return `${(num / 100000).toFixed(1)} L`;
	}
	if (num >= 1000) {
		return `${(num / 1000).toFixed(1)} K`;
	}
	return num.toString();
}
