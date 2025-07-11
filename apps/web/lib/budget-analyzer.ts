import {
	type Expense,
	type ExpenseCategory,
	type FinancialInsight,
	type MonthlyBudget,
	supabase,
} from "./supabase";

// Types for API functions
export interface CreateExpenseInput {
	category_id?: string;
	amount: number;
	description?: string;
	type: "income" | "expense";
	date?: string;
}

export interface BudgetSummary {
	budget: MonthlyBudget;
	expenses: (Expense & { category: ExpenseCategory })[];
	categoryBreakdown: {
		category: ExpenseCategory;
		total: number;
		percentage: number;
	}[];
	insights: FinancialInsight[];
	financialHealth: "healthy" | "risky" | "overspending";
}

export interface MonthlyIncomeInput {
	amount: number;
	month: number;
	year: number;
}

// Get or create monthly budget for user
export async function getOrCreateMonthlyBudget(
	userId: string,
	month: number,
	year: number,
): Promise<MonthlyBudget | null> {
	try {
		// First try to get existing budget
		const { data, error } = await supabase
			.from("budgets") // Fixed: changed from 'monthly_budgets' to 'budgets'
			.select("*")
			.eq("user_id", userId)
			.eq("month", month)
			.eq("year", year)
			.single();

		if (error && error.code !== "PGRST116") {
			throw error;
		}

		// If no budget exists, create one
		if (!data) {
			const { data: newBudget, error: createError } = await supabase
				.from("budgets") // Fixed: changed from 'monthly_budgets' to 'budgets'
				.insert({
					user_id: userId,
					month,
					year,
					total_income: 0,
					total_expenses: 0,
					savings_goal: 0, // Fixed: changed from 'balance' and 'financial_health'
				})
				.select()
				.single();

			if (createError) {
				throw createError;
			}
			return newBudget;
		}

		return data;
	} catch (error) {
		console.error("Error getting/creating monthly budget:", error);
		return null;
	}
}

// Update monthly income
export async function updateMonthlyIncome(
	userId: string,
	input: MonthlyIncomeInput,
): Promise<MonthlyBudget | null> {
	try {
		// Get or create budget
		const budget = await getOrCreateMonthlyBudget(
			userId,
			input.month,
			input.year,
		);
		if (!budget) {
			throw new Error("Failed to get budget");
		}

		// Update the budget with new income
		const { data, error } = await supabase
			.from("budgets") // Fixed: changed from 'monthly_budgets' to 'budgets'
			.update({
				total_income: input.amount,
			})
			.eq("id", budget.id)
			.select()
			.single();

		if (error) {
			throw error;
		}
		return data;
	} catch (error) {
		console.error("Error updating monthly income:", error);
		return null;
	}
}

// Create new expense
export async function createExpense(
	userId: string,
	budgetId: string,
	input: CreateExpenseInput,
): Promise<Expense | null> {
	try {
		const { data, error } = await supabase
			.from("expenses")
			.insert({
				user_id: userId,
				budget_id: budgetId,
				category_id: input.category_id,
				amount: input.amount,
				description: input.description,
				type: input.type,
				date: input.date || new Date().toISOString().split("T")[0], // Just the date part
			})
			.select(`
        *,
        category:categories(*)
      `)
			.single();

		if (error) {
			throw error;
		}

		// Update monthly budget totals
		const expenseDate = new Date(data.date);
		await updateBudgetTotals(
			userId,
			expenseDate.getMonth() + 1,
			expenseDate.getFullYear(),
		);

		return data;
	} catch (error) {
		console.error("Error creating expense:", error);
		return null;
	}
}

// Helper function to add income
export async function addIncome(
	userId: string,
	budgetId: string,
	amount: number,
	description?: string,
	date?: string,
): Promise<Expense | null> {
	return createExpense(userId, budgetId, {
		amount,
		description: description || "Income",
		type: "income",
		date,
	});
}

// Get expense categories
export async function getExpenseCategories(
	type: "income" | "expense" = "expense",
): Promise<ExpenseCategory[]> {
	try {
		const { data, error } = await supabase
			.from("categories")
			.select("*")
			.eq("type", type)
			.order("name");

		if (error) {
			throw error;
		}
		return data || [];
	} catch (error) {
		console.error("Error getting expense categories:", error);
		return [];
	}
}

// Get monthly budget summary
export async function getMonthlyBudgetSummary(
	userId: string,
	month: number,
	year: number,
): Promise<BudgetSummary | null> {
	try {
		// Get budget
		const budget = await getOrCreateMonthlyBudget(userId, month, year);
		if (!budget) {
			return null;
		}

		// Get expenses for the month
		const startDate = new Date(year, month - 1, 1)
			.toISOString()
			.split("T")[0];
		const endDate = new Date(year, month, 0).toISOString().split("T")[0];

		const { data: expenses, error: expensesError } = await supabase
			.from("expenses")
			.select(`
        *,
        category:categories(*)
      `)
			.eq("user_id", userId)
			.eq("budget_id", budget.id)
			.gte("date", startDate)
			.lte("date", endDate)
			.order("date", { ascending: false });

		if (expensesError) {
			throw expensesError;
		}

		// Calculate category breakdown
		const categoryTotals = new Map<
			string,
			{ category: ExpenseCategory; total: number }
		>();

		expenses?.forEach((expense: any) => {
			const categoryId = expense.category.id;
			const existing = categoryTotals.get(categoryId);

			if (existing) {
				existing.total += Number(expense.amount);
			} else {
				categoryTotals.set(categoryId, {
					category: expense.category,
					total: Number(expense.amount),
				});
			}
		});

		const categoryBreakdown = Array.from(categoryTotals.values())
			.map((item) => ({
				category: item.category,
				total: item.total,
				percentage:
					budget.total_expenses > 0
						? (item.total / budget.total_expenses) * 100
						: 0,
			}))
			.sort((a, b) => b.total - a.total);

		// Get financial insights
		const { data: insights, error: insightsError } = await supabase
			.from("insights")
			.select(`
        *
      `)
			.eq("user_id", userId)
			.eq("budget_id", budget.id)
			.order("created_at", { ascending: false });

		if (insightsError) {
			throw insightsError;
		}

		// Calculate financial health dynamically
		const balance = budget.total_income - budget.total_expenses;
		const financialHealth = calculateFinancialHealth(
			budget.total_income,
			budget.total_expenses,
		);

		return {
			budget,
			expenses: expenses || [],
			categoryBreakdown,
			insights: insights || [],
			financialHealth,
		};
	} catch (error) {
		console.error("Error getting monthly budget summary:", error);
		return null;
	}
}

// Update budget totals when expenses change
async function updateBudgetTotals(
	userId: string,
	month: number,
	year: number,
): Promise<void> {
	try {
		// Get the budget first
		const budget = await getOrCreateMonthlyBudget(userId, month, year);
		if (!budget) {
			return;
		}

		// Calculate total expenses for the month (only expenses, not income)
		const startDate = new Date(year, month - 1, 1)
			.toISOString()
			.split("T")[0];
		const endDate = new Date(year, month, 0).toISOString().split("T")[0];

		const { data: expenses, error: expensesError } = await supabase
			.from("expenses")
			.select("amount, type")
			.eq("user_id", userId)
			.eq("budget_id", budget.id)
			.eq("type", "expense") // Only count expenses, not income entries
			.gte("date", startDate)
			.lte("date", endDate);

		if (expensesError) {
			throw expensesError;
		}

		// Calculate total expenses only
		const totalExpenses =
			expenses?.reduce(
				(sum: number, expense: any) => sum + Number(expense.amount),
				0,
			) || 0;

		// Update only total_expenses, keep the manually set total_income
		await supabase
			.from("budgets") // Fixed: changed from 'monthly_budgets' to 'budgets'
			.update({
				total_expenses: totalExpenses,
			})
			.eq("id", budget.id);
	} catch (error) {
		console.error("Error updating budget totals:", error);
	}
}

// Calculate financial health status
function calculateFinancialHealth(
	income: number,
	expenses: number,
): "healthy" | "risky" | "overspending" {
	if (expenses > income) {
		return "overspending";
	}

	const expenseRatio = income > 0 ? expenses / income : 0;

	if (expenseRatio <= 0.7) {
		return "healthy";
	}
	if (expenseRatio <= 0.9) {
		return "risky";
	}
	return "overspending";
}

// Generate financial insights (basic AI-like suggestions)
export async function generateFinancialInsights(
	userId: string,
	month: number,
	year: number,
): Promise<FinancialInsight[]> {
	try {
		const summary = await getMonthlyBudgetSummary(userId, month, year);
		if (!summary) {
			return [];
		}

		// First, delete existing insights for this budget to avoid duplicates
		await supabase
			.from("insights")
			.delete()
			.eq("user_id", userId)
			.eq("budget_id", summary.budget.id);

		const insights: Omit<FinancialInsight, "id" | "created_at">[] = [];

		// Calculate balance dynamically
		const balance =
			summary.budget.total_income - summary.budget.total_expenses;

		// Overspending insight
		if (summary.financialHealth === "overspending") {
			insights.push({
				user_id: userId,
				budget_id: summary.budget.id,
				insight_type: "warning",
				title: "Budget Exceeded",
				description: `You've spent ₹${summary.budget.total_expenses.toLocaleString()} this month, which is ₹${Math.abs(balance).toLocaleString()} over your income. Consider reviewing your expenses.`,
				value: Math.abs(balance),
				percentage:
					summary.budget.total_income > 0
						? (summary.budget.total_expenses /
								summary.budget.total_income) *
							100
						: 0,
			});
		}

		// High category spending insights
		summary.categoryBreakdown.forEach((category) => {
			if (category.percentage > 30) {
				insights.push({
					user_id: userId,
					budget_id: summary.budget.id,
					insight_type: "suggestion",
					title: `High ${category.category.name} Spending`,
					description: `You're spending ${category.percentage.toFixed(1)}% (₹${category.total.toLocaleString()}) of your expenses on ${category.category.name}. Consider if there are ways to optimize this category.`,
					value: category.total,
					percentage: category.percentage,
				});
			}
		});

		// Positive insights
		if (summary.financialHealth === "healthy" && balance > 0) {
			insights.push({
				user_id: userId,
				budget_id: summary.budget.id,
				insight_type: "achievement",
				title: "Great Job!",
				description: `You have ₹${balance.toLocaleString()} left this month. Consider putting this towards your savings goals.`,
				value: balance,
				percentage:
					summary.budget.total_income > 0
						? (balance / summary.budget.total_income) * 100
						: 0,
			});
		}

		// Add savings goal progress insight if there's an active goal
		const activeSavingsGoal = await getActiveSavingsGoal(userId);
		if (activeSavingsGoal && balance > 0) {
			const progressPercentage = Math.min(
				100,
				(balance / activeSavingsGoal.target_amount) * 100,
			);
			insights.push({
				user_id: userId,
				budget_id: summary.budget.id,
				insight_type: "suggestion",
				title: "Savings Goal Progress",
				description: `Your current surplus of ₹${balance.toLocaleString()} is ${progressPercentage.toFixed(1)}% of your savings goal target. You're making great progress towards ₹${activeSavingsGoal.target_amount.toLocaleString()}!`,
				value: balance,
				percentage: progressPercentage,
			});
		}

		// Save insights to database
		if (insights.length > 0) {
			const { data, error } = await supabase
				.from("insights")
				.insert(insights)
				.select();

			if (error) {
				throw error;
			}
			return data || [];
		}

		return [];
	} catch (error) {
		console.error("Error generating financial insights:", error);
		return [];
	}
}

// =====================================================
// SAVINGS GOALS FUNCTIONS
// =====================================================

export interface CreateSavingsGoalInput {
	target_amount: number;
	target_date: string;
	title?: string;
	description?: string;
}

export interface UpdateSavingsGoalInput {
	target_amount?: number;
	target_date?: string;
	title?: string;
	description?: string;
}

// Create a new savings goal
export async function createSavingsGoal(
	userId: string,
	input: CreateSavingsGoalInput,
): Promise<import("./supabase").SavingsGoal | null> {
	try {
		console.log("Creating savings goal:", { userId, input });

		const { data, error } = await supabase
			.from("savings_goals")
			.insert({
				user_id: userId,
				target_amount: input.target_amount,
				target_date: input.target_date,
				title: input.title || "My Savings Goal",
				description: input.description,
			})
			.select()
			.single();

		if (error) {
			console.error("Supabase error creating savings goal:", error);
			throw error;
		}

		console.log("Savings goal created successfully:", data);
		return data;
	} catch (error) {
		console.error("Error creating savings goal:", error);
		return null;
	}
}

// Get all savings goals for a user
export async function getUserSavingsGoals(
	userId: string,
): Promise<import("./supabase").SavingsGoal[]> {
	try {
		const { data, error } = await supabase
			.from("savings_goals")
			.select("*")
			.eq("user_id", userId)
			.order("created_at", { ascending: false });

		if (error) {
			throw error;
		}
		return data || [];
	} catch (error) {
		console.error("Error fetching savings goals:", error);
		return [];
	}
}

// Get active savings goal (latest one)
export async function getActiveSavingsGoal(
	userId: string,
): Promise<import("./supabase").SavingsGoal | null> {
	try {
		console.log("Fetching active savings goal for user:", userId);

		const { data, error } = await supabase
			.from("savings_goals")
			.select("*")
			.eq("user_id", userId)
			.gte("target_date", new Date().toISOString().split("T")[0]) // Only future goals
			.order("created_at", { ascending: false })
			.limit(1)
			.single();

		if (error && error.code !== "PGRST116") {
			console.error("Supabase error fetching savings goal:", error);
			throw error;
		}

		return data || null;
	} catch (error) {
		console.error("Error fetching active savings goal:", error);
		return null;
	}
}

// Update a savings goal
export async function updateSavingsGoal(
	userId: string,
	goalId: string,
	input: UpdateSavingsGoalInput,
): Promise<import("./supabase").SavingsGoal | null> {
	try {
		const { data, error } = await supabase
			.from("savings_goals")
			.update(input)
			.eq("id", goalId)
			.eq("user_id", userId)
			.select()
			.single();

		if (error) {
			throw error;
		}
		return data;
	} catch (error) {
		console.error("Error updating savings goal:", error);
		return null;
	}
}

// Delete a savings goal
export async function deleteSavingsGoal(
	userId: string,
	goalId: string,
): Promise<boolean> {
	try {
		const { error } = await supabase
			.from("savings_goals")
			.delete()
			.eq("id", goalId)
			.eq("user_id", userId);

		if (error) {
			throw error;
		}
		return true;
	} catch (error) {
		console.error("Error deleting savings goal:", error);
		return false;
	}
}
