interface CalculatorInputs {
	monthlyIncome: number;
	monthlyExpenses: number;
	currentSavings: number;
	purchaseAmount: number;
}

export interface AffordabilityResult {
	result: "yes" | "savings" | "no";
	note: string;
	emoji: string;
}

export function calculateAffordability({
	monthlyIncome,
	monthlyExpenses,
	currentSavings,
	purchaseAmount,
}: CalculatorInputs): AffordabilityResult {
	const monthlyBuffer = monthlyIncome - monthlyExpenses;

	// Can afford with monthly income
	if (monthlyBuffer >= purchaseAmount) {
		return {
			result: "yes",
			note: `You can comfortably afford this purchase with your monthly surplus of ₹${monthlyBuffer.toLocaleString()}.`,
			emoji: "✅",
		};
	}

	// Can afford using savings
	if (currentSavings >= purchaseAmount) {
		const remainingSavings = currentSavings - purchaseAmount;
		const monthsToReplenish = Math.ceil(
			purchaseAmount / Math.max(monthlyBuffer, 1),
		);

		return {
			result: "savings",
			note: `You can use your savings. You'll have ₹${remainingSavings.toLocaleString()} left and can replenish in ~${monthsToReplenish} months.`,
			emoji: "⚠️",
		};
	}

	// Cannot afford
	const shortfall = purchaseAmount - currentSavings;
	const monthsToSave = Math.ceil(shortfall / Math.max(monthlyBuffer, 1));

	return {
		result: "no",
		note: `Not recommended. You need ₹${shortfall.toLocaleString()} more. Consider saving for ${monthsToSave} months first.`,
		emoji: "❌",
	};
}
