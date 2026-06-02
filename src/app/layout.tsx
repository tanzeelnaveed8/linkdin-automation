import type { Metadata } from "next";
import { Geist } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import { QueryProvider } from "@/components/providers/QueryProvider";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { PostHogProvider } from "@/components/providers/PostHogProvider";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "LinkedIn Networking Assistant", template: "%s | LinkedIn Networking Assistant" },
  description: "Manage your LinkedIn networking efficiently and stay compliant with LinkedIn policies",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <ClerkProvider>
      <html lang="en" suppressHydrationWarning className={geistSans.variable}>
        <body className="min-h-screen bg-background font-sans antialiased">
          <ThemeProvider>
            <PostHogProvider>
              <QueryProvider>{children}</QueryProvider>
            </PostHogProvider>
          </ThemeProvider>
        </body>
      </html>
    </ClerkProvider>
  );
}
