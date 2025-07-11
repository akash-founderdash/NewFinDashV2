import { NextRequest, NextResponse } from "next/server";
import { FIRE_CONSTANTS } from "../../../../lib/constants/fire";
import { supabase } from "../../../../lib/supabase";
import { GuestFireCalculation } from "../../../../lib/types/fire";
import { calculateFIRE } from "../../../../lib/utils/fireCalculations";

export async function GET(request: NextRequest) {
	try {
		const { searchParams } = new URL(request.url);
		const sessionId = searchParams.get("session_id");

		if (!sessionId) {
			return NextResponse.json(
				{ error: "Session ID is required" },
				{ status: 400 }
			);
		}

		const { data: calculations, error } = await supabase
			.from("guest_fire_calculations")
			.select("*")
			.eq("session_id", sessionId)
			.order("created_at", { ascending: false });

		if (error) {
			console.error("Error fetching guest calculations:", error);
			return NextResponse.json(
				{ error: "Failed to fetch calculations" },
				{ status: 500 }
			);
		}

		return NextResponse.json({ calculations });
	} catch (error) {
		console.error("Error in GET /api/fire-calculator/guest:", error);
		return NextResponse.json(
			{ error: "Internal server error" },
			{ status: 500 }
		);
	}
}

export async function POST(request: NextRequest) {
	try {
		const body = await request.json();
		const { sessionId, ...calculationData } = body;

		// Validate required fields
		if (!sessionId || !calculationData.currentAge || calculationData.currentNetWorth === undefined) {
			return NextResponse.json(
				{ error: "Missing required fields" },
				{ status: 400 }
			);
		}

		// Validate age range
		if (
			calculationData.currentAge < FIRE_CONSTANTS.MIN_AGE ||
			calculationData.currentAge > FIRE_CONSTANTS.MAX_AGE
		) {
			return NextResponse.json(
				{ error: "Age must be between 18 and 99" },
				{ status: 400 }
			);
		}

		// Calculate FIRE plan
		const fireResults = calculateFIRE({
			currentAge: calculationData.currentAge,
			targetRetirementAge: calculationData.targetAge,
			currentMonthlyExpenses: calculationData.annualExpenses / 12,
			currentSavings: calculationData.currentNetWorth,
			monthlyContribution: (calculationData.annualIncome - calculationData.annualExpenses) / 12,
			expectedAnnualReturn: calculationData.expectedReturn,
		});

		// Save to database
		const guestCalculation: Partial<GuestFireCalculation> = {
			session_id: sessionId,
			current_age: calculationData.currentAge,
			target_retirement_age: calculationData.targetAge,
			current_monthly_expenses: calculationData.annualExpenses / 12,
			current_savings: calculationData.currentNetWorth,
			monthly_contribution: (calculationData.annualIncome - calculationData.annualExpenses) / 12,
			expected_annual_return: calculationData.expectedReturn,
			required_fire_amount: fireResults.requiredFireAmount,
			years_to_fire: fireResults.yearsToFire,
			projected_retirement_age: fireResults.projectedRetirementAge,
			financial_status: fireResults.financialStatus,
		};

		const { data, error } = await supabase
			.from("guest_fire_calculations")
			.insert([guestCalculation])
			.select()
			.single();

		if (error) {
			console.error("Error saving guest calculation:", error);
			return NextResponse.json(
				{ error: "Failed to save calculation" },
				{ status: 500 }
			);
		}

		return NextResponse.json({ calculation: data });
	} catch (error) {
		console.error("Error in POST /api/fire-calculator/guest:", error);
		return NextResponse.json(
			{ error: "Internal server error" },
			{ status: 500 }
		);
	}
}
