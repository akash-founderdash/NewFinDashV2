"use client";

import { config } from "@repo/config";
import { Button } from "@ui/components/button";
import { parseAsString, useQueryState } from "nuqs";
import { supabase } from "../../../../lib/supabase";
import { oAuthProviders } from "../constants/oauth-providers";

export function SocialSigninButton({
	provider,
	className,
}: {
	provider: keyof typeof oAuthProviders;
	className?: string;
}) {
	const [invitationId] = useQueryState("invitationId", parseAsString);
	const providerData = oAuthProviders[provider];

	const redirectPath = invitationId
		? `/app/organization-invitation/${invitationId}`
		: config.auth.redirectAfterSignIn;

	const onSignin = async () => {
		try {
			const callbackURL = new URL(redirectPath, window.location.origin);
			
			await supabase.auth.signInWithOAuth({
				provider: provider as any, // Cast to any since Supabase types might differ
				options: {
					redirectTo: callbackURL.toString(),
				},
			});
		} catch (error) {
			console.error("OAuth sign-in error:", error);
		}
	};

	return (
		<Button
			onClick={() => onSignin()}
			variant="light"
			type="button"
			className={className}
		>
			{providerData.icon && (
				<i className="mr-2 text-primary">
					<providerData.icon className="size-4" />
				</i>
			)}
			{providerData.name}
		</Button>
	);
}
