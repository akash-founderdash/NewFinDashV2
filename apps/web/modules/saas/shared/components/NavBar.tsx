"use client";
import { config } from "@repo/config";
import { useSession } from "@saas/auth/hooks/use-session";

import { UserMenu } from "@saas/shared/components/UserMenu";
import { Logo } from "@shared/components/Logo";
import { cn } from "@ui/lib";
import {
	BarChart3,
	BotMessageSquareIcon,
	ChevronRightIcon,
	HomeIcon,
	UserCog2Icon,
	UserCogIcon
} from "lucide-react";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { usePathname } from "next/navigation";


export function NavBar() {
	const t = useTranslations();
	const pathname = usePathname();
	const { user } = useSession();
	

	const { useSidebarLayout } = config.ui.saas;

		const basePath = "/app";

	const menuItems = [
		{
			label: t("app.menu.start"),
			href: basePath,
			icon: HomeIcon,
			isActive: pathname === basePath,
		},
		{
			label: t("app.menu.accountSettings"),
			href: "/app/settings",
			icon: UserCog2Icon,
			isActive: pathname.startsWith("/app/settings/"),
		},
		...(user?.role === "admin"
			? [
					{
						label: t("app.menu.admin"),
						href: "/app/admin",
						icon: UserCogIcon,
						isActive: pathname.startsWith("/app/admin/"),
					},
				]
			: []),
	];

	return (
		<nav
			className={cn("w-full", {
				"w-full md:fixed md:top-0 md:left-0 md:h-full md:w-[280px]":
					useSidebarLayout,
			})}
		>
			<div
				className={cn("container max-w-6xl py-4", {
					"container max-w-6xl py-4 md:flex md:h-full md:flex-col md:px-6 md:pt-6 md:pb-0":
						useSidebarLayout,
				})}
			>
				<div className="flex flex-wrap items-center justify-between gap-4">
					<div
						className={cn("flex items-center gap-4 md:gap-2", {
							"md:flex md:w-full md:flex-col md:items-stretch md:align-stretch":
								useSidebarLayout,
						})}
					>
						<Link href="/app" className="block">
							<Logo />
						</Link>

						
					</div>

					<div
						className={cn(
							"mr-0 ml-auto flex items-center justify-end gap-4",
							{
								"md:hidden": useSidebarLayout,
							},
						)}
					>
						<UserMenu />
					</div>
				</div>

				<ul
					className={cn(
						"no-scrollbar -mx-4 -mb-4 mt-6 flex list-none items-center justify-start gap-4 overflow-x-auto px-4 text-sm",
						{
							"md:mx-0 md:my-4 md:flex md:flex-col md:items-stretch md:gap-1 md:px-0":
								useSidebarLayout,
						},
					)}
				>
					{menuItems.map((menuItem) => (
						<li key={menuItem.href}>
							<Link
								href={menuItem.href}
								className={cn(
									"flex items-center gap-2 whitespace-nowrap border-b-2 px-1 pb-3",
									[
										menuItem.isActive
											? "border-primary font-bold"
											: "border-transparent",
									],
									{
										"md:-mx-6 md:border-b-0 md:border-l-2 md:px-6 md:py-2":
											useSidebarLayout,
									},
								)}
								prefetch
							>
								<menuItem.icon
									className={`size-4 shrink-0 ${
										menuItem.isActive
											? "text-primary"
											: "opacity-50"
									}`}
								/>
								<span>{menuItem.label}</span>
							</Link>
						</li>
					))}
				</ul>

				{/* Additional Sidebar Content for sidebar layout */}
				{useSidebarLayout && (
					<div className="hidden md:block mx-4 mt-6 space-y-6">
						{/* Quick Actions */}
						<div>
							<h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3 px-2">
								Quick Actions
							</h3>
							<div className="space-y-1">
								<Link 
									href="/app/reports" 
									className="flex items-center gap-3 px-3 py-2 text-sm text-gray-600 dark:text-gray-300 hover:text-primary hover:bg-primary/5 rounded-lg transition-all group"
								>
									<BarChart3 className="w-4 h-4 opacity-50 group-hover:opacity-100" />
									<span>View Reports</span>
								</Link>
								<Link 
									href="/app/notifications" 
									className="flex items-center gap-3 px-3 py-2 text-sm text-gray-600 dark:text-gray-300 hover:text-primary hover:bg-primary/5 rounded-lg transition-all group"
								>
									<BotMessageSquareIcon className="w-4 h-4 opacity-50 group-hover:opacity-100" />
									<span>Notifications</span>
									<span className="ml-auto w-2 h-2 bg-red-500 rounded-full"></span>
								</Link>
							</div>
						</div>

						{/* User Stats */}
						<div>
							<h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3 px-2">
								Your Activity
							</h3>
							<div className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-lg p-3 space-y-2">
								<div className="flex items-center justify-between text-sm">
									<span className="text-gray-600 dark:text-gray-300">This Month</span>
									<span className="font-semibold text-primary">+12%</span>
								</div>
								<div className="flex items-center justify-between text-sm">
									<span className="text-gray-600 dark:text-gray-300">Total Sessions</span>
									<span className="font-semibold text-green-600 dark:text-green-400">247</span>
								</div>
								<div className="flex items-center justify-between text-sm">
									<span className="text-gray-600 dark:text-gray-300">Storage Used</span>
									<span className="font-semibold text-orange-600 dark:text-orange-400">2.1 GB</span>
								</div>
							</div>
						</div>

						{/* Help & Support */}
						<div>
							<h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3 px-2">
								Support
							</h3>
							<div className="space-y-1">
								<a 
									href="https://docs.example.com" 
									className="flex items-center gap-3 px-3 py-2 text-sm text-gray-600 dark:text-gray-300 hover:text-primary hover:bg-primary/5 rounded-lg transition-all group"
								>
									<span>📚</span>
									<span>Documentation</span>
									<ChevronRightIcon className="w-3 h-3 ml-auto opacity-50 group-hover:opacity-100" />
								</a>
								<a 
									href="/app/support" 
									className="flex items-center gap-3 px-3 py-2 text-sm text-gray-600 dark:text-gray-300 hover:text-primary hover:bg-primary/5 rounded-lg transition-all group"
								>
									<span>💬</span>
									<span>Get Help</span>
									<ChevronRightIcon className="w-3 h-3 ml-auto opacity-50 group-hover:opacity-100" />
								</a>
							</div>
						</div>
					</div>
				)}

				<div
					className={cn(
						"-mx-4 md:-mx-6 mt-auto mb-0 hidden p-4 md:p-4",
						{
							"md:block": useSidebarLayout,
						},
					)}
				>
					<UserMenu showUserName />
				</div>
			</div>
		</nav>
	);
}
