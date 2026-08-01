import type { Metadata } from "next";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as SonnerToaster } from "@/components/ui/sonner";
import { SpeedInsights } from "@vercel/speed-insights/next";

export const metadata: Metadata = {
  title: "The Optimistic Academy Dhanaula - Computer Education & Training",
  description: "The Optimistic Academy Dhanaula - Premier computer education institute offering diplomas in Computer Basics, Accounting, Graphic Designing, and Web Development. Online classes, live sessions, exams and certificates.",
  keywords: ["Optimistic Academy", "Dhanaula", "Computer Education", "Computer Institute", "Diploma Courses", "Tally", "MS Office", "Punjab Academy"],
  authors: [{ name: "The Optimistic Academy Dhanaula" }],
  openGraph: {
    title: "The Optimistic Academy Dhanaula",
    description: "Premier computer education institute in Dhanaula, Punjab",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className="antialiased bg-background text-foreground"
        style={{ fontFamily: 'system-ui, -apple-system, sans-serif' }}
      >
        {children}
        <Toaster />
        <SonnerToaster position="top-right" richColors />
        <SpeedInsights />
      </body>
    </html>
  );
}
