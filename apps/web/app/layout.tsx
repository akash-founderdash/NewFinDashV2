import { config } from "@repo/config";
import "cropperjs/dist/cropper.css";
import type { Metadata } from "next";
import type { PropsWithChildren } from "react";
import "./globals.css";

export const metadata: Metadata = {
	title: {
		absolute: config.appName,
		default: config.appName,
		template: `%s | ${config.appName}`,
	},
};

export default function RootLayout({ children }: PropsWithChildren) {
  return (
	<html lang="en">
	  <head>
		<link rel="icon" href="/favicon.ico" />
	  </head>
	  <body>{children}</body>
	</html>
  );
}
