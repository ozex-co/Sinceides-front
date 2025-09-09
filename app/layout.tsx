import type React from "react"
import type { Metadata } from "next"
import { Inter } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import { SpeedInsights } from "@vercel/speed-insights/next"
import { ThemeProvider } from "@/components/theme-provider"
import { AuthProvider } from "@/contexts/auth-context"
import { NotificationProvider } from "@/contexts/notification-context"
import { ToastContainer } from "@/components/notifications/toast-container"
import { Suspense, lazy } from "react"
import "./globals.css"

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
})

const HealthStatusBar = lazy(() =>
  import("@/components/health/health-status-bar").then((mod) => ({ default: mod.HealthStatusBar })),
)

export const metadata: Metadata = {
  title: "Sinceides Admin Dashboard",
  description: "Educational platform management system",
  generator: "v0.app",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans antialiased`}>
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem disableTransitionOnChange>
          <AuthProvider>
            <NotificationProvider>
              <Suspense fallback={<div className="h-12 bg-background border-b" />}>
                <HealthStatusBar />
              </Suspense>
              <div className="pt-12">{children}</div>
              <ToastContainer />
            </NotificationProvider>
          </AuthProvider>
        </ThemeProvider>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  )
}
