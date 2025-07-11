"use client";

import { Badge } from "@ui/components/badge";
import { Button } from "@ui/components/button";
import { Card, CardContent, CardHeader, CardTitle } from "@ui/components/card";
import {
    Calendar,
    FileText,
    IndianRupee,
    Plus,
    Trash2
} from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { type FinancialStatus, type FirePlan } from "../../../lib/types/fire";
import { formatCurrency } from "../../../lib/utils/fireCalculations";
import { FIREStatusIndicator } from "./FIREStatusIndicator";

interface FIREPlansListProps {
	plans: FirePlan[];
	currentPlanId?: string;
	onSelectPlan: (plan: FirePlan) => void;
	onDeletePlan: (id: string) => Promise<void>;
	onCreateNew: () => void;
	isLoading?: boolean;
	className?: string;
}

export function FIREPlansList({
	plans,
	currentPlanId,
	onSelectPlan,
	onDeletePlan,
	onCreateNew,
	isLoading = false,
	className = ""
}: FIREPlansListProps) {
	const t = useTranslations("fire");
	const [deletingId, setDeletingId] = useState<string | null>(null);

	const handleDelete = async (id: string) => {
		setDeletingId(id);
		try {
			await onDeletePlan(id);
		} catch (error) {
			console.error("Failed to delete plan:", error);
		} finally {
			setDeletingId(null);
		}
	};

	const formatDate = (date: Date) => {
		return new Intl.DateTimeFormat("en-US", {
			year: "numeric",
			month: "short",
			day: "numeric"
		}).format(new Date(date));
	};

	if (isLoading) {
		return (
			<Card className={className}>
				<CardHeader>
					<CardTitle className="flex items-center gap-2">
						<FileText className="h-5 w-5 text-blue-600" />
						{t("plans.title")}
					</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="space-y-4">
						{[...Array(3)].map((_, i) => (
							<div key={i} className="animate-pulse">
								<div className="h-20 bg-gray-200 rounded-lg" />
							</div>
						))}
					</div>
				</CardContent>
			</Card>
		);
	}

	return (
		<Card className={className}>
			<CardHeader>
				<div className="flex items-center justify-between">
					<CardTitle className="flex items-center gap-2">
						<FileText className="h-5 w-5 text-blue-600" />
						{t("plans.title")}
					</CardTitle>
					<Button
						onClick={onCreateNew}
						variant="outline"
						size="sm"
						className="flex items-center gap-2"
					>
						<Plus className="h-4 w-4" />
						{t("plans.new")}
					</Button>
				</div>
			</CardHeader>
			<CardContent>
				{plans.length === 0 ? (
					<div className="text-center py-8">
						<FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
						<p className="text-muted-foreground mb-4">
							No FIRE plans yet. Create your first plan to get started.
						</p>
						<Button onClick={onCreateNew} className="bg-gradient-to-r from-emerald-600 to-green-600">
							<Plus className="h-4 w-4 mr-2" />
							Create First Plan
						</Button>
					</div>
				) : (
					<div className="space-y-4">
						{plans.map((plan) => (
							<div
								key={plan.id}
								className={`border rounded-lg p-4 transition-all cursor-pointer hover:shadow-md ${
									currentPlanId === plan.id 
										? "ring-2 ring-emerald-500 bg-emerald-50" 
										: "hover:bg-gray-50"
								}`}
								onClick={() => onSelectPlan(plan)}
							>
								<div className="flex items-start justify-between mb-3">
									<div>
										<h4 className="font-semibold text-lg">
											{plan.name || t("plans.unnamed")}
										</h4>									<p className="text-sm text-muted-foreground">
										Created {formatDate(plan.created_at)}
									</p>
									</div>
									<div className="flex items-center gap-2">
										{currentPlanId === plan.id && (
											<Badge status="success">Active</Badge>
										)}
										<Button
											type="button"
											variant="ghost"
											size="sm"
											onClick={(e) => {
												e.stopPropagation();
												handleDelete(plan.id);
											}}
											disabled={deletingId === plan.id}
											className="text-red-600 hover:text-red-700 hover:bg-red-50"
										>
											<Trash2 className="h-4 w-4" />
										</Button>
									</div>
								</div>

								<div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-3">
									<div className="flex items-center gap-2">
										<IndianRupee className="h-4 w-4 text-emerald-600" />
										<div>
											<p className="text-xs text-muted-foreground">FIRE Amount</p>
											<p className="font-semibold">
												{formatCurrency(plan.required_fire_amount)}
											</p>
										</div>
									</div>
									<div className="flex items-center gap-2">
										<Calendar className="h-4 w-4 text-blue-600" />
										<div>
											<p className="text-xs text-muted-foreground">Years to FIRE</p>
											<p className="font-semibold">
												{plan.years_to_fire.toFixed(1)} years
											</p>
										</div>
									</div>
									<div className="flex items-center gap-2">
										<div>
											<p className="text-xs text-muted-foreground">Retirement Age</p>
											<p className="font-semibold">
												{Math.round(plan.projected_retirement_age)}
											</p>
										</div>
									</div>
								</div>

								<FIREStatusIndicator
									status={plan.financial_status as FinancialStatus}
									yearsToFire={plan.years_to_fire}
									projectedAge={plan.projected_retirement_age}
									size="sm"
									showText={false}
								/>
							</div>
						))}
					</div>
				)}
			</CardContent>
		</Card>
	);
}
