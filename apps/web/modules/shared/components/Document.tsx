import { AnalyticsScript } from "@analytics";
import { config } from "@repo/config";
import { ApiClientProvider } from "@shared/components/ApiClientProvider";
import { ConsentBanner } from "@shared/components/ConsentBanner";
import { ConsentProvider } from "@shared/components/ConsentProvider";
import { Toaster } from "@ui/components/toast";
import { cn } from "@ui/lib";
import { GeistSans } from "geist/font/sans";
import { Provider as JotaiProvider } from "jotai";
import { ThemeProvider } from "next-themes";
import { cookies } from "next/headers";
import NextTopLoader from "nextjs-toploader";
import { NuqsAdapter } from "nuqs/adapters/next/app";
import type { PropsWithChildren } from "react";

export async function Document({
	children,
	locale,
}: PropsWithChildren<{ locale: string }>) {
	const cookieStore = await cookies();
	const consentCookie = cookieStore.get("consent");

	return (
		<html
			lang={locale}
			suppressHydrationWarning
			className={GeistSans.variable}
		>
			<head>
				{/* PWA Meta Tags */}
				<meta name="application-name" content="FinHatch" />
				<meta name="apple-mobile-web-app-capable" content="yes" />
				<meta name="apple-mobile-web-app-status-bar-style" content="default" />
				<meta name="apple-mobile-web-app-title" content="FinHatch" />
				<meta name="description" content="Comprehensive financial planning tools including EMI calculator, budget tracker, and financial analysis" />
				<meta name="format-detection" content="telephone=no" />
				<meta name="mobile-web-app-capable" content="yes" />
				<meta name="msapplication-config" content="/icons/browserconfig.xml" />
				<meta name="msapplication-TileColor" content="#8b5cf6" />
				<meta name="msapplication-tap-highlight" content="no" />
				<meta name="theme-color" content="#8b5cf6" />

				{/* PWA Manifest */}
				<link rel="manifest" href="/manifest.json" />

				{/* PWA Icons */}
				<link rel="apple-touch-icon" href="/icons/icon-192x192.png" />
				<link rel="apple-touch-icon" sizes="152x152" href="/icons/icon-152x152.png" />
				<link rel="apple-touch-icon" sizes="180x180" href="/icons/icon-192x192.png" />
				<link rel="apple-touch-icon" sizes="167x167" href="/icons/icon-192x192.png" />

				{/* PWA Shortcuts */}
				<link rel="shortcut icon" href="/favicon.ico" />
				<link rel="icon" type="image/png" sizes="32x32" href="/icons/icon-32x32.png" />
				<link rel="icon" type="image/png" sizes="16x16" href="/icons/icon-16x16.png" />

				{/* PWA Splash Screens */}
				<meta name="apple-mobile-web-app-capable" content="yes" />
				<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
				<link rel="apple-touch-startup-image" href="/splash/apple-splash-2048-2732.jpg" media="(device-width: 1024px) and (device-height: 1366px) and (-webkit-device-pixel-ratio: 2) and (orientation: portrait)" />
				<link rel="apple-touch-startup-image" href="/splash/apple-splash-1668-2388.jpg" media="(device-width: 834px) and (device-height: 1194px) and (-webkit-device-pixel-ratio: 2) and (orientation: portrait)" />
				<link rel="apple-touch-startup-image" href="/splash/apple-splash-1536-2048.jpg" media="(device-width: 768px) and (device-height: 1024px) and (-webkit-device-pixel-ratio: 2) and (orientation: portrait)" />
				<link rel="apple-touch-startup-image" href="/splash/apple-splash-1125-2436.jpg" media="(device-width: 375px) and (device-height: 812px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)" />
				<link rel="apple-touch-startup-image" href="/splash/apple-splash-1242-2208.jpg" media="(device-width: 414px) and (device-height: 736px) and (-webkit-device-pixel-ratio: 3) and (orientation: portrait)" />
				<link rel="apple-touch-startup-image" href="/splash/apple-splash-750-1334.jpg" media="(device-width: 375px) and (device-height: 667px) and (-webkit-device-pixel-ratio: 2) and (orientation: portrait)" />
				<link rel="apple-touch-startup-image" href="/splash/apple-splash-640-1136.jpg" media="(device-width: 320px) and (device-height: 568px) and (-webkit-device-pixel-ratio: 2) and (orientation: portrait)" />
			</head>
			<body
				className={cn(
					"min-h-screen bg-background text-foreground antialiased",
				)}
			>
				<NuqsAdapter>
					<ConsentProvider
						initialConsent={consentCookie?.value === "true"}
					>
						<NextTopLoader color="var(--color-primary)" />
						<ThemeProvider
							attribute="class"
							disableTransitionOnChange
							enableSystem
							defaultTheme={config.ui.defaultTheme}
							themes={config.ui.enabledThemes}
						>
							<ApiClientProvider>
								<JotaiProvider>{children}</JotaiProvider>
							</ApiClientProvider>
						</ThemeProvider>
						<Toaster position="top-right" />
						<ConsentBanner />
						<AnalyticsScript />
						
						{/* PWA Service Worker Registration */}
						<script
							dangerouslySetInnerHTML={{
								__html: `
									if ('serviceWorker' in navigator) {
										window.addEventListener('load', function() {
											navigator.serviceWorker.register('/sw.js').then(function(registration) {
												console.log('SW registered: ', registration);
											}, function(registrationError) {
												console.log('SW registration failed: ', registrationError);
											});
										});
									}
								`,
							}}
						/>
					</ConsentProvider>
				</NuqsAdapter>
			</body>
		</html>
	);
}
