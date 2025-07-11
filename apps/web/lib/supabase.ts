import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

let supabase: any;

if (!supabaseUrl || !supabaseAnonKey || supabaseUrl.includes("placeholder")) {
	console.warn("⚠️  Supabase environment variables not configured properly");
	console.warn("📋 Please check your .env.local file and update with your Supabase credentials");
	console.warn("🔗 See SUPABASE-SETUP-GUIDE.md for setup instructions");
	
	// Create a mock client for development
	const mockClient = {
		from: () => ({
			select: () => Promise.resolve({ data: [], error: null }),
			insert: () => Promise.resolve({ data: null, error: { message: "Database not configured" } }),
			update: () => Promise.resolve({ data: null, error: { message: "Database not configured" } }),
			delete: () => Promise.resolve({ error: { message: "Database not configured" } }),
			eq: function() { return this; },
			order: function() { return this; },
			single: function() { return this; },
		}),
		auth: {
			onAuthStateChange: (callback: (event: string, session: any) => void) => {
				// Call the callback immediately with null session
				setTimeout(() => callback('INITIAL_SESSION', null), 0);
				return {
					data: { subscription: { unsubscribe: () => {} } }
				};
			},
			getSession: () => Promise.resolve({ data: { session: null }, error: null }),
			signOut: () => Promise.resolve({ error: null }),
			signInWithPassword: () => Promise.resolve({ 
				data: null, 
				error: { message: "Please configure Supabase credentials in .env.local to enable authentication" } 
			}),
			signUp: () => Promise.resolve({ 
				data: null, 
				error: { message: "Please configure Supabase credentials in .env.local to enable authentication" } 
			}),
		},
		rpc: () => Promise.resolve({ data: null, error: { message: "Database not configured" } }),
	};
	
	supabase = mockClient;
} else {
	supabase = createClient(supabaseUrl, supabaseAnonKey);
}

export { supabase };

// Database types for our existing afford_sessions table
export interface AffordSession {
	id: string;
	income: number;
	expenses: number;
	savings: number;
	purchase: number;
	result: "yes" | "savings" | "no";
	note: string;
	created_at: string;
}

// Database types for Budget Analyzer MVP
export interface ExpenseCategory {
	id: string;
	name: string;
	type: "income" | "expense";
	icon?: string;
	color?: string;
	created_at: string;
	updated_at: string;
}

export interface MonthlyBudget {
	id: string;
	user_id: string;
	month: number;
	year: number;
	total_income: number;
	total_expenses: number;
	savings_goal: number; // Fixed: changed from 'balance'
	created_at: string;
	updated_at: string;
}

export interface Expense {
	id: string;
	user_id: string;
	budget_id: string;
	category_id?: string;
	amount: number;
	description?: string;
	type: "income" | "expense";
	date: string;
	created_at: string;
	updated_at: string;
	// Relations
	category?: ExpenseCategory;
}

export interface FinancialInsight {
	id: string;
	user_id: string;
	budget_id: string;
	insight_type: string;
	title: string;
	description: string;
	value?: number;
	percentage?: number;
	created_at: string;
	// Relations
	category?: ExpenseCategory;
}

export interface SavingsGoal {
	id: string;
	user_id: string;
	target_amount: number;
	target_date: string;
	title?: string;
	description?: string;
	created_at: string;
	updated_at: string;
}
