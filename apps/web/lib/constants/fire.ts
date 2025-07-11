/**
 * FIRE Calculator Constants
 * Following project requirement: ALL hardcoded values must be in constants
 */

// Core FIRE Calculation Constants
export const FIRE_CONSTANTS = {
	// Standard withdrawal rate for FIRE calculations
	WITHDRAWAL_RATE: 0.04, // 4% rule

	// Time calculations
	MONTHS_PER_YEAR: 12,
	WEEKS_PER_YEAR: 52,
	DAYS_PER_YEAR: 365,

	// Age constraints
	MIN_AGE: 18,
	MAX_AGE: 100,

	// Return rate constraints (percentages)
	MIN_RETURN_RATE: 0,
	MAX_RETURN_RATE: 30,

	// Financial constraints
	MIN_AMOUNT: 0,
	MAX_AMOUNT: 1000000000, // ₹100 Crores

	// Calculation precision
	CALCULATION_PRECISION: 10, // Round to 1 decimal place
	CURRENCY_PRECISION: 0, // Whole dollars for display

	// Status thresholds
	STATUS_THRESHOLDS: {
		AHEAD_YEARS: 2, // Retire 2+ years early = ahead
		BEHIND_YEARS: 5, // Retire 5+ years late = behind
		UNREALISTIC_AGE: 85, // Retiring after 85 = unrealistic
		UNREALISTIC_YEARS: 50, // Taking 50+ years = unrealistic
	},

	// Guest session
	GUEST_SESSION_EXPIRY_HOURS: 24,
} as const;

// Financial status types
export const FINANCIAL_STATUS = {
	ON_TRACK: "on_track",
	BEHIND: "behind",
	AHEAD: "ahead",
	UNREALISTIC: "unrealistic",
} as const;

// Form validation rules
export const FIRE_VALIDATION_RULES = {
	CURRENT_AGE: {
		min: FIRE_CONSTANTS.MIN_AGE,
		max: FIRE_CONSTANTS.MAX_AGE,
		step: 1,
	},
	TARGET_RETIREMENT_AGE: {
		min: FIRE_CONSTANTS.MIN_AGE,
		max: FIRE_CONSTANTS.MAX_AGE,
		step: 1,
	},
	MONTHLY_EXPENSES: {
		min: FIRE_CONSTANTS.MIN_AMOUNT,
		max: FIRE_CONSTANTS.MAX_AMOUNT,
		step: 0.01,
	},
	CURRENT_SAVINGS: {
		min: FIRE_CONSTANTS.MIN_AMOUNT,
		max: FIRE_CONSTANTS.MAX_AMOUNT,
		step: 0.01,
	},
	MONTHLY_CONTRIBUTION: {
		min: FIRE_CONSTANTS.MIN_AMOUNT,
		max: FIRE_CONSTANTS.MAX_AMOUNT,
		step: 0.01,
	},
	EXPECTED_ANNUAL_RETURN: {
		min: FIRE_CONSTANTS.MIN_RETURN_RATE,
		max: FIRE_CONSTANTS.MAX_RETURN_RATE,
		step: 0.1,
	},
} as const;

// Component size constraints (following 500-line rule)
export const COMPONENT_CONSTRAINTS = {
	MAX_LINES: 500,
	REFACTOR_WARNING_LINES: 400,
} as const;

// UI Constants
export const UI_CONSTANTS = {
	// Animation durations (following 200-300ms guideline)
	ANIMATION_DURATION: {
		FAST: 200,
		NORMAL: 300,
		SLOW: 500,
	},

	// Spacing (8px baseline grid)
	SPACING: {
		XS: 4,
		SM: 8,
		MD: 16,
		LG: 24,
		XL: 32,
		XXL: 40,
	},

	// Breakpoints
	BREAKPOINTS: {
		SM: 640,
		MD: 768,
		LG: 1024,
		XL: 1280,
	},

	// Status colors
	STATUS_COLORS: {
		SUCCESS: "emerald",
		WARNING: "amber",
		ERROR: "red",
		INFO: "blue",
		ON_TRACK: "emerald",
		AHEAD: "blue",
		BEHIND: "amber",
		UNREALISTIC: "red",
	},
} as const;

// API endpoints
export const API_ENDPOINTS = {
	FIRE_PLANS: "/api/fire/plans",
	GUEST_CALCULATIONS: "/api/fire/guest",
} as const;

// Currency formatting
export const CURRENCY_FORMAT = {
	LOCALE: "en-IN",
	CURRENCY: "INR",
	MIN_FRACTION_DIGITS: 0,
	MAX_FRACTION_DIGITS: 0,
} as const;

// Default form values (Indian amounts)
export const DEFAULT_FIRE_VALUES = {
	currentAge: 25,
	targetRetirementAge: 65,
	currentMonthlyExpenses: 50000, // ₹50,000 per month
	currentSavings: 500000, // ₹5 lakhs
	monthlyContribution: 25000, // ₹25,000 per month
	expectedAnnualReturn: 12, // Higher return rate typical for Indian markets
	planName: "My FIRE Plan",
} as const;

// Alias for component compatibility
export const FIRE_DEFAULT_VALUES = DEFAULT_FIRE_VALUES;

// Error messages keys (for translation)
export const ERROR_MESSAGES = {
	REQUIRED_FIELD: "validation.required",
	INVALID_EMAIL: "validation.email.invalid",
	AGE_TOO_LOW: "validation.age.tooLow",
	AGE_TOO_HIGH: "validation.age.tooHigh",
	AMOUNT_TOO_LOW: "validation.amount.tooLow",
	AMOUNT_TOO_HIGH: "validation.amount.tooHigh",
	RETURN_RATE_INVALID: "validation.returnRate.invalid",
	RETIREMENT_AGE_INVALID: "validation.retirementAge.invalid",
	CALCULATION_ERROR: "fire.calculation.error",
	SAVE_ERROR: "fire.save.error",
	LOAD_ERROR: "fire.load.error",
	DELETE_ERROR: "fire.delete.error",
} as const;

// Success messages keys (for translation)
export const SUCCESS_MESSAGES = {
	PLAN_SAVED: "fire.plan.saved",
	PLAN_UPDATED: "fire.plan.updated",
	PLAN_DELETED: "fire.plan.deleted",
	CALCULATION_COMPLETE: "fire.calculation.complete",
} as const;

// FIRE calculation types (TypeScript support)
export type FinancialStatus =
	(typeof FINANCIAL_STATUS)[keyof typeof FINANCIAL_STATUS];
export type StatusColor =
	(typeof UI_CONSTANTS.STATUS_COLORS)[keyof typeof UI_CONSTANTS.STATUS_COLORS];
