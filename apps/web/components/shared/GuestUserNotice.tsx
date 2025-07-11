"use client";

import { Button } from "@ui/components/button";
import { CheckCircle, Info } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";

interface GuestUserNoticeProps {
	variant?: "subtle" | "prominent";
	className?: string;
	translationNamespace?: string;
}

export default function GuestUserNotice({ 
	variant = "subtle", 
	className = "",
	translationNamespace = "guest"
}: GuestUserNoticeProps) {
	const t = useTranslations(translationNamespace);
	const router = useRouter();

	if (variant === "subtle") {
		return (
			<div className={`bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4 ${className}`}>
				<div className="flex items-start gap-3">
					<Info className="w-5 h-5 text-blue-600 dark:text-blue-400 mt-0.5 flex-shrink-0" />
					<div className="flex-1">
						<p className="text-sm text-blue-800 dark:text-blue-200 mb-3">
							{t("savePrompt")} {t("loginPrompt")}
						</p>
						<div className="flex gap-2">
							<Button
								onClick={() => router.push('/auth/login')}
								size="sm"
								variant="outline"
								className="text-blue-700 border-blue-300 hover:bg-blue-100 dark:text-blue-300 dark:border-blue-600 dark:hover:bg-blue-800"
							>
								{t("signIn")}
							</Button>
							<Button
								onClick={() => router.push('/auth/signup')}
								size="sm"
								className="bg-blue-600 hover:bg-blue-700 text-white"
							>
								{t("signUp")}
							</Button>
						</div>
					</div>
				</div>
			</div>
		);
	}

	// Prominent variant for result cards
	return (
		<div className={`bg-white/20 backdrop-blur-sm rounded-xl p-6 border border-white/30 ${className}`}>
			<div className="flex items-center justify-center gap-3 mb-3">
				<CheckCircle className="w-5 h-5 text-white" />
				<h4 className="text-lg font-semibold text-white">
					{t("savePrompt")}
				</h4>
			</div>
			<p className="text-white/90 text-sm leading-relaxed mb-4">
				{t("loginPrompt")}
			</p>
			<div className="flex gap-2 justify-center">
				<Button
					onClick={() => router.push('/auth/login')}
					className="bg-white text-gray-900 hover:bg-gray-100 font-medium transition-all duration-300"
					size="sm"
				>
					{t("signIn")}
				</Button>
				<Button
					onClick={() => router.push('/auth/signup')}
					className="bg-white/20 text-white border border-white/30 hover:bg-white/30 font-medium transition-all duration-300"
					size="sm"
					variant="outline"
				>
					{t("signUp")}
				</Button>
			</div>
		</div>
	);
}
