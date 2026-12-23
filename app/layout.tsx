import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { Fraunces, Nunito_Sans } from "next/font/google";
import { FinanceProvider } from "@/components/finance/finance-provider";
import { AppShell } from "@/components/layout/app-shell";
import { ProfileProvider } from "@/components/profile/profile-provider";
import { TaskProvider } from "@/components/tasks/task-provider";
import "./globals.css";

const nunitoSans = Nunito_Sans({
  variable: "--font-nunito-sans",
  subsets: ["latin"],
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Daynexo",
  description: "A calm, mobile-first place to organise real life.",
  applicationName: "Daynexo",
  appleWebApp: {
    capable: true,
    title: "Daynexo",
    statusBarStyle: "default",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#FAF7F0",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${nunitoSans.variable} ${fraunces.variable} h-full antialiased`}
    >
      <body className="min-h-full">
        <Suspense fallback={<div className="min-h-dvh bg-background" />}>
          <ProfileProvider>
            <TaskProvider>
              <FinanceProvider>
                <AppShell>{children}</AppShell>
              </FinanceProvider>
            </TaskProvider>
          </ProfileProvider>
        </Suspense>
      </body>
    </html>
  );
}
