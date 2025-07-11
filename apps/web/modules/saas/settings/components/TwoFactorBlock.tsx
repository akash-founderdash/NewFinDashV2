"use client";
import { SettingsItem } from "@saas/shared/components/SettingsItem";
import { ShieldCheckIcon } from "lucide-react";
import { useTranslations } from "next-intl";

export function TwoFactorBlock() {
	const t = useTranslations();

	return (
		<SettingsItem
			title={t("settings.account.security.twoFactor.title")}
			description={t("settings.account.security.twoFactor.description")}
		>
			<div className="flex items-start flex-col gap-4">
				<div className="flex items-center gap-1.5">
					<ShieldCheckIcon className="size-6 text-gray-400" />
					<p className="text-sm text-muted-foreground">
						Two-factor authentication is not available with Supabase Auth
					</p>
				</div>
			</div>
		</SettingsItem>
	);
}
