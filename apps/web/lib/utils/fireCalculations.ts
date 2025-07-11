/**
 * FIRE Calculator Utilities
 * Following project requirements: Performance optimized, error handling, TypeScript compliant
 */

import {
    CURRENCY_FORMAT,
    FINANCIAL_STATUS,
    FIRE_CONSTANTS,
} from "../constants/fire";
import type {
    FinancialStatus,
    FirePlanInput,
    FirePlanResult,
    ValidationResult,
} from "../types/fire";

/**
 * Core FIRE calculation function
 * Calculates retirement projections based on input parameters
 */
export function calculateFIRE(input: FirePlanInput): FirePlanResult {
	try {
		// Validate input first
		const validation = validateFireInput(input);
		if (!validation.isValid) {
			throw new Error(
				`Invalid input: ${Object.values(validation.errors).join(", ")}`,
			);
		}

		const {
			currentAge,
			targetRetirementAge,
			currentMonthlyExpenses,
			currentSavings,
			monthlyContribution,
			expectedAnnualReturn,
		} = input;

		// Calculate annual expenses
		const annualExpenses =
			currentMonthlyExpenses * FIRE_CONSTANTS.MONTHS_PER_YEAR;

		// Required FIRE amount using 4% rule
		const requiredFireAmount =
			annualExpenses / FIRE_CONSTANTS.WITHDRAWAL_RATE;

		// Years until target retirement
		const yearsToTargetRetirement = targetRetirementAge - currentAge;

		// Convert annual return to monthly rate
		const monthlyReturnRate =
			expectedAnnualReturn / 100 / FIRE_CONSTANTS.MONTHS_PER_YEAR;

		// Calculate months to target
		const monthsToTarget =
			yearsToTargetRetirement * FIRE_CONSTANTS.MONTHS_PER_YEAR;

		// Future value of current savings with compound interest
		const futureValueCurrentSavings =
			currentSavings * (1 + monthlyReturnRate) ** monthsToTarget;

		// Future value of monthly contributions (annuity formula)
		let futureValueContributions = 0;
		if (monthlyContribution > 0 && monthlyReturnRate > 0) {
			futureValueContributions =
				monthlyContribution *
				(((1 + monthlyReturnRate) ** monthsToTarget - 1) /
					monthlyReturnRate);
		} else if (monthlyContribution > 0 && monthlyReturnRate === 0) {
			// Handle zero interest rate case
			futureValueContributions = monthlyContribution * monthsToTarget;
		}

		// Total projected amount at target retirement age
		const totalProjectedAmount =
			futureValueCurrentSavings + futureValueContributions;

		// Calculate actual time to reach FIRE goal
		let yearsToFire = yearsToTargetRetirement;
		let projectedRetirementAge = targetRetirementAge;

		if (totalProjectedAmount < requiredFireAmount) {
			// Need more time to reach goal
			if (monthlyContribution > 0 && monthlyReturnRate > 0) {
				// Use iterative approach to find when we reach the goal
				yearsToFire = calculateTimeToReachGoal(
					currentSavings,
					monthlyContribution,
					monthlyReturnRate,
					requiredFireAmount,
				);
			} else {
				// Linear calculation for zero return rate
				const additionalAmountNeeded =
					requiredFireAmount - totalProjectedAmount;
				const additionalYears =
					additionalAmountNeeded /
					(monthlyContribution * FIRE_CONSTANTS.MONTHS_PER_YEAR);
				yearsToFire = yearsToTargetRetirement + additionalYears;
			}
			projectedRetirementAge = currentAge + yearsToFire;
		} else if (
			totalProjectedAmount > requiredFireAmount &&
			monthlyContribution > 0
		) {
			// Can retire earlier
			if (monthlyReturnRate > 0) {
				yearsToFire = calculateTimeToReachGoal(
					currentSavings,
					monthlyContribution,
					monthlyReturnRate,
					requiredFireAmount,
				);
			} else {
				// Linear calculation for zero return rate
				const yearsNeeded =
					(requiredFireAmount - currentSavings) /
					(monthlyContribution * FIRE_CONSTANTS.MONTHS_PER_YEAR);
				yearsToFire = Math.max(0, yearsNeeded);
			}
			projectedRetirementAge = currentAge + yearsToFire;
		}

		// Cap unrealistic projections
		if (yearsToFire > FIRE_CONSTANTS.STATUS_THRESHOLDS.UNREALISTIC_YEARS) {
			yearsToFire = FIRE_CONSTANTS.STATUS_THRESHOLDS.UNREALISTIC_YEARS;
			projectedRetirementAge = currentAge + yearsToFire;
		}

		// Determine financial status
		const financialStatus = determineFinancialStatus(
			projectedRetirementAge,
			targetRetirementAge,
			yearsToFire,
		);

		// Calculate additional metrics
		const totalContributions =
			monthlyContribution * yearsToFire * FIRE_CONSTANTS.MONTHS_PER_YEAR;
		const finalAmount = Math.min(totalProjectedAmount, requiredFireAmount);
		const totalGrowth = finalAmount - currentSavings - totalContributions;

		return {
			requiredFireAmount: Math.round(requiredFireAmount),
			yearsToFire:
				Math.round(yearsToFire * FIRE_CONSTANTS.CALCULATION_PRECISION) /
				FIRE_CONSTANTS.CALCULATION_PRECISION,
			projectedRetirementAge: Math.round(projectedRetirementAge),
			financialStatus,
			monthlyExpensesAtRetirement: currentMonthlyExpenses,
			totalContributions: Math.round(totalContributions),
			totalGrowth: Math.round(Math.max(0, totalGrowth)),
			annualExpenses,
		};
	} catch (error) {
		const calculationError = new FireCalculatorError({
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
 * Calculate time to reach a specific goal using iterative approach
 */
function calculateTimeToReachGoal(
	currentSavings: number,
	monthlyContribution: number,
	monthlyReturnRate: number,
	targetAmount: number,
): number {
	if (currentSavings >= targetAmount) {
		return 0;
	}
	if (monthlyContribution <= 0) {
		return FIRE_CONSTANTS.STATUS_THRESHOLDS.UNREALISTIC_YEARS;
	}

	let balance = currentSavings;
	let months = 0;
	const maxMonths =
		FIRE_CONSTANTS.STATUS_THRESHOLDS.UNREALISTIC_YEARS *
		FIRE_CONSTANTS.MONTHS_PER_YEAR;

	while (balance < targetAmount && months < maxMonths) {
		balance = balance * (1 + monthlyReturnRate) + monthlyContribution;
		months++;
	}

	return months / FIRE_CONSTANTS.MONTHS_PER_YEAR;
}

/**
 * Determine financial status based on projections
 */
function determineFinancialStatus(
	projectedRetirementAge: number,
	targetRetirementAge: number,
	yearsToFire: number,
): FinancialStatus {
	// Check for unrealistic scenarios first
	if (
		projectedRetirementAge >
			FIRE_CONSTANTS.STATUS_THRESHOLDS.UNREALISTIC_AGE ||
		yearsToFire > FIRE_CONSTANTS.STATUS_THRESHOLDS.UNREALISTIC_YEARS
	) {
		return FINANCIAL_STATUS.UNREALISTIC;
	}

	const ageDifference = projectedRetirementAge - targetRetirementAge;

	if (ageDifference <= -FIRE_CONSTANTS.STATUS_THRESHOLDS.AHEAD_YEARS) {
		return FINANCIAL_STATUS.AHEAD;
	}

	if (ageDifference >= FIRE_CONSTANTS.STATUS_THRESHOLDS.BEHIND_YEARS) {
		return FINANCIAL_STATUS.BEHIND;
	}

	return FINANCIAL_STATUS.ON_TRACK;
}

/**
 * Validate FIRE input parameters
 */
export function validateFireInput(input: FirePlanInput): ValidationResult {
	const errors: Record<string, string> = {};

	// Current age validation
	if (
		input.currentAge < FIRE_CONSTANTS.MIN_AGE ||
		input.currentAge > FIRE_CONSTANTS.MAX_AGE
	) {
		errors.currentAge = `Age must be between ${FIRE_CONSTANTS.MIN_AGE} and ${FIRE_CONSTANTS.MAX_AGE}`;
	}

	// Target retirement age validation
	if (
		input.targetRetirementAge < FIRE_CONSTANTS.MIN_AGE ||
		input.targetRetirementAge > FIRE_CONSTANTS.MAX_AGE
	) {
		errors.targetRetirementAge = `Retirement age must be between ${FIRE_CONSTANTS.MIN_AGE} and ${FIRE_CONSTANTS.MAX_AGE}`;
	}

	// Target must be greater than current age
	if (input.targetRetirementAge <= input.currentAge) {
		errors.targetRetirementAge =
			"Target retirement age must be greater than current age";
	}

	// Monthly expenses validation
	if (
		input.currentMonthlyExpenses < 0 ||
		input.currentMonthlyExpenses > FIRE_CONSTANTS.MAX_AMOUNT
	) {
		errors.currentMonthlyExpenses = `Monthly expenses must be between ₹0 and ${formatCurrency(FIRE_CONSTANTS.MAX_AMOUNT)}`;
	}

	// Current savings validation
	if (
		input.currentSavings < 0 ||
		input.currentSavings > FIRE_CONSTANTS.MAX_AMOUNT
	) {
		errors.currentSavings = `Current savings must be between ₹0 and ${formatCurrency(FIRE_CONSTANTS.MAX_AMOUNT)}`;
	}

	// Monthly contribution validation
	if (
		input.monthlyContribution < 0 ||
		input.monthlyContribution > FIRE_CONSTANTS.MAX_AMOUNT
	) {
		errors.monthlyContribution = `Monthly contribution must be between ₹0 and ${formatCurrency(FIRE_CONSTANTS.MAX_AMOUNT)}`;
	}

	// Expected return validation
	if (
		input.expectedAnnualReturn < FIRE_CONSTANTS.MIN_RETURN_RATE ||
		input.expectedAnnualReturn > FIRE_CONSTANTS.MAX_RETURN_RATE
	) {
		errors.expectedAnnualReturn = `Expected return must be between ${FIRE_CONSTANTS.MIN_RETURN_RATE}% and ${FIRE_CONSTANTS.MAX_RETURN_RATE}%`;
	}

	return {
		isValid: Object.keys(errors).length === 0,
		errors,
	};
}

/**
 * Format currency according to project standards
 */
export function formatCurrency(amount: number): string {
	return new Intl.NumberFormat(CURRENCY_FORMAT.LOCALE, {
		style: "currency",
		currency: CURRENCY_FORMAT.CURRENCY,
		minimumFractionDigits: CURRENCY_FORMAT.MIN_FRACTION_DIGITS,
		maximumFractionDigits: CURRENCY_FORMAT.MAX_FRACTION_DIGITS,
	}).format(amount);
}

/**
 * Format percentage values
 */
export function formatPercentage(value: number, decimals = 1): string {
	return `${value.toFixed(decimals)}%`;
}

/**
 * Format years with appropriate precision
 */
export function formatYears(years: number): string {
	if (years < 1) {
		const months = Math.round(years * FIRE_CONSTANTS.MONTHS_PER_YEAR);
		return `${months} month${months !== 1 ? "s" : ""}`;
	}

	if (years >= FIRE_CONSTANTS.STATUS_THRESHOLDS.UNREALISTIC_YEARS) {
		return "50+ years";
	}

	const wholeYears = Math.floor(years);
	const remainingMonths = Math.round(
		(years - wholeYears) * FIRE_CONSTANTS.MONTHS_PER_YEAR,
	);

	if (remainingMonths === 0) {
		return `${wholeYears} year${wholeYears !== 1 ? "s" : ""}`;
	}

	return `${wholeYears} year${wholeYears !== 1 ? "s" : ""} ${remainingMonths} month${remainingMonths !== 1 ? "s" : ""}`;
}

/**
 * Get motivational message based on financial status
 */
export function getMotivationalMessage(result: FirePlanResult): string {
	const { financialStatus, projectedRetirementAge, yearsToFire } = result;

	switch (financialStatus) {
		case FINANCIAL_STATUS.AHEAD:
			return `Excellent! You're on track to retire at ${projectedRetirementAge}, ahead of your target!`;
		case FINANCIAL_STATUS.ON_TRACK:
			return `Great progress! You're on track to retire at ${projectedRetirementAge}.`;
		case FINANCIAL_STATUS.BEHIND:
			return `You'll need ${formatYears(yearsToFire)} to reach your FIRE goal. Consider increasing contributions or reducing expenses.`;
		case FINANCIAL_STATUS.UNREALISTIC:
			return "Your current plan may need adjustment. Consider increasing income, reducing expenses, or adjusting your retirement timeline.";
		default:
			return "Keep working towards your FIRE goal!";
	}
}

/**
 * Generate session ID for guest users
 */
export function generateSessionId(): string {
	return `guest_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Custom error class for FIRE calculator
 */
export class FireCalculatorError extends Error {
	public readonly code: string;
	public readonly field?: string;
	public readonly details?: Record<string, unknown>;

	constructor(options: {
		code: string;
		message: string;
		field?: string;
		details?: Record<string, unknown>;
	}) {
		super(options.message);
		this.name = "FireCalculatorError";
		this.code = options.code;
		this.field = options.field;
		this.details = options.details;
	}
}

/**
 * Calculate progress percentage towards FIRE goal
 */
export function calculateProgress(
	currentAmount: number,
	targetAmount: number,
): number {
	if (targetAmount <= 0) {
		return 0;
	}
	const progress = (currentAmount / targetAmount) * 100;
	return Math.min(100, Math.max(0, progress));
}

/**
 * Get status color for UI components
 */
export function getStatusColor(status: FinancialStatus): string {
	switch (status) {
		case FINANCIAL_STATUS.AHEAD:
			return "blue";
		case FINANCIAL_STATUS.ON_TRACK:
			return "emerald";
		case FINANCIAL_STATUS.BEHIND:
			return "amber";
		case FINANCIAL_STATUS.UNREALISTIC:
			return "red";
		default:
			return "gray";
	}
}
