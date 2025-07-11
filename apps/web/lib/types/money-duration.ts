/**
 * Money Duration Calculator TypeScript Types
 * Following project requirement: 100% TypeScript compliance, no 'any' types
 */

// Base input interface for money duration calculations
export interface MoneyDurationInput {
	currentSavings: number;
	monthlyExpenses: number;
	monthlyIncome?: number; // Optional passive income
}

// Calculated results interface
export interface MoneyDurationResult {
	totalMonths: number;
	totalYears: number;
	isInfinite: boolean;
	isNever: boolean; // When expenses exceed income
	netMonthlyBurn: number;
	estimatedEndDate: Date | null;
	monthsFromIncome: number;
	monthsFromSavings: number;
	breakdownMessage: string;
}

// Complete money duration session interface (for database)
export interface MoneyDurationSession {
	id: string;
	user_id?: string;
	name: string;
	current_savings: number;
	monthly_expenses: number;
	monthly_income?: number;
	total_months: number;
	total_years: number;
	is_infinite: boolean;
	is_never: boolean;
	net_monthly_burn: number;
	estimated_end_date: Date | null;
	created_at: Date;
	updated_at: Date;
}

// Guest calculation interface
export interface GuestMoneyDurationCalculation {
	id: string;
	session_id: string;
	current_savings: number;
	monthly_expenses: number;
	monthly_income?: number;
	total_months: number;
	total_years: number;
	is_infinite: boolean;
	is_never: boolean;
	net_monthly_burn: number;
	estimated_end_date: Date | null;
	created_at: Date;
}

// Form validation interface
export interface MoneyDurationFormData extends MoneyDurationInput {
	name?: string;
}

// API response interfaces
export interface MoneyDurationApiResponse {
	success: boolean;
	data?: MoneyDurationSession;
	error?: string;
	message?: string;
}

export interface MoneyDurationListApiResponse {
	success: boolean;
	data?: MoneyDurationSession[];
	error?: string;
	pagination?: {
		page: number;
		limit: number;
		total: number;
		hasMore: boolean;
	};
}

export interface GuestMoneyDurationApiResponse {
	success: boolean;
	data?: GuestMoneyDurationCalculation;
	error?: string;
}

// Form validation result interface
export interface MoneyDurationValidationResult {
	isValid: boolean;
	errors: Record<string, string>;
}

// Duration status type
export type DurationStatus = "healthy" | "warning" | "critical" | "infinite" | "never";

// Error interface for comprehensive error handling
export interface MoneyDurationCalculatorError {
	code: string;
	message: string;
	field?: string;
	details?: Record<string, unknown>;
}

// What-if scenario interface
export interface WhatIfScenario {
	name: string;
	description: string;
	modifiedInput: MoneyDurationInput;
	result: MoneyDurationResult;
	percentageChange: number;
	type: "expense_reduction" | "income_increase" | "combined";
}

// Hook return types
export interface UseMoneyDurationCalculatorReturn {
	input: MoneyDurationInput;
	result: MoneyDurationResult | null;
	isCalculating: boolean;
	error: string | null;
	setInput: (input: Partial<MoneyDurationInput>) => void;
	calculate: () => Promise<void>;
	reset: () => void;
	generateWhatIfScenarios: () => WhatIfScenario[];
}

export interface UseMoneyDurationSessionsReturn {
	sessions: MoneyDurationSession[];
	currentSession: MoneyDurationSession | null;
	isLoading: boolean;
	isSaving: boolean;
	error: string | null;
	loadSessions: () => Promise<void>;
	saveSession: (input: MoneyDurationInput, name?: string) => Promise<MoneyDurationSession>;
	updateSession: (
		id: string,
		input: MoneyDurationInput,
		name?: string,
	) => Promise<MoneyDurationSession>;
	deleteSession: (id: string) => Promise<void>;
	loadSession: (id: string) => Promise<void>;
	createNew: () => void;
}

export interface UseGuestMoneyDurationReturn {
	sessionId: string;
	calculation: GuestMoneyDurationCalculation | null;
	isLoading: boolean;
	error: string | null;
	calculate: (input: MoneyDurationInput) => Promise<GuestMoneyDurationCalculation>;
	getSessionResult: () => Promise<GuestMoneyDurationCalculation | null>;
	updateCalculation: (input: MoneyDurationInput) => Promise<GuestMoneyDurationCalculation>;
	clearSession: () => void;
}

// Component prop interfaces
export interface MoneyDurationCalculatorFormProps {
	onCalculate: (data: MoneyDurationInput, result: MoneyDurationResult) => void;
	initialData?: Partial<MoneyDurationInput>;
	isLoading?: boolean;
	showGuestNotice?: boolean;
}

export interface MoneyDurationResultsDisplayProps {
	input: MoneyDurationInput;
	result: MoneyDurationResult;
	onSave?: () => void;
	isSaving?: boolean;
	showSaveButton?: boolean;
	className?: string;
}

export interface MoneyDurationSessionsListProps {
	sessions: MoneyDurationSession[];
	currentSessionId?: string;
	onSelectSession?: (session: MoneyDurationSession) => void;
	onDeleteSession?: (id: string) => void;
	onCreateNew?: () => void;
	isLoading?: boolean;
	className?: string;
}

export interface MoneyDurationStatusIndicatorProps {
	status: DurationStatus;
	totalMonths: number;
	totalYears: number;
	isInfinite: boolean;
	isNever: boolean;
	className?: string;
}

// Chart data interface (for future enhancements)
export interface MoneyDurationChartData {
	month: number;
	balance: number;
	income: number;
	expenses: number;
	netFlow: number;
}

// Progress tracking interface (for future enhancements)
export interface MoneyDurationProgress {
	startDate: Date;
	currentDate: Date;
	originalEstimate: number;
	currentEstimate: number;
	varianceMonths: number;
	variancePercentage: number;
}

// Notification interface
export interface MoneyDurationNotification {
	type: "reminder" | "milestone" | "warning" | "achievement";
	title: string;
	message: string;
	date: Date;
	isRead: boolean;
}

// Database row interfaces (matching SQL schema)
export interface MoneyDurationSessionRow {
	id: string;
	user_id?: string;
	name: string;
	current_savings: number;
	monthly_expenses: number;
	monthly_income?: number;
	total_months: number;
	total_years: number;
	is_infinite: boolean;
	is_never: boolean;
	net_monthly_burn: number;
	estimated_end_date: Date | null;
	created_at: Date;
	updated_at: Date;
}

export interface GuestMoneyDurationCalculationRow {
	id: string;
	session_id: string;
	current_savings: number;
	monthly_expenses: number;
	monthly_income?: number;
	total_months: number;
	total_years: number;
	is_infinite: boolean;
	is_never: boolean;
	net_monthly_burn: number;
	estimated_end_date: Date | null;
	created_at: Date;
}

// Utility type for form field names
export type MoneyDurationFormField = keyof MoneyDurationFormData;

// Utility type for required vs optional fields
export type RequiredMoneyDurationInput = Required<MoneyDurationInput>;
export type PartialMoneyDurationInput = Partial<MoneyDurationInput>;
