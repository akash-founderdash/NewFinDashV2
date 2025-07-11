import { createClient } from "@supabase/supabase-js";
import { type NextRequest, NextResponse } from "next/server";

// Default categories data
const DEFAULT_CATEGORIES = [
	// Income categories
	{ name: "Salary", type: "income", icon: "Wallet", color: "#10B981" },
	{ name: "Freelance", type: "income", icon: "Briefcase", color: "#059669" },
	{ name: "Business", type: "income", icon: "Building2", color: "#047857" },
	{
		name: "Investments",
		type: "income",
		icon: "TrendingUp",
		color: "#065F46",
	},
	{ name: "Other Income", type: "income", icon: "Plus", color: "#064E3B" },

	// Expense categories
	{
		name: "Food & Dining",
		type: "expense",
		icon: "UtensilsCrossed",
		color: "#EF4444",
	},
	{ name: "Transportation", type: "expense", icon: "Car", color: "#DC2626" },
	{ name: "Housing", type: "expense", icon: "Home", color: "#B91C1C" },
	{ name: "Utilities", type: "expense", icon: "Zap", color: "#991B1B" },
	{ name: "Healthcare", type: "expense", icon: "Heart", color: "#7F1D1D" },
	{
		name: "Shopping",
		type: "expense",
		icon: "ShoppingBag",
		color: "#F97316",
	},
	{
		name: "Entertainment",
		type: "expense",
		icon: "Gamepad2",
		color: "#EA580C",
	},
	{ name: "Education", type: "expense", icon: "BookOpen", color: "#C2410C" },
	{ name: "Insurance", type: "expense", icon: "Shield", color: "#9A3412" },
	{ name: "Savings", type: "expense", icon: "PiggyBank", color: "#7C2D12" },
	{
		name: "Debt Payments",
		type: "expense",
		icon: "CreditCard",
		color: "#451A03",
	},
	{
		name: "Other Expenses",
		type: "expense",
		icon: "Minus",
		color: "#292524",
	},
];

export async function POST(_request: NextRequest) {
	try {
		const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
		const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

		if (!supabaseUrl || !supabaseKey) {
			return NextResponse.json(
				{ error: "Missing Supabase environment variables" },
				{ status: 500 },
			);
		}

		const supabase = createClient(supabaseUrl, supabaseKey);

		console.log("🚀 Starting Budget Analyzer migration...");

		// Step 1: Check if categories already exist
		const { data: existingCategories, error: categoriesCheckError } =
			await supabase.from("categories").select("name").limit(1);

		if (
			!categoriesCheckError &&
			existingCategories &&
			existingCategories.length > 0
		) {
			return NextResponse.json({
				success: true,
				message: "Migration already completed - tables and data exist",
				alreadyMigrated: true,
			});
		}

		// Step 2: Insert default categories (this will create the table if it doesn't exist via Supabase dashboard)
		console.log("📝 Inserting default categories...");

		const { data: insertedCategories, error: insertError } = await supabase
			.from("categories")
			.insert(DEFAULT_CATEGORIES)
			.select();

		if (insertError) {
			console.error("Categories insert error:", insertError);
			return NextResponse.json(
				{
					success: false,
					error: "Failed to insert categories. Please ensure tables are created in Supabase dashboard first.",
					details: insertError.message,
					instruction:
						"Go to your Supabase dashboard → SQL Editor and run the budget-analyzer-migration.sql file",
				},
				{ status: 500 },
			);
		}

		console.log("✅ Categories inserted successfully");

		// Step 3: Verify the migration
		const verification = await verifyMigration(supabase);

		return NextResponse.json({
			success: true,
			message: "Categories migration completed successfully",
			categoriesInserted: insertedCategories?.length || 0,
			verification,
		});
	} catch (error: any) {
		console.error("Migration error:", error);
		return NextResponse.json(
			{ error: `Migration failed: ${error.message}` },
			{ status: 500 },
		);
	}
}

async function verifyMigration(supabase: any) {
	const expectedTables = ["categories", "budgets", "expenses", "insights"];
	const results: any = {
		tables: {},
		categories: [],
	};

	for (const tableName of expectedTables) {
		try {
			const { data, error } = await supabase
				.from(tableName)
				.select("*")
				.limit(1);

			results.tables[tableName] = !error;

			if (tableName === "categories" && !error) {
				const { data: categories } = await supabase
					.from("categories")
					.select("name, type")
					.limit(10);

				results.categories = categories || [];
			}
		} catch (err) {
			results.tables[tableName] = false;
		}
	}

	return results;
}

// GET endpoint to check migration status
export async function GET() {
	try {
		const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
		const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

		if (!supabaseUrl || !supabaseKey) {
			return NextResponse.json(
				{ error: "Missing Supabase environment variables" },
				{ status: 500 },
			);
		}

		const supabase = createClient(supabaseUrl, supabaseKey);
		const verification = await verifyMigration(supabase);

		const tablesExist = Object.values(verification.tables).every(
			(exists) => exists,
		);
		const hasCategories = verification.categories.length > 0;

		return NextResponse.json({
			migrated: tablesExist && hasCategories,
			tablesStatus: verification.tables,
			categoriesCount: verification.categories.length,
			hasCategories,
			categories: verification.categories.slice(0, 5), // Show first 5 categories
			instruction: !tablesExist
				? "Run budget-analyzer-migration.sql in Supabase dashboard first"
				: undefined,
		});
	} catch (error: any) {
		return NextResponse.json(
			{ error: `Status check failed: ${error.message}` },
			{ status: 500 },
		);
	}
}
