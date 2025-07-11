"use client";

import { Badge } from "@ui/components/badge";
import { cn } from "@ui/lib";
import {
    AlertTriangle,
    CheckCircle,
    Clock,
    Target,
    XCircle
} from "lucide-react";
import { useTranslations } from "next-intl";
import { type FinancialStatus } from "../../../lib/types/fire";

interface FIREStatusIndicatorProps {
	status: FinancialStatus;
	yearsToFire: number;
	projectedAge: number;
	size?: "sm" | "md" | "lg";
	showText?: boolean;
	className?: string;
}

export function FIREStatusIndicator({
	status,
	yearsToFire,
	projectedAge,
	size = "md",
	showText = true,
	className
}: FIREStatusIndicatorProps) {
	const t = useTranslations("fire");

	const getStatusIcon = () => {
		const iconSizes = {
			sm: "h-3 w-3",
			md: "h-4 w-4", 
			lg: "h-5 w-5"
		};
		
		const iconSize = iconSizes[size];

		switch (status) {
			case "ahead":
				return <CheckCircle className={cn(iconSize, "text-blue-500")} />;
			case "on_track":
				return <Target className={cn(iconSize, "text-emerald-500")} />;
			case "behind":
				return <Clock className={cn(iconSize, "text-amber-500")} />;
			case "unrealistic":
				return <XCircle className={cn(iconSize, "text-red-500")} />;
			default:
				return <AlertTriangle className={cn(iconSize, "text-gray-500")} />;
		}
	};

	const getStatusBadgeStatus = () => {
		switch (status) {
			case "ahead":
				return "info" as const;
			case "on_track":
				return "success" as const;
			case "behind":
				return "warning" as const;
			case "unrealistic":
				return "error" as const;
			default:
				return "info" as const;
		}
	};

	const getStatusDescription = () => {
		switch (status) {
			case "ahead":
				return `Ahead by ${Math.abs(yearsToFire - (projectedAge - 65)).toFixed(1)} years`;
			case "on_track":
				return `On track to retire at ${Math.round(projectedAge)}`;
			case "behind":
				return `${yearsToFire.toFixed(1)} years until FIRE`;
			case "unrealistic":
				return "Goal may need adjustment";
			default:
				return "Status unknown";
		}
	};

	const containerSizes = {
		sm: "text-xs",
		md: "text-sm",
		lg: "text-base"
	};

	return (
		<div className={cn("flex items-center gap-2", containerSizes[size], className)}>
			{getStatusIcon()}
			<Badge status={getStatusBadgeStatus()}>
				{t(`status.${status}`)}
			</Badge>
			{showText && (
				<span className="text-muted-foreground">
					{getStatusDescription()}
				</span>
			)}
		</div>
	);
}
