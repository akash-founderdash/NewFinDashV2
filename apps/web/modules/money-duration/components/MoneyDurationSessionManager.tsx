"use client";

import {
    Calendar,
    Clock,
    Copy,
    Download,
    Edit,
    Eye,
    Save,
    Trash2
} from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import type { MoneyDurationSession } from "../../../lib/types/money-duration";
import { Badge } from "../../ui/components/badge";
import { Button } from "../../ui/components/button";
import { Card, CardContent, CardHeader, CardTitle } from "../../ui/components/card";
import { Input } from "../../ui/components/input";
import { Label } from "../../ui/components/label";
import { Separator } from "../../ui/components/separator";

interface MoneyDurationSessionManagerProps {
	sessions: MoneyDurationSession[];
	onSaveSession: (name: string) => void;
	onLoadSession: (session: MoneyDurationSession) => void;
	onDeleteSession: (sessionId: string) => void;
	onExportSession: (sessionId: string) => void;
	isLoading?: boolean;
}

export function MoneyDurationSessionManager({
	sessions,
	onSaveSession,
	onLoadSession,
	onDeleteSession,
	onExportSession,
	isLoading = false
}: MoneyDurationSessionManagerProps) {
	const t = useTranslations("moneyDuration");
	const [sessionName, setSessionName] = useState("");
	const [isEditing, setIsEditing] = useState<string | null>(null);
	const [editName, setEditName] = useState("");

	const handleSaveSession = () => {
		if (sessionName.trim()) {
			onSaveSession(sessionName.trim());
			setSessionName("");
		}
	};

	const handleEditSession = (session: MoneyDurationSession) => {
		setIsEditing(session.id);
		setEditName(session.name);
	};

	const handleSaveEdit = (sessionId: string) => {
		if (editName.trim()) {
			// This would typically call an update function
			// For now, we'll just close the edit mode
			setIsEditing(null);
			setEditName("");
		}
	};

	const handleCancelEdit = () => {
		setIsEditing(null);
		setEditName("");
	};

	const formatDate = (date: Date) => {
		return new Intl.DateTimeFormat("en-IN", {
			year: "numeric",
			month: "short",
			day: "numeric",
			hour: "2-digit",
			minute: "2-digit"
		}).format(date);
	};

	const getSessionStatus = (session: MoneyDurationSession) => {
		if (session.is_infinite) return "success";
		if (session.is_never) return "error";
		if (session.total_years > 10) return "success";
		if (session.total_years > 5) return "warning";
		return "error";
	};

	return (
		<div className="space-y-6">
			{/* Save New Session */}
			<Card>
				<CardHeader>
					<CardTitle className="flex items-center gap-2">
						<Save className="h-5 w-5" />
						{t("sessions.saveNew")}
					</CardTitle>
				</CardHeader>
				<CardContent className="space-y-4">
					<div className="space-y-2">
						<Label htmlFor="sessionName">{t("sessions.name")}</Label>
						<Input
							id="sessionName"
							value={sessionName}
							onChange={(e) => setSessionName(e.target.value)}
							placeholder={t("sessions.namePlaceholder")}
							onKeyPress={(e) => e.key === "Enter" && handleSaveSession()}
						/>
					</div>
					<Button 
						onClick={handleSaveSession} 
						disabled={!sessionName.trim() || isLoading}
						className="w-full"
					>
						{isLoading ? t("sessions.saving") : t("sessions.save")}
					</Button>
				</CardContent>
			</Card>

			{/* Saved Sessions */}
			{sessions.length > 0 && (
				<Card>
					<CardHeader>
						<CardTitle className="flex items-center gap-2">
							<Clock className="h-5 w-5" />
							{t("sessions.saved")} ({sessions.length})
						</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="space-y-4">
							{sessions.map((session) => (
								<div key={session.id} className="border rounded-lg p-4 space-y-3">
									<div className="flex items-start justify-between gap-4">
										<div className="flex-1 space-y-2">
											{isEditing === session.id ? (
												<div className="flex items-center gap-2">
													<Input
														value={editName}
														onChange={(e) => setEditName(e.target.value)}
														className="flex-1"
														onKeyPress={(e) => e.key === "Enter" && handleSaveEdit(session.id)}
													/>
													<Button
														size="sm"
														onClick={() => handleSaveEdit(session.id)}
														disabled={!editName.trim()}
													>
														<Save className="h-4 w-4" />
													</Button>
													<Button
														size="sm"
														variant="outline"
														onClick={handleCancelEdit}
													>
														<Edit className="h-4 w-4" />
													</Button>
												</div>
											) : (
												<div className="flex items-center gap-2">
													<h4 className="font-medium">{session.name}</h4>
													<Badge 
														status={getSessionStatus(session)}
														className="text-xs"
													>
														{session.is_infinite ? "Infinite" : 
														 session.is_never ? "Critical" : 
														 session.total_years > 5 ? "Good" : "Warning"}
													</Badge>
												</div>
											)}
											<div className="flex items-center gap-4 text-sm text-muted-foreground">
												<div className="flex items-center gap-1">
													<Calendar className="h-3 w-3" />
													{formatDate(session.created_at)}
												</div>
												{session.updated_at !== session.created_at && (
													<div className="flex items-center gap-1">
														<Edit className="h-3 w-3" />
														{formatDate(session.updated_at)}
													</div>
												)}
											</div>
										</div>
									</div>

									{/* Session Summary */}
									<div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
										<div>
											<p className="text-muted-foreground">{t("form.currentSavings.label")}</p>
											<p className="font-medium">
												{new Intl.NumberFormat("en-IN", {
													style: "currency",
													currency: "INR",
													minimumFractionDigits: 0
												}).format(session.current_savings)}
											</p>
										</div>
										<div>
											<p className="text-muted-foreground">{t("form.monthlyExpenses.label")}</p>
											<p className="font-medium">
												{new Intl.NumberFormat("en-IN", {
													style: "currency",
													currency: "INR",
													minimumFractionDigits: 0
												}).format(session.monthly_expenses)}
											</p>
										</div>
										<div>
											<p className="text-muted-foreground">{t("results.duration")}</p>
											<p className="font-medium">
												{session.is_infinite ? t("results.infinite") :
												 session.is_never ? t("results.never") :
												 t("results.duration", { 
													 years: session.total_years, 
													 months: session.total_months % 12 
												 })}
											</p>
										</div>
										<div>
											<p className="text-muted-foreground">{t("sessions.status")}</p>
											<Badge 
												status={getSessionStatus(session)}
												className="text-xs"
											>
												{session.is_infinite ? "Infinite" : 
												 session.is_never ? "Critical" : 
												 session.total_years > 5 ? "Good" : "Warning"}
											</Badge>
										</div>
									</div>

									<Separator />

									{/* Actions */}
									<div className="flex flex-wrap gap-2">
										<Button
											size="sm"
											variant="outline"
											onClick={() => onLoadSession(session)}
											className="flex items-center gap-1"
										>
											<Eye className="h-3 w-3" />
											{t("sessions.actions.load")}
										</Button>
										<Button
											size="sm"
											variant="outline"
											onClick={() => handleEditSession(session)}
											className="flex items-center gap-1"
										>
											<Edit className="h-3 w-3" />
											{t("sessions.actions.edit")}
										</Button>
										<Button
											size="sm"
											variant="outline"
											onClick={() => onExportSession(session.id)}
											className="flex items-center gap-1"
										>
											<Download className="h-3 w-3" />
											{t("sessions.actions.export")}
										</Button>
										<Button
											size="sm"
											variant="outline"
											onClick={() => navigator.clipboard.writeText(JSON.stringify(session, null, 2))}
											className="flex items-center gap-1"
										>
											<Copy className="h-3 w-3" />
											{t("sessions.actions.copy")}
										</Button>
										<Button
											size="sm"
											variant="error"
											onClick={() => onDeleteSession(session.id)}
											className="flex items-center gap-1"
										>
											<Trash2 className="h-3 w-3" />
											{t("sessions.actions.delete")}
										</Button>
									</div>
								</div>
							))}
						</div>
					</CardContent>
				</Card>
			)}

			{/* Empty State */}
			{sessions.length === 0 && (
				<Card>
					<CardContent className="text-center py-8">
						<Clock className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
						<h3 className="text-lg font-medium mb-2">{t("sessions.empty.title")}</h3>
						<p className="text-muted-foreground mb-4">{t("sessions.empty.description")}</p>
						<p className="text-sm text-muted-foreground">{t("sessions.empty.hint")}</p>
					</CardContent>
				</Card>
			)}
		</div>
	);
}
