"use client";

import { LocaleLink } from "@i18n/routing";
import { ColorModeToggle } from "@shared/components/ColorModeToggle";
import { Button } from "@ui/components/button";
import {
	Sheet,
	SheetContent,
	SheetTrigger
} from "@ui/components/sheet";
import {
	BarChart3,
	Calculator,
	CreditCard,
	LogIn,
	LogOut,
	Menu,
	PiggyBank,
	Sparkles,
	Target,
	TrendingUp,
	User
} from "lucide-react";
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
					   <SheetContent side="right" className="w-80 p-0 overflow-y-auto">
						   <div className="p-6 flex flex-col gap-6 h-full">
							   {/* Header */}
							   <div className="flex items-center gap-3 pb-4 border-b border-gray-200 dark:border-gray-700">
								   <div className="p-2 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl text-white">
									   <Calculator className="w-6 h-6" />
								   </div>
								   <div>
									   <span className="text-lg font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">FinHatch</span>
									   <p className="text-xs text-gray-500 dark:text-gray-400">Smart Money Decisions</p>
								   </div>
							   </div>

							   {/* Main Navigation */}
							   <div>
								   <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">Financial Tools</h3>
								   <nav className="flex flex-col gap-2">
									   <LocaleLink 
										   href="/" 
										   onClick={() => setDrawerOpen(false)} 
										   className="flex items-center gap-3 p-3 rounded-lg text-gray-700 dark:text-gray-200 hover:text-purple-600 hover:bg-purple-50 dark:hover:bg-purple-900/20 transition-all group"
									   >
										   <TrendingUp className="w-5 h-5 text-purple-500 group-hover:scale-110 transition-transform" />
										   <div>
											   <div className="font-medium">Financial Dashboard</div>
											   <div className="text-xs text-gray-500">Overview & insights</div>
										   </div>
									   </LocaleLink>
									   <LocaleLink 
										   href="/can-i-afford-this" 
										   onClick={() => setDrawerOpen(false)} 
										   className="flex items-center gap-3 p-3 rounded-lg text-gray-700 dark:text-gray-200 hover:text-purple-600 hover:bg-purple-50 dark:hover:bg-purple-900/20 transition-all group"
									   >
										   <Target className="w-5 h-5 text-green-500 group-hover:scale-110 transition-transform" />
										   <div>
											   <div className="font-medium">Affordability Calculator</div>
											   <div className="text-xs text-gray-500">Check if you can afford it</div>
										   </div>
									   </LocaleLink>
									   <LocaleLink 
										   href="/emi-calculator" 
										   onClick={() => setDrawerOpen(false)} 
										   className="flex items-center gap-3 p-3 rounded-lg text-gray-700 dark:text-gray-200 hover:text-purple-600 hover:bg-purple-50 dark:hover:bg-purple-900/20 transition-all group"
									   >
										   <CreditCard className="w-5 h-5 text-blue-500 group-hover:scale-110 transition-transform" />
										   <div>
											   <div className="font-medium">EMI Calculator</div>
											   <div className="text-xs text-gray-500">Calculate loan payments</div>
										   </div>
									   </LocaleLink>
									   <LocaleLink 
										   href="/budget-analyzer" 
										   onClick={() => setDrawerOpen(false)} 
										   className="flex items-center gap-3 p-3 rounded-lg text-gray-700 dark:text-gray-200 hover:text-purple-600 hover:bg-purple-50 dark:hover:bg-purple-900/20 transition-all group"
									   >
										   <BarChart3 className="w-5 h-5 text-orange-500 group-hover:scale-110 transition-transform" />
										   <div>
											   <div className="font-medium">Budget Tracker</div>
											   <div className="text-xs text-gray-500">Track your expenses</div>
										   </div>
									   </LocaleLink>
								   </nav>
							   </div>

						

							   {/* Stats Section (if authenticated) */}
							   {isAuthenticated && (
								   <div>
									   <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">Your Stats</h3>
									   <div className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-lg p-4 space-y-3">
										   {/* <div className="flex items-center justify-between">
											   <span className="text-sm text-gray-600 dark:text-gray-300">Calculations Made</span>
											   <span className="text-sm font-bold text-purple-600 dark:text-purple-400">23</span>
										   </div>
										   <div className="flex items-center justify-between">
											   <span className="text-sm text-gray-600 dark:text-gray-300">Money Saved</span>
											   <span className="text-sm font-bold text-green-600 dark:text-green-400">$2,450</span>
										   </div> */}
										   <div className="flex items-center justify-between">
											   <span className="text-sm text-gray-600 dark:text-gray-300">Member Since</span>
											   <span className="text-sm font-bold text-blue-600 dark:text-blue-400"> {user?.created_at ? new Date(user.created_at).toLocaleString('default', { month: 'short', year: 'numeric' }) : '—'}</span>
										   </div>
									   </div>
								   </div>
							   )}

							 
							   {/* Settings & Actions */}
							   <div className="mt-auto flex flex-col gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
								   <div className="flex items-center justify-between">
									   <span className="text-sm font-medium text-gray-600 dark:text-gray-300">Theme</span>
									   <ColorModeToggle />
								   </div>
								   
								   {isAuthenticated ? (
									   <>
										   <div className="p-3 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-lg">
											   <div className="flex items-center gap-2 mb-2">
												   <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white text-sm font-bold">
													   {(user?.email?.charAt(0) || "U").toUpperCase()}
												   </div>
												   <div>
													   <div className="text-sm font-medium text-gray-700 dark:text-gray-200">
														   Welcome back!
													   </div>
													   <div className="text-xs text-gray-500 dark:text-gray-400">
														   {user?.email?.split('@')[0] || "User"}
													   </div>
												   </div>
											   </div>
										   </div>
										   
										   <LocaleLink href="/budget-analyzer" onClick={() => setDrawerOpen(false)}>
											   <Button className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white border-0 w-full shadow-lg">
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
											   <LogOut className="w-4 h-4 mr-2" />
											   Sign Out
										   </Button>
									   </>
								   ) : (
									   <>
										   <div className="p-3 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-lg text-center">
											   <PiggyBank className="w-8 h-8 text-purple-500 mx-auto mb-2" />
											   <p className="text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">Start Your Journey</p>
											   <p className="text-xs text-gray-500 dark:text-gray-400">Join thousands making smarter financial decisions</p>
										   </div>
										   
										   <LocaleLink href="/auth/login" onClick={() => setDrawerOpen(false)}>
											   <Button
												   variant="ghost"
												   size="sm"
												   className="text-gray-600 dark:text-gray-300 hover:text-purple-600 w-full border border-gray-200 dark:border-gray-700"
											   >
												   <LogIn className="w-4 h-4 mr-2" />
												   Login
											   </Button>
										   </LocaleLink>
										   
										   <LocaleLink href="/auth/signup" onClick={() => setDrawerOpen(false)}>
											   <Button className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white border-0 w-full shadow-lg">
												   <User className="w-4 h-4 mr-2" />
												   Get Started Free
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
