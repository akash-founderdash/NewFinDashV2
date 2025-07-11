"use client";

import { Badge } from "@ui/components/badge";
import { Button } from "@ui/components/button";
import { Card, CardContent, CardHeader, CardTitle } from "@ui/components/card";
import {
	AlertTriangle,
	CheckCircle,
	Database,
	Loader2,
	Play,
	XCircle,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

interface MigrationStatus {
	migrated: boolean;
	tablesStatus: Record<string, boolean>;
	categoriesCount: number;
	hasCategories: boolean;
	categories: Array<{ name: string; type: string }>;
	instruction?: string;
}

export default function MigrationDashboard() {
	const [status, setStatus] = useState<MigrationStatus | null>(null);
	const [loading, setLoading] = useState(false);
	const [checking, setChecking] = useState(true);

	// Check migration status on component mount
	useEffect(() => {
		checkMigrationStatus();
	}, []);

	const checkMigrationStatus = async () => {
		try {
			setChecking(true);
			const response = await fetch("/api/migrate");
			const data = await response.json();

			if (response.ok) {
				setStatus(data);
			} else {
				toast.error(`Failed to check migration status: ${data.error}`);
			}
		} catch (error) {
			toast.error("Error checking migration status");
			console.error("Status check error:", error);
		} finally {
			setChecking(false);
		}
	};

	const runMigration = async () => {
		try {
			setLoading(true);
			toast.info("Running migration...", { duration: 2000 });

			const response = await fetch("/api/migrate", {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
			});

			const data = await response.json();

			if (response.ok) {
				toast.success(data.message);
				// Refresh status after successful migration
				await checkMigrationStatus();
			} else {
				toast.error(`Migration failed: ${data.error}`);

				if (data.instruction) {
					toast.info(data.instruction, { duration: 8000 });
				}
			}
		} catch (error) {
			toast.error("Error running migration");
			console.error("Migration error:", error);
		} finally {
			setLoading(false);
		}
	};

	if (checking) {
		return (
			<div className="flex items-center justify-center p-8">
				<Loader2 className="h-8 w-8 animate-spin" />
				<span className="ml-2">Checking migration status...</span>
			</div>
		);
	}

	if (!status) {
		return (
			<div className="flex items-center justify-center p-8">
				<AlertTriangle className="h-8 w-8 text-amber-500" />
				<span className="ml-2">Failed to load migration status</span>
			</div>
		);
	}

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold">Database Migration</h1>
					<p className="text-muted-foreground">
						Setup the Budget Analyzer database tables and default
						data
					</p>
				</div>
				<Button
					onClick={checkMigrationStatus}
					variant="outline"
					size="sm"
				>
					Refresh Status
				</Button>
			</div>

			{/* Overall Status */}
			<Card>
				<CardHeader>
					<CardTitle className="flex items-center gap-2">
						<Database className="h-5 w-5" />
						Migration Status
					</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="flex items-center gap-2 mb-4">
						{status.migrated ? (
							<>
								<CheckCircle className="h-5 w-5 text-green-500" />
								<span className="font-medium text-green-700">
									Migration Complete
								</span>
								<Badge status="success">Ready to use</Badge>
							</>
						) : (
							<>
								<XCircle className="h-5 w-5 text-red-500" />
								<span className="font-medium text-red-700">
									Migration Required
								</span>
								<Badge status="error">
									Setup needed
								</Badge>
							</>
						)}
					</div>

					{status.instruction && (
						<div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-4">
							<div className="flex items-start gap-2">
								<AlertTriangle className="h-5 w-5 text-amber-500 mt-0.5" />
								<div>
									<p className="font-medium text-amber-800">
										Setup Required
									</p>
									<p className="text-amber-700 text-sm mt-1">
										{status.instruction}
									</p>
								</div>
							</div>
						</div>
					)}

					<div className="grid grid-cols-2 gap-4">
						<div>
							<p className="text-sm font-medium mb-2">
								Database Tables
							</p>
							<div className="space-y-1">
								{Object.entries(status.tablesStatus).map(
									([table, exists]) => (
										<div
											key={table}
											className="flex items-center gap-2 text-sm"
										>
											{exists ? (
												<CheckCircle className="h-4 w-4 text-green-500" />
											) : (
												<XCircle className="h-4 w-4 text-red-500" />
											)}
											<span
												className={
													exists
														? "text-green-700"
														: "text-red-700"
												}
											>
												{table}
											</span>
										</div>
									),
								)}
							</div>
						</div>

						<div>
							<p className="text-sm font-medium mb-2">
								Default Categories
							</p>
							<div className="space-y-1">
								<div className="flex items-center gap-2 text-sm">
									{status.hasCategories ? (
										<CheckCircle className="h-4 w-4 text-green-500" />
									) : (
										<XCircle className="h-4 w-4 text-red-500" />
									)}
									<span
										className={
											status.hasCategories
												? "text-green-700"
												: "text-red-700"
										}
									>
										{status.categoriesCount} categories
										loaded
									</span>
								</div>

								{status.categories.length > 0 && (
									<div className="mt-2">
										<p className="text-xs text-muted-foreground">
											Sample categories:
										</p>
										<div className="text-xs text-muted-foreground">
											{status.categories
												.slice(0, 3)
												.map((cat) => cat.name)
												.join(", ")}
											{status.categories.length > 3 &&
												"..."}
										</div>
									</div>
								)}
							</div>
						</div>
					</div>
				</CardContent>
			</Card>

			{/* Migration Actions */}
			<Card>
				<CardHeader>
					<CardTitle>Actions</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="space-y-4">
						{!status.migrated && (
							<div>
								<p className="text-sm text-muted-foreground mb-3">
									Click the button below to automatically
									insert default categories. Note: Database
									tables must be created first via Supabase
									dashboard.
								</p>
								<Button
									onClick={runMigration}
									disabled={loading}
									size="lg"
									className="w-full sm:w-auto"
								>
									{loading ? (
										<Loader2 className="h-4 w-4 animate-spin mr-2" />
									) : (
										<Play className="h-4 w-4 mr-2" />
									)}
									{loading
										? "Running Migration..."
										: "Run Categories Migration"}
								</Button>
							</div>
						)}

						{status.migrated && (
							<div className="bg-green-50 border border-green-200 rounded-lg p-4">
								<div className="flex items-center gap-2">
									<CheckCircle className="h-5 w-5 text-green-500" />
									<div>
										<p className="font-medium text-green-800">
											Ready to go!
										</p>
										<p className="text-green-700 text-sm mt-1">
											Your Budget Analyzer is fully set up
											with {status.categoriesCount}{" "}
											categories.
										</p>
									</div>
								</div>
							</div>
						)}
					</div>
				</CardContent>
			</Card>

			{/* Manual Setup Instructions */}
			<Card>
				<CardHeader>
					<CardTitle>Manual Setup Instructions</CardTitle>
				</CardHeader>
				<CardContent>
					<div className="space-y-3 text-sm">
						<div>
							<p className="font-medium mb-1">
								1. Create Database Tables
							</p>
							<p className="text-muted-foreground">
								Go to your Supabase dashboard → SQL Editor and
								run the
								<code className="mx-1 px-1 py-0.5 bg-gray-100 rounded text-xs">
									budget-analyzer-migration.sql
								</code>
								file from the project root.
							</p>
						</div>
						<div>
							<p className="font-medium mb-1">
								2. Insert Default Categories
							</p>
							<p className="text-muted-foreground">
								Use the "Run Categories Migration" button above,
								or manually insert categories via the SQL
								editor.
							</p>
						</div>
						<div>
							<p className="font-medium mb-1">
								3. Test the Application
							</p>
							<p className="text-muted-foreground">
								Navigate to the Budget Analyzer page and verify
								that categories appear in dropdowns.
							</p>
						</div>
					</div>
				</CardContent>
			</Card>
		</div>
	);
}
