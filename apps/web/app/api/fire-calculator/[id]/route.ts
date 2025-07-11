import { NextRequest, NextResponse } from "next/server";
import { FIRE_CONSTANTS } from "../../../../lib/constants/fire";
import { supabase } from "../../../../lib/supabase";
import { FirePlan } from "../../../../lib/types/fire";
import { calculateFIRE } from "../../../../lib/utils/fireCalculations";

export async function GET(
	request: NextRequest,
	{ params }: { params: Promise<{ id: string }> }
) {
	try {
		const { id } = await params;

		const { data: plan, error } = await supabase
			.from("fire_plans")
			.select("*")
			.eq("id", id)
			.single();

		if (error) {
			if (error.code === "PGRST116") {
				return NextResponse.json(
					{ error: "FIRE plan not found" },
					{ status: 404 }
				);
			}
			console.error("Error fetching FIRE plan:", error);
			return NextResponse.json(
				{ error: "Failed to fetch FIRE plan" },
				{ status: 500 }
			);
		}

		return NextResponse.json({ plan });
	} catch (error) {
		console.error("Error in GET /api/fire-calculator/[id]:", error);
		return NextResponse.json(
			{ error: "Internal server error" },
			{ status: 500 }
		);
	}
}

export async function PUT(
	request: NextRequest,
	{ params }: { params: Promise<{ id: string }> }
) {
	try {
		const { id } = await params;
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

		// Update in database
		const updatedPlan: Partial<FirePlan> = {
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
			.update(updatedPlan)
			.eq("id", id)
			.eq("user_id", userId)
			.select()
			.single();

		if (error) {
			if (error.code === "PGRST116") {
				return NextResponse.json(
					{ error: "FIRE plan not found or access denied" },
					{ status: 404 }
				);
			}
			console.error("Error updating FIRE plan:", error);
			return NextResponse.json(
				{ error: "Failed to update FIRE plan" },
				{ status: 500 }
			);
		}

		return NextResponse.json({ plan: data });
	} catch (error) {
		console.error("Error in PUT /api/fire-calculator/[id]:", error);
		return NextResponse.json(
			{ error: "Internal server error" },
			{ status: 500 }
		);
	}
}

export async function DELETE(
	request: NextRequest,
	{ params }: { params: Promise<{ id: string }> }
) {
	try {
		const { id } = await params;
		const { searchParams } = new URL(request.url);
		const userId = searchParams.get("user_id");

		if (!userId) {
			return NextResponse.json(
				{ error: "User ID is required" },
				{ status: 400 }
			);
		}

		const { error } = await supabase
			.from("fire_plans")
			.delete()
			.eq("id", id)
			.eq("user_id", userId);

		if (error) {
			console.error("Error deleting FIRE plan:", error);
			return NextResponse.json(
				{ error: "Failed to delete FIRE plan" },
				{ status: 500 }
			);
		}

		return NextResponse.json({ success: true });
	} catch (error) {
		console.error("Error in DELETE /api/fire-calculator/[id]:", error);
		return NextResponse.json(
			{ error: "Internal server error" },
			{ status: 500 }
		);
	}
}
