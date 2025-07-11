"use client";

import { Button } from "@ui/components/button";
import { Card, CardContent, CardHeader, CardTitle } from "@ui/components/card";
import { Input } from "@ui/components/input";
import { Label } from "@ui/components/label";
import {
	ArrowLeft,
	Eye,
	EyeOff,
	Lock,
	LogIn,
	Mail,
	Sparkles,
} from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "../../../../../lib/supabase";

export default function LoginPage() {
	const router = useRouter();
	const searchParams = useSearchParams();
	const redirect = searchParams.get("redirect") || "/budget-analyzer";

	const [isLoading, setIsLoading] = useState(false);
	const [showPassword, setShowPassword] = useState(false);
	const [formData, setFormData] = useState({
		email: "",
		password: "",
	});

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		if (!formData.email || !formData.password) {
			toast.error("Please fill in all fields");
			return;
		}

		setIsLoading(true);
		try {
			const { data, error } = await supabase.auth.signInWithPassword({
				email: formData.email,
				password: formData.password,
			});

			if (error) {
				toast.error(error.message || "Login failed");
				return;
			}

			if (data.user) {
				toast.success("Welcome back!");
				router.push(redirect);
			}
		} catch (error) {
			console.error("Login error:", error);
			toast.error("Something went wrong. Please try again.");
		} finally {
			setIsLoading(false);
		}
	};

	return (
		<div className="min-h-screen bg-gradient-to-br from-violet-50 via-purple-50 to-pink-50 dark:from-gray-900 dark:via-purple-900 dark:to-violet-900 relative overflow-hidden">
			{/* Animated Background */}
			<div className="absolute inset-0 overflow-hidden">
				<div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-purple-400 to-pink-400 rounded-full mix-blend-multiply filter blur-xl opacity-20" />
				<div className="absolute -bottom-40 -left-40 w-80 h-80 bg-gradient-to-br from-blue-400 to-violet-400 rounded-full mix-blend-multiply filter blur-xl opacity-20" />
			</div>

			<div className="container mx-auto px-4 py-8 relative z-10">
				{/* Header */}
				<div className="mb-8 animate-slide-up">
					<Link
						href="/"
						className="inline-flex items-center text-gray-600 dark:text-gray-300 hover:text-purple-600 dark:hover:text-purple-400 transition-all duration-300 group"
					>
						<ArrowLeft className="w-4 h-4 mr-2 group-hover:-translate-x-1 transition-transform" />
						<span className="font-medium">Back to Home</span>
					</Link>
				</div>

				<div className="max-w-md mx-auto">
					{/* Hero Section */}
					<div className="text-center mb-8 animate-slide-up animation-delay-200">
						<div className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-100 to-purple-100 dark:from-blue-900 dark:to-purple-900 px-6 py-3 rounded-full mb-6">
							<Sparkles className="w-5 h-5 text-blue-600 dark:text-blue-400" />
							<span className="text-sm font-medium text-blue-700 dark:text-blue-300">
								Welcome Back
							</span>
						</div>

						<h1 className="text-4xl md:text-5xl font-extrabold mb-4">
							<span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
								Sign In
							</span>
						</h1>

						<p className="text-lg text-gray-600 dark:text-gray-300">
							Access your financial dashboard and continue
							tracking your budget
						</p>
					</div>

					{/* Login Form */}
					<Card className="bg-white/80 dark:bg-white/10 backdrop-blur-xl border-white/20 shadow-2xl animate-slide-up animation-delay-400">
						<CardHeader>
							<CardTitle className="flex items-center gap-3">
								<div className="p-3 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl text-white">
									<LogIn className="w-6 h-6" />
								</div>
								<div>
									<h2 className="text-2xl font-bold text-gray-900 dark:text-white">
										Login to Your Account
									</h2>
									<p className="text-gray-600 dark:text-gray-400">
										Enter your credentials to continue
									</p>
								</div>
							</CardTitle>
						</CardHeader>
						<CardContent>
							<form onSubmit={handleSubmit} className="space-y-6">
								{/* Email */}
								<div className="space-y-3">
									<Label
										htmlFor="email"
										className="text-gray-700 dark:text-gray-300 font-medium flex items-center gap-2"
									>
										<Mail className="w-4 h-4 text-blue-500" />
										Email Address
									</Label>
									<div className="relative group">
										<Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
										<Input
											id="email"
											type="email"
											placeholder="your@email.com"
											className="pl-12 h-14 text-lg bg-white/50 dark:bg-white/5 border-gray-200 dark:border-gray-700 focus:border-blue-500 dark:focus:border-blue-400 transition-all duration-300"
											value={formData.email}
											onChange={(e) =>
												setFormData((prev) => ({
													...prev,
													email: e.target.value,
												}))
											}
											required
										/>
									</div>
								</div>

								{/* Password */}
								<div className="space-y-3">
									<Label
										htmlFor="password"
										className="text-gray-700 dark:text-gray-300 font-medium flex items-center gap-2"
									>
										<Lock className="w-4 h-4 text-blue-500" />
										Password
									</Label>
									<div className="relative group">
										<Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
										<Input
											id="password"
											type={
												showPassword
													? "text"
													: "password"
											}
											placeholder="••••••••"
											className="pl-12 pr-12 h-14 text-lg bg-white/50 dark:bg-white/5 border-gray-200 dark:border-gray-700 focus:border-blue-500 dark:focus:border-blue-400 transition-all duration-300"
											value={formData.password}
											onChange={(e) =>
												setFormData((prev) => ({
													...prev,
													password: e.target.value,
												}))
											}
											required
										/>
										<button
											type="button"
											onClick={() =>
												setShowPassword(!showPassword)
											}
											className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-blue-500 transition-colors"
										>
											{showPassword ? (
												<EyeOff className="h-5 w-5" />
											) : (
												<Eye className="h-5 w-5" />
											)}
										</button>
									</div>
								</div>

								<Button
									type="submit"
									disabled={
										isLoading ||
										!formData.email ||
										!formData.password
									}
									className="w-full h-14 text-lg bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
								>
									{isLoading ? "Signing in..." : "Sign In"}
								</Button>
							</form>

							{/* Sign Up Link */}
							<div className="mt-6 text-center">
								<p className="text-gray-600 dark:text-gray-400">
									Don't have an account?{" "}
									<Link
										href={`/en/auth/signup?redirect=${encodeURIComponent(redirect)}`}
										className="text-blue-600 dark:text-blue-400 hover:text-purple-600 dark:hover:text-purple-400 font-medium transition-colors"
									>
										Sign up for free
									</Link>
								</p>
							</div>
						</CardContent>
					</Card>
				</div>
			</div>
		</div>
	);
}
