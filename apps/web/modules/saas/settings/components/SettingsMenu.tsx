"use client";

import { cn } from "@ui/lib";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

export function SettingsMenu({
	menuItems,
}: {
	menuItems: {
		title: string;
		avatar: ReactNode;
		items: {
			title: string;
			href: string;
			icon?: ReactNode;
		}[];
	}[];
}) {
	const pathname = usePathname();

	const isActiveMenuItem = (href: string) => pathname.includes(href);

	return (
		<div className="space-y-8">
			{menuItems.map((item, i) => (
				<div key={i} className="pb-4 border-b border-gray-100 dark:border-gray-800 last:border-b-0">
					<div className="flex items-center justify-start gap-3 mb-4">
						<div className="p-1.5 bg-gradient-to-br from-purple-100 to-pink-100 dark:from-purple-900 dark:to-pink-900 rounded-lg">
							{item.avatar}
						</div>
						<div>
							<h2 className="font-semibold text-foreground text-sm">
								{item.title}
							</h2>
							<p className="text-xs text-foreground/60">Manage your preferences</p>
						</div>
					</div>

					<ul className="mt-4 flex list-none flex-row gap-6 lg:mt-4 lg:flex-col lg:gap-1">
						{item.items.map((subitem, k) => (
							<li key={k}>
								<Link
									href={subitem.href}
									className={cn(
										"lg:-ml-0.5 flex items-center gap-3 border-b-2 py-2.5 px-2 lg:px-3 text-sm lg:border-b-0 lg:border-l-2 rounded-lg lg:rounded-l-none hover:bg-primary/5 transition-all group",
										isActiveMenuItem(subitem.href)
											? "border-primary font-bold bg-primary/5 text-primary"
											: "border-transparent hover:border-primary/30",
									)}
									data-active={isActiveMenuItem(subitem.href)}
								>
									<span className={cn(
										"shrink-0 transition-all",
										isActiveMenuItem(subitem.href) 
											? "text-primary" 
											: "opacity-60 group-hover:opacity-100"
									)}>
										{subitem.icon}
									</span>
									<span className="font-medium">{subitem.title}</span>
									{isActiveMenuItem(subitem.href) && (
										<span className="ml-auto w-2 h-2 bg-primary rounded-full lg:hidden"></span>
									)}
								</Link>
							</li>
						))}
					</ul>
				</div>
			))}
			
			{/* Additional Help Section */}
			<div className="pt-4 mt-6 border-t border-gray-100 dark:border-gray-800">
				<div className="p-4 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-lg">
					<h3 className="text-sm font-semibold text-gray-700 dark:text-gray-200 mb-2">Need Help?</h3>
					<p className="text-xs text-gray-600 dark:text-gray-300 mb-3">
						Contact our support team for assistance with your account settings.
					</p>
					<a 
						href="/app/support" 
						className="inline-flex items-center text-xs text-primary hover:text-primary/80 font-medium"
					>
						Get Support →
					</a>
				</div>
			</div>
		</div>
	);
}
