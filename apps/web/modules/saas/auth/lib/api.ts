import { config } from "@repo/config";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "../../../../lib/supabase";

export const sessionQueryKey = ["user", "session"] as const;

export const useSessionQuery = () => {
	return useQuery({
		queryKey: sessionQueryKey,
		queryFn: async () => {
			const { data: { session }, error } = await supabase.auth.getSession();

			if (error) {
				throw new Error(error.message || "Failed to fetch session");
			}

			return { session, user: session?.user || null };
		},
		staleTime: Number.POSITIVE_INFINITY,
		refetchOnWindowFocus: false,
		retry: false,
		enabled: config.ui.saas.enabled,
	});
};

// User accounts and passkeys are specific to Better Auth - we'll disable these for now
export const userAccountQueryKey = ["user", "accounts"] as const;
export const useUserAccountsQuery = () => {
	return useQuery({
		queryKey: userAccountQueryKey,
		queryFn: async () => {
			// For Supabase, we don't have the same concept of "accounts" as Better Auth
			// This could be implemented differently if needed
			return [];
		},
		enabled: false, // Disabled since it's not applicable to Supabase
	});
};

export const userPasskeyQueryKey = ["user", "passkeys"] as const;
export const useUserPasskeysQuery = () => {
	return useQuery({
		queryKey: userPasskeyQueryKey,
		queryFn: async () => {
			// Passkeys are not supported in Supabase out of the box
			// This would need a custom implementation
			return [];
		},
		enabled: false, // Disabled since it's not applicable to Supabase
	});
};
