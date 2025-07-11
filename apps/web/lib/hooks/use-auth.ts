"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { toast } from "sonner";
import { useAuth as useAuthContext } from "../auth/auth-provider";

export function useRequireAuth() {
	const router = useRouter();
	const { user, isLoading, isAuthenticated } = useAuthContext();

	useEffect(() => {
		if (!isLoading && !isAuthenticated) {
			toast.error("Please log in to access the Budget Analyzer");
			router.push("/en/auth/login?redirect=/budget-analyzer");
		}
	}, [isAuthenticated, isLoading, router]);

	return {
		user,
		isLoading,
		isAuthenticated,
	};
}

export function useAuth() {
	return useAuthContext();
}
