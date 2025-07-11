/**
 * Money Duration Calculator Constants
 * Following project requirement: ALL hardcoded values must be in constants
 */

// Core Money Duration Calculation Constants
export const MONEY_DURATION_CONSTANTS = {
	// Time calculations
	MONTHS_PER_YEAR: 12,
	WEEKS_PER_YEAR: 52,
	DAYS_PER_YEAR: 365,
	DAYS_PER_MONTH: 30.44, // Average days per month

	// Financial constraints
	MIN_AMOUNT: 0,
	MAX_AMOUNT: 1000000000, // ₹100 Crores
	MIN_MONTHS: 0,
	MAX_MONTHS: 1200, // 100 years maximum

	// Calculation precision
	CALCULATION_PRECISION: 10, // Round to 1 decimal place
	CURRENCY_PRECISION: 0, // Whole rupees for display

	// Status thresholds (in months)
	STATUS_THRESHOLDS: {
		CRITICAL_MONTHS: 6, // Less than 6 months = critical
		WARNING_MONTHS: 12, // Less than 12 months = warning
		HEALTHY_MONTHS: 24, // More than 24 months = healthy
		INFINITE_THRESHOLD: 999999, // Represents infinite duration
	},

	// What-if scenario percentages
	SCENARIO_PERCENTAGES: {
		EXPENSE_REDUCTION_10: 0.1,
		EXPENSE_REDUCTION_20: 0.2,
		INCOME_INCREASE_10: 0.1,
		INCOME_INCREASE_20: 0.2,
	},

	// Error messages
	ERROR_MESSAGES: {
		INVALID_SAVINGS: "Current savings must be a positive number",
		INVALID_EXPENSES: "Monthly expenses must be a positive number",
		INVALID_INCOME: "Monthly income must be a positive number or zero",
		AMOUNT_TOO_LARGE: "Amount is too large",
		CALCULATION_ERROR: "Failed to calculate money duration",
		SAVE_ERROR: "Failed to save session",
		LOAD_ERROR: "Failed to load session",
		DELETE_ERROR: "Failed to delete session",
	},

	// Success messages
	SUCCESS_MESSAGES: {
		SESSION_SAVED: "Session saved successfully",
		SESSION_UPDATED: "Session updated successfully",
		SESSION_DELETED: "Session deleted successfully",
		CALCULATION_COMPLETE: "Calculation completed successfully",
	},

	// Form defaults
	DEFAULT_VALUES: {
		currentSavings: 0,
		monthlyExpenses: 0,
		monthlyIncome: 0,
		sessionName: "Money Duration Plan",
	},

	// Duration format constants
	DURATION_FORMATS: {
		YEARS_ONLY: "years_only",
		MONTHS_ONLY: "months_only",
		YEARS_AND_MONTHS: "years_and_months",
		DETAILED: "detailed",
	},

	// UI constants
	UI_CONSTANTS: {
		RESULTS_ANIMATION_DELAY: 300,
		TOAST_DURATION: 3000,
		LOADING_DELAY: 500,
		DEBOUNCE_DELAY: 300,
	},

	// Emergency fund recommendations (in months)
	EMERGENCY_FUND: {
		MIN_MONTHS: 3,
		RECOMMENDED_MONTHS: 6,
		CONSERVATIVE_MONTHS: 12,
	},

	// Validation rules
	VALIDATION_RULES: {
		MIN_SAVINGS: 1,
		MAX_SAVINGS: 1000000000,
		MIN_EXPENSES: 1,
		MAX_EXPENSES: 10000000, // ₹1 crore per month
		MIN_INCOME: 0,
		MAX_INCOME: 10000000, // ₹1 crore per month
		MAX_NAME_LENGTH: 100,
		MIN_NAME_LENGTH: 1,
	},
};

// Duration status constants
export const DURATION_STATUS = {
	HEALTHY: "healthy",
	WARNING: "warning",
	CRITICAL: "critical",
	INFINITE: "infinite",
	NEVER: "never",
} as const;

// Duration status colors (for UI)
export const DURATION_STATUS_COLORS = {
	[DURATION_STATUS.HEALTHY]: {
		bg: "bg-green-100",
		text: "text-green-800",
		border: "border-green-200",
		icon: "text-green-600",
	},
	[DURATION_STATUS.WARNING]: {
		bg: "bg-yellow-100",
		text: "text-yellow-800",
		border: "border-yellow-200",
		icon: "text-yellow-600",
	},
	[DURATION_STATUS.CRITICAL]: {
		bg: "bg-red-100",
		text: "text-red-800",
		border: "border-red-200",
		icon: "text-red-600",
	},
	[DURATION_STATUS.INFINITE]: {
		bg: "bg-blue-100",
		text: "text-blue-800",
		border: "border-blue-200",
		icon: "text-blue-600",
	},
	[DURATION_STATUS.NEVER]: {
		bg: "bg-gray-100",
		text: "text-gray-800",
		border: "border-gray-200",
		icon: "text-gray-600",
	},
} as const;

// Currency format constants
export const CURRENCY_FORMAT = {
	LOCALE: "en-IN",
	CURRENCY: "INR",
	SYMBOL: "₹",
	DECIMAL_PLACES: 0,
} as const;

// Default values for form initialization
export const DEFAULT_MONEY_DURATION_VALUES = {
	currentSavings: 100000, // ₹1 lakh
	monthlyExpenses: 25000, // ₹25,000
	monthlyIncome: 0, // No income by default
} as const;

// Guest session constants
export const GUEST_SESSION_CONSTANTS = {
	SESSION_DURATION: 24 * 60 * 60 * 1000, // 24 hours in milliseconds
	MAX_CALCULATIONS: 10, // Maximum calculations per guest session
	STORAGE_KEY: "money_duration_guest_session",
	CLEANUP_INTERVAL: 60 * 60 * 1000, // 1 hour cleanup interval
} as const;

// API endpoints
export const API_ENDPOINTS = {
	CALCULATE: "/api/money-duration/calculate",
	SESSIONS: "/api/money-duration/sessions",
	GUEST_CALCULATE: "/api/money-duration/guest/calculate",
	GUEST_SESSION: "/api/money-duration/guest/session",
} as const;

// Database table names
export const DB_TABLES = {
	SESSIONS: "money_duration_sessions",
	GUEST_CALCULATIONS: "guest_money_duration_calculations",
} as const;

// Form field names (for validation and form handling)
export const FORM_FIELDS = {
	CURRENT_SAVINGS: "currentSavings",
	MONTHLY_EXPENSES: "monthlyExpenses",
	MONTHLY_INCOME: "monthlyIncome",
	SESSION_NAME: "name",
} as const;

// Regex patterns for validation
export const VALIDATION_PATTERNS = {
	POSITIVE_NUMBER: /^\d+(\.\d{1,2})?$/,
	CURRENCY_INPUT: /^[0-9,]+(\.[0-9]{1,2})?$/,
	SESSION_NAME: /^[a-zA-Z0-9\s\-_]{1,100}$/,
} as const;

// Tips and recommendations
export const MONEY_DURATION_TIPS = [
	{
		category: "budgetReview",
		title: "Review Your Budget",
		description: "Analyze your expenses and identify areas where you can cut costs",
		priority: "high",
	},
	{
		category: "emergencyFund",
		title: "Build Emergency Fund",
		description: "Create a separate emergency fund for unexpected expenses",
		priority: "high",
	},
	{
		category: "incomeStreams",
		title: "Additional Income",
		description: "Consider creating additional income streams to extend your money's duration",
		priority: "medium",
	},
	{
		category: "investments",
		title: "Smart Investments",
		description: "Invest your savings wisely to generate potential returns",
		priority: "medium",
	},
	{
		category: "expenses",
		title: "Track Expenses",
		description: "Monitor your spending to identify opportunities for savings",
		priority: "medium",
	},
] as const;

// Chart configuration
export const CHART_CONFIG = {
	COLORS: {
		SAVINGS: "#10b981", // Green
		EXPENSES: "#ef4444", // Red
		INCOME: "#3b82f6", // Blue
		NET_FLOW: "#8b5cf6", // Purple
	},
	DIMENSIONS: {
		HEIGHT: 400,
		WIDTH: 800,
		MARGIN: {
			TOP: 20,
			RIGHT: 30,
			BOTTOM: 40,
			LEFT: 60,
		},
	},
} as const;
