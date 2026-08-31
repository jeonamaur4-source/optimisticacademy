import type { Metadata } from "next";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as SonnerToaster } from "@/components/ui/sonner";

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
      <head>
        <link rel="stylesheet" href="https://chatzy-kb-store.s3.amazonaws.com/icons/5ab07987-b5db-477c-82ff-1287e0883acb" />
        <script src="https://chatzy-kb-store.s3.amazonaws.com/icons/56706cc4-b3ba-4eba-9610-f2fb07008a5c" id="0117e11d-6c24-4b7b-af55-d1214b181a12" className="chatzy_widget_script" defer></script>
      </head>
      <body
        className="antialiased bg-background text-foreground"
        style={{ fontFamily: 'system-ui, -apple-system, sans-serif' }}
      >
        {children}
        <Toaster />
        <SonnerToaster position="top-right" richColors />
      </body>
    </html>
  );
}
