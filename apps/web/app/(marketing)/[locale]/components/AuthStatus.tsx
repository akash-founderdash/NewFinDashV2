"use client";

import { useAuth } from "../../../../lib/hooks/use-auth";

export function AuthStatus() {
	const { user, isLoading, isAuthenticated } = useAuth();

	if (isLoading) {
		return (
			<div className="text-sm text-gray-600 dark:text-gray-400">
				Loading auth status...
			</div>
		);
	}

	if (isAuthenticated && user) {
		return (
			<div className="text-sm text-green-600 dark:text-green-400">
				✅ Signed in as: {user.email}
			</div>
		);
	}

	return (
		<div className="text-sm text-gray-600 dark:text-gray-400">
			Not signed in
		</div>
	);
}
