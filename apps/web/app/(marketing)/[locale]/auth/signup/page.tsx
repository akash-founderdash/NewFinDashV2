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
    Mail,
    Sparkles,
    User,
    UserPlus,
} from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "../../../../../lib/supabase";

export default function SignupPage() {
	const router = useRouter();
	const searchParams = useSearchParams();
	const redirect = searchParams.get("redirect") || "/budget-analyzer";

	const [isLoading, setIsLoading] = useState(false);
	const [showPassword, setShowPassword] = useState(false);
	const [formData, setFormData] = useState({
		name: "",
		email: "",
		password: "",
		confirmPassword: "",
	});

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();

		if (
			!formData.name ||
			!formData.email ||
			!formData.password ||
			!formData.confirmPassword
		) {
			toast.error("Please fill in all fields");
			return;
		}

		if (formData.password !== formData.confirmPassword) {
			toast.error("Passwords do not match");
			return;
		}

		if (formData.password.length < 8) {
			toast.error("Password must be at least 8 characters long");
			return;
		}

		setIsLoading(true);
		try {
			const { data, error } = await supabase.auth.signUp({
				email: formData.email,
				password: formData.password,
				options: {
					data: {
						name: formData.name,
					},
				},
			});

			if (error) {
				toast.error(error.message || "Signup failed");
				return;
			}

			if (data.user) {
				if (data.user.email_confirmed_at) {
					// User is immediately confirmed (email confirmation disabled)
					toast.success("Account created successfully! Welcome!");
					router.push(redirect);
				} else {
					// User needs to confirm their email
					toast.success(
						"Account created! Please check your email to verify your account before signing in.",
					);
					router.push(
						`/en/auth/login?redirect=${encodeURIComponent(redirect)}`,
					);
				}
			}
		} catch (error) {
			console.error("Signup error:", error);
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
						<div className="inline-flex items-center gap-2 bg-gradient-to-r from-emerald-100 to-blue-100 dark:from-emerald-900 dark:to-blue-900 px-6 py-3 rounded-full mb-6">
							<Sparkles className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
							<span className="text-sm font-medium text-emerald-700 dark:text-emerald-300">
								Join Us Today
							</span>
						</div>

						<h1 className="text-4xl md:text-5xl font-extrabold mb-4">
							<span className="bg-gradient-to-r from-emerald-600 to-blue-600 bg-clip-text text-transparent">
								Create Account
							</span>
						</h1>

						<p className="text-lg text-gray-600 dark:text-gray-300">
							Start your financial journey with our smart budget
							tracking tools
						</p>
					</div>

					{/* Signup Form */}
					<Card className="bg-white/80 dark:bg-white/10 backdrop-blur-xl border-white/20 shadow-2xl animate-slide-up animation-delay-400">
						<CardHeader>
							<CardTitle className="flex items-center gap-3">
								<div className="p-3 bg-gradient-to-br from-emerald-500 to-blue-600 rounded-2xl text-white">
									<UserPlus className="w-6 h-6" />
								</div>
								<div>
									<h2 className="text-2xl font-bold text-gray-900 dark:text-white">
										Create Your Account
									</h2>
									<p className="text-gray-600 dark:text-gray-400">
										Fill in your details to get started
									</p>
								</div>
							</CardTitle>
						</CardHeader>
						<CardContent>
							<form onSubmit={handleSubmit} className="space-y-6">
								{/* Name */}
								<div className="space-y-3">
									<Label
										htmlFor="name"
										className="text-gray-700 dark:text-gray-300 font-medium flex items-center gap-2"
									>
										<User className="w-4 h-4 text-emerald-500" />
										Full Name
									</Label>
									<div className="relative group">
										<User className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400 group-focus-within:text-emerald-500 transition-colors" />
										<Input
											id="name"
											type="text"
											placeholder="John Doe"
											className="pl-12 h-14 text-lg bg-white/50 dark:bg-white/5 border-gray-200 dark:border-gray-700 focus:border-emerald-500 dark:focus:border-emerald-400 transition-all duration-300"
											value={formData.name}
											onChange={(e) =>
												setFormData((prev) => ({
													...prev,
													name: e.target.value,
												}))
											}
											required
										/>
									</div>
								</div>

								{/* Email */}
								<div className="space-y-3">
									<Label
										htmlFor="email"
										className="text-gray-700 dark:text-gray-300 font-medium flex items-center gap-2"
									>
										<Mail className="w-4 h-4 text-emerald-500" />
										Email Address
									</Label>
									<div className="relative group">
										<Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400 group-focus-within:text-emerald-500 transition-colors" />
										<Input
											id="email"
											type="email"
											placeholder="your@email.com"
											className="pl-12 h-14 text-lg bg-white/50 dark:bg-white/5 border-gray-200 dark:border-gray-700 focus:border-emerald-500 dark:focus:border-emerald-400 transition-all duration-300"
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
										<Lock className="w-4 h-4 text-emerald-500" />
										Password
									</Label>
									<div className="relative group">
										<Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400 group-focus-within:text-emerald-500 transition-colors" />
										<Input
											id="password"
											type={
												showPassword
													? "text"
													: "password"
											}
											placeholder="••••••••"
											className="pl-12 pr-12 h-14 text-lg bg-white/50 dark:bg-white/5 border-gray-200 dark:border-gray-700 focus:border-emerald-500 dark:focus:border-emerald-400 transition-all duration-300"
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
											className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-emerald-500 transition-colors"
										>
											{showPassword ? (
												<EyeOff className="h-5 w-5" />
											) : (
												<Eye className="h-5 w-5" />
											)}
										</button>
									</div>
									<p className="text-xs text-gray-500 dark:text-gray-400">
										Password must be at least 8 characters
										long
									</p>
								</div>

								{/* Confirm Password */}
								<div className="space-y-3">
									<Label
										htmlFor="confirmPassword"
										className="text-gray-700 dark:text-gray-300 font-medium flex items-center gap-2"
									>
										<Lock className="w-4 h-4 text-emerald-500" />
										Confirm Password
									</Label>
									<div className="relative group">
										<Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400 group-focus-within:text-emerald-500 transition-colors" />
										<Input
											id="confirmPassword"
											type="password"
											placeholder="••••••••"
											className="pl-12 h-14 text-lg bg-white/50 dark:bg-white/5 border-gray-200 dark:border-gray-700 focus:border-emerald-500 dark:focus:border-emerald-400 transition-all duration-300"
											value={formData.confirmPassword}
											onChange={(e) =>
												setFormData((prev) => ({
													...prev,
													confirmPassword:
														e.target.value,
												}))
											}
											required
										/>
									</div>
								</div>

								<Button
									type="submit"
									disabled={
										isLoading ||
										!formData.name ||
										!formData.email ||
										!formData.password ||
										!formData.confirmPassword
									}
									className="w-full h-14 text-lg bg-gradient-to-r from-emerald-500 to-blue-600 hover:from-emerald-600 hover:to-blue-700 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
								>
									{isLoading
										? "Creating Account..."
										: "Create Account"}
								</Button>
							</form>

							{/* Login Link */}
							<div className="mt-6 text-center">
								<p className="text-gray-600 dark:text-gray-400">
									Already have an account?{" "}
									<Link
										href={`/en/auth/login?redirect=${encodeURIComponent(redirect)}`}
										className="text-emerald-600 dark:text-emerald-400 hover:text-blue-600 dark:hover:text-blue-400 font-medium transition-colors"
									>
										Sign in here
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
