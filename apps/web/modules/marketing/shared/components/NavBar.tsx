"use client";

import { LocaleLink } from "@i18n/routing";
import { ColorModeToggle } from "@shared/components/ColorModeToggle";
import { Button } from "@ui/components/button";
import {
    Sheet,
    SheetContent,
    SheetTrigger
} from "@ui/components/sheet";
import { Calculator, LogIn, LogOut, Menu, Sparkles, User } from "lucide-react";
import { useEffect, useState } from "react";
import { useAuth } from "../../../../lib/hooks/use-auth";

export function NavBar() {
	const [isScrolled, setIsScrolled] = useState(false);
	const [drawerOpen, setDrawerOpen] = useState(false);
	const { user, isAuthenticated, signOut } = useAuth();

	useEffect(() => {
		const handleScroll = () => {
			setIsScrolled(window.scrollY > 50);
		};

		window.addEventListener("scroll", handleScroll);
		return () => window.removeEventListener("scroll", handleScroll);
	}, []);

	const handleSignOut = async () => {
		await signOut();
	};

	return (
		<header
			className={`sticky top-0 z-50 w-full transition-all duration-300 ${
				isScrolled
					? "bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border-b border-white/20"
					: "bg-transparent"
			}`}
		>
			<div className="container mx-auto px-4 h-16 flex items-center justify-between">
				{/* Logo */}
				<LocaleLink href="/" className="flex items-center gap-3 group">
					<div className="p-2 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl text-white group-hover:scale-105 transition-transform">
						<Calculator className="w-6 h-6" />
					</div>
					<div className="hidden sm:block">
						<h1 className="text-xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
							FinHatch
						</h1>
						<p className="text-xs text-gray-600 dark:text-gray-400">
							Smart Money Decisions
						</p>
					</div>
				</LocaleLink>

				{/* Desktop Navigation Links */}
				<nav className="hidden md:flex items-center gap-6">
					<LocaleLink
						href="/"
						className="text-gray-600 dark:text-gray-300 hover:text-purple-600 dark:hover:text-purple-400 transition-colors font-medium"
					>
						Tools
					</LocaleLink>
					<LocaleLink
						href="/can-i-afford-this"
						className="text-gray-600 dark:text-gray-300 hover:text-purple-600 dark:hover:text-purple-400 transition-colors font-medium"
					>
						Calculator
					</LocaleLink>
					<LocaleLink
						href="/emi-calculator"
						className="text-gray-600 dark:text-gray-300 hover:text-purple-600 dark:hover:text-purple-400 transition-colors font-medium"
					>
						EMI Calculator
					</LocaleLink>
					<LocaleLink
						href="/budget-analyzer"
						className="text-gray-600 dark:text-gray-300 hover:text-purple-600 dark:hover:text-purple-400 transition-colors font-medium"
					>
						Budget Tracker
					</LocaleLink>
				</nav>

			   {/* Mobile Hamburger Icon */}
			   <div className="md:hidden flex items-center gap-2">
				   <ColorModeToggle />
				   {isAuthenticated && (
					   <Button
						   variant="outline"
						   size="icon"
						   onClick={handleSignOut}
						   className="text-gray-600 hover:text-red-600 border-gray-300 hover:border-red-300"
						   aria-label="Sign Out"
					   >
						   <LogOut className="w-5 h-5" />
					   </Button>
				   )}
				   <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
					   <SheetTrigger asChild>
						   <Button variant="ghost" size="icon" aria-label="Open menu">
							   <Menu className="w-6 h-6" />
						   </Button>
					   </SheetTrigger>
					   <SheetContent side="right" className="w-72 p-0">
						   <div className="p-6 flex flex-col gap-6 h-full">
							   <div className="flex items-center gap-3 mb-4">
								   <Calculator className="w-6 h-6 text-purple-500" />
								   <span className="text-lg font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">FinHatch</span>
							   </div>
							   <nav className="flex flex-col gap-4">
								   <LocaleLink href="/" onClick={() => setDrawerOpen(false)} className="text-gray-700 dark:text-gray-200 hover:text-purple-600 text-base font-medium">Tools</LocaleLink>
								   <LocaleLink href="/can-i-afford-this" onClick={() => setDrawerOpen(false)} className="text-gray-700 dark:text-gray-200 hover:text-purple-600 text-base font-medium">Calculator</LocaleLink>
								   <LocaleLink href="/emi-calculator" onClick={() => setDrawerOpen(false)} className="text-gray-700 dark:text-gray-200 hover:text-purple-600 text-base font-medium">EMI Calculator</LocaleLink>
								   <LocaleLink href="/budget-analyzer" onClick={() => setDrawerOpen(false)} className="text-gray-700 dark:text-gray-200 hover:text-purple-600 text-base font-medium">Budget Tracker</LocaleLink>
							   </nav>
							   <div className="mt-auto flex flex-col gap-3">
								   <ColorModeToggle />
								   {isAuthenticated ? (
									   <>
										   <span className="text-sm text-gray-600 dark:text-gray-300">Welcome, {user?.email?.split('@')[0] || "User"}</span>
										   <LocaleLink href="/budget-analyzer" onClick={() => setDrawerOpen(false)}>
											   <Button className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white border-0 w-full">
												   <Sparkles className="w-4 h-4 mr-2" />
												   Track Budget
											   </Button>
										   </LocaleLink>
										   <Button
											   variant="outline"
											   size="sm"
											   onClick={() => { handleSignOut(); setDrawerOpen(false); }}
											   className="text-gray-600 hover:text-red-600 border-gray-300 hover:border-red-300 w-full"
										   >
											   <LogOut className="w-4 h-4" />
											   Sign Out
										   </Button>
									   </>
								   ) : (
									   <>
										   <LocaleLink href="/auth/login" onClick={() => setDrawerOpen(false)}>
											   <Button
												   variant="ghost"
												   size="sm"
												   className="text-gray-600 dark:text-gray-300 hover:text-purple-600 w-full"
											   >
												   <LogIn className="w-4 h-4 mr-2" />
												   Login
											   </Button>
										   </LocaleLink>
										   <LocaleLink href="/auth/signup" onClick={() => setDrawerOpen(false)}>
											   <Button className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white border-0 w-full">
												   <User className="w-4 h-4 mr-2" />
												   Sign Up
											   </Button>
										   </LocaleLink>
									   </>
								   )}
							   </div>
						   </div>
					   </SheetContent>
				   </Sheet>
			   </div>

				{/* Actions (Desktop) */}
				<div className="hidden md:flex items-center gap-3">
					<ColorModeToggle />

					{isAuthenticated ? (
						<div className="flex items-center gap-3">
							<span className="text-sm text-gray-600 dark:text-gray-300 hidden sm:block">
								Welcome, {user?.email?.split('@')[0] || "User"}
							</span>
							<LocaleLink href="/budget-analyzer">
								<Button className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white border-0 hidden sm:inline-flex">
									<Sparkles className="w-4 h-4 mr-2" />
									Track Budget
								</Button>
							</LocaleLink>
							<Button
								variant="outline"
								size="sm"
								onClick={handleSignOut}
								className="text-gray-600 hover:text-red-600 border-gray-300 hover:border-red-300"
							>
								<LogOut className="w-4 h-4" />
							</Button>
						</div>
					) : (
						<div className="flex items-center gap-2">
							<LocaleLink href="/auth/login">
								<Button
									variant="ghost"
									size="sm"
									className="text-gray-600 dark:text-gray-300 hover:text-purple-600"
								>
									<LogIn className="w-4 h-4 mr-2" />
									Login
								</Button>
							</LocaleLink>
							<LocaleLink href="/auth/signup">
								<Button className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white border-0">
									<User className="w-4 h-4 mr-2" />
									Sign Up
								</Button>
							</LocaleLink>
						</div>
					)}
				</div>
			</div>
		</header>
	);
}
