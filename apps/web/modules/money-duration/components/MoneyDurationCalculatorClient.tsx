"use client";

import { useAuth } from "../../../lib/auth/auth-provider";
import { MoneyDurationCalculator } from "./MoneyDurationCalculator";

export function MoneyDurationCalculatorClient() {
	const { user, isAuthenticated } = useAuth();
	const isGuest = !isAuthenticated;

	return (
		<MoneyDurationCalculator
			isGuest={isGuest}
			sessions={[]}
		/>
	);
}
