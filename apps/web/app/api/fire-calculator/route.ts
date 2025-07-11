import { NextRequest, NextResponse } from "next/server";
import { FIRE_CONSTANTS } from "../../../lib/constants/fire";
import { supabase } from "../../../lib/supabase";
import { FirePlan } from "../../../lib/types/fire";
import { calculateFIRE } from "../../../lib/utils/fireCalculations";

export async function GET(request: NextRequest) {
	try {
		const { searchParams } = new URL(request.url);
		const userId = searchParams.get("user_id");

		if (!userId) {
			return NextResponse.json(
				{ error: "User ID is required" },
				{ status: 400 }
			);
		}

		const { data: plans, error } = await supabase
			.from("fire_plans")
			.select("*")
			.eq("user_id", userId)
			.order("created_at", { ascending: false });

		if (error) {
			console.error("Error fetching FIRE plans:", error);
			return NextResponse.json(
				{ error: "Failed to fetch FIRE plans" },
				{ status: 500 }
			);
		}

		return NextResponse.json({ plans });
	} catch (error) {
		console.error("Error in GET /api/fire-calculator:", error);
		return NextResponse.json(
			{ error: "Internal server error" },
			{ status: 500 }
		);
	}
}

export async function POST(request: NextRequest) {
	try {
		const body = await request.json();
		const { userId, ...planData } = body;

		// Validate required fields
		if (!planData.name || !planData.currentAge || !planData.currentNetWorth) {
			return NextResponse.json(
				{ error: "Missing required fields" },
				{ status: 400 }
			);
		}

		// Validate age range
		if (
			planData.currentAge < FIRE_CONSTANTS.MIN_AGE ||
			planData.currentAge > FIRE_CONSTANTS.MAX_AGE
		) {
			return NextResponse.json(
				{ error: "Age must be between 18 and 99" },
				{ status: 400 }
			);
		}

		// Calculate FIRE plan
		const fireResults = calculateFIRE({
			currentAge: planData.currentAge,
			targetRetirementAge: planData.targetAge,
			currentMonthlyExpenses: planData.annualExpenses / 12,
			currentSavings: planData.currentNetWorth,
			monthlyContribution: (planData.annualIncome - planData.annualExpenses) / 12,
			expectedAnnualReturn: planData.expectedReturn,
		});

		// Save to database
		const firePlan: Partial<FirePlan> = {
			user_id: userId,
			name: planData.name,
			current_age: planData.currentAge,
			target_retirement_age: planData.targetAge,
			current_monthly_expenses: planData.annualExpenses / 12,
			current_savings: planData.currentNetWorth,
			monthly_contribution: (planData.annualIncome - planData.annualExpenses) / 12,
			expected_annual_return: planData.expectedReturn,
			required_fire_amount: fireResults.requiredFireAmount,
			years_to_fire: fireResults.yearsToFire,
			projected_retirement_age: fireResults.projectedRetirementAge,
			financial_status: fireResults.financialStatus,
		};

		const { data, error } = await supabase
			.from("fire_plans")
			.insert([firePlan])
			.select()
			.single();

		if (error) {
			console.error("Error saving FIRE plan:", error);
			return NextResponse.json(
				{ error: "Failed to save FIRE plan" },
				{ status: 500 }
			);
		}

		return NextResponse.json({ plan: data });
	} catch (error) {
		console.error("Error in POST /api/fire-calculator:", error);
		return NextResponse.json(
			{ error: "Internal server error" },
			{ status: 500 }
		);
	}
}
