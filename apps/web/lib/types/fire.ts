/**
 * FIRE Calculator TypeScript Types
 * Following project requirement: 100% TypeScript compliance, no 'any' types
 */

import type { FINANCIAL_STATUS } from "../constants/fire";

// Base input interface for FIRE calculations
export interface FirePlanInput {
	currentAge: number;
	targetRetirementAge: number;
	currentMonthlyExpenses: number;
	currentSavings: number;
	monthlyContribution: number;
	expectedAnnualReturn: number;
}

// Calculated results interface
export interface FirePlanResult {
	requiredFireAmount: number;
	yearsToFire: number;
	projectedRetirementAge: number;
	financialStatus: FinancialStatus;
	monthlyExpensesAtRetirement: number;
	totalContributions: number;
	totalGrowth: number;
	annualExpenses: number;
}

// Complete FIRE plan interface (for database)
export interface FirePlan {
	id: string;
	user_id?: string;
	name: string;
	current_age: number;
	target_retirement_age: number;
	current_monthly_expenses: number;
	current_savings: number;
	monthly_contribution: number;
	expected_annual_return: number;
	required_fire_amount: number;
	years_to_fire: number;
	projected_retirement_age: number;
	financial_status: string;
	created_at: Date;
	updated_at: Date;
}

// Guest calculation interface
export interface GuestFireCalculation {
	id: string;
	session_id: string;
	current_age: number;
	target_retirement_age: number;
	current_monthly_expenses: number;
	current_savings: number;
	monthly_contribution: number;
	expected_annual_return: number;
	required_fire_amount: number;
	years_to_fire: number;
	projected_retirement_age: number;
	financial_status: string;
	created_at: Date;
}

// Form validation interface
export interface FirePlanFormData extends FirePlanInput {
	name?: string;
}

// API response interfaces
export interface FirePlanApiResponse {
	success: boolean;
	data?: FirePlan;
	error?: string;
	message?: string;
}

export interface FirePlansListApiResponse {
	success: boolean;
	data?: FirePlan[];
	error?: string;
	pagination?: {
		page: number;
		limit: number;
		total: number;
		hasMore: boolean;
	};
}

export interface GuestCalculationApiResponse {
	success: boolean;
	data?: GuestFireCalculation;
	error?: string;
}

// Form validation result interface
export interface ValidationResult {
	isValid: boolean;
	errors: Record<string, string>;
}

// Financial status type
export type FinancialStatus =
	(typeof FINANCIAL_STATUS)[keyof typeof FINANCIAL_STATUS];

// Error interface for comprehensive error handling
export interface FireCalculatorError {
	code: string;
	message: string;
	field?: string;
	details?: Record<string, unknown>;
}

// Hook return types
export interface UseFireCalculatorReturn {
	input: FirePlanInput;
	result: FirePlanResult | null;
	isCalculating: boolean;
	error: string | null;
	setInput: (input: Partial<FirePlanInput>) => void;
	calculate: () => Promise<void>;
	reset: () => void;
}

export interface UseFirePlansReturn {
	plans: FirePlan[];
	currentPlan: FirePlan | null;
	isLoading: boolean;
	isSaving: boolean;
	error: string | null;
	loadPlans: () => Promise<void>;
	savePlan: (input: FirePlanInput, name?: string) => Promise<FirePlan>;
	updatePlan: (
		id: string,
		input: FirePlanInput,
		name?: string,
	) => Promise<FirePlan>;
	deletePlan: (id: string) => Promise<void>;
	loadPlan: (id: string) => Promise<void>;
	createNew: () => void;
}

export interface UseGuestSessionReturn {
	sessionId: string;
	calculation: GuestFireCalculation | null;
	isLoading: boolean;
	error: string | null;
	calculate: (input: FirePlanInput) => Promise<GuestFireCalculation>;
	getSessionResult: () => Promise<GuestFireCalculation | null>;
}

// Component prop interfaces
export interface FireCalculatorFormProps {
	initialData?: Partial<FirePlanInput>;
	onSubmit: (data: FirePlanInput) => Promise<void>;
	isLoading?: boolean;
	disabled?: boolean;
	className?: string;
}

export interface FireResultsDisplayProps {
	result: FirePlanResult;
	input: FirePlanInput;
	onSave?: () => Promise<void>;
	isSaving?: boolean;
	showSaveButton?: boolean;
	className?: string;
}

export interface FirePlansListProps {
	plans: FirePlan[];
	currentPlanId?: string;
	onSelectPlan: (plan: FirePlan) => void;
	onDeletePlan: (id: string) => Promise<void>;
	isLoading?: boolean;
	className?: string;
}

export interface FireStatusIndicatorProps {
	status: FinancialStatus;
	yearsToFire: number;
	projectedAge: number;
	size?: "sm" | "md" | "lg";
	showText?: boolean;
	className?: string;
}

// Chart data interface (for future enhancements)
export interface FireChartData {
	year: number;
	age: number;
	balance: number;
	contributions: number;
	growth: number;
	totalContributions: number;
	totalGrowth: number;
}

// Progress tracking interface (for future enhancements)
export interface FireProgress {
	planId: string;
	currentSavings: number;
	actualContributions: number;
	monthlyExpenses: number;
	lastUpdated: Date;
	progressPercentage: number;
	onTrackStatus: boolean;
}

// Notification interface
export interface FireNotification {
	id: string;
	type: "success" | "error" | "warning" | "info";
	title: string;
	message: string;
	duration?: number;
	action?: {
		label: string;
		onClick: () => void;
	};
}

// Database row interfaces (matching SQL schema)
export interface FirePlanRow {
	id: string;
	user_id: string;
	name: string;
	current_age: number;
	target_retirement_age: number;
	current_monthly_expenses: number;
	current_savings: number;
	monthly_contribution: number;
	expected_annual_return: number;
	required_fire_amount: number;
	years_to_fire: number;
	projected_retirement_age: number;
	financial_status: FinancialStatus;
	created_at: string;
	updated_at: string;
}

export interface GuestFireCalculationRow {
	id: string;
	session_id: string;
	current_age: number;
	target_retirement_age: number;
	current_monthly_expenses: number;
	current_savings: number;
	monthly_contribution: number;
	expected_annual_return: number;
	required_fire_amount: number;
	years_to_fire: number;
	projected_retirement_age: number;
	financial_status: FinancialStatus;
	created_at: string;
}

// Utility type for form field names
export type FirePlanFormField = keyof FirePlanFormData;

// Utility type for required vs optional fields
export type RequiredFirePlanInput = Required<FirePlanInput>;
export type PartialFirePlanInput = Partial<FirePlanInput>;

// Export utility types
export type DeepPartial<T> = {
	[P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P];
};

export type NonNullable<T> = T extends null | undefined ? never : T;
