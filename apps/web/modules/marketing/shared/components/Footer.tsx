import { Calculator } from "lucide-react";

export function Footer() {
	return (
		<footer className="border-t border-gray-200 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-900/50 py-8 mt-20">
			<div className="container mx-auto px-4">
				<div className="flex flex-col items-center justify-center text-center space-y-4">
					{/* Logo */}
					<div className="flex items-center gap-2">
						<div className="p-1.5 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg text-white">
							<Calculator className="w-4 h-4" />
						</div>
						<span className="font-semibold text-gray-900 dark:text-gray-100">
							FinHatch
						</span>
					</div>

					{/* Copyright */}
					<p className="text-sm text-gray-600 dark:text-gray-400">
						© {new Date().getFullYear()} FinHatch. Smart
						money decisions made simple.
					</p>

					{/* Optional Legal Links */}
					<div className="flex items-center gap-6 text-xs text-gray-500 dark:text-gray-500">
						<button type="button" className="hover:text-gray-700 dark:hover:text-gray-300 transition-colors">
							Privacy
						</button>
						<button type="button" className="hover:text-gray-700 dark:hover:text-gray-300 transition-colors">
							Terms
						</button>
					</div>
				</div>
			</div>
		</footer>
	);
}
