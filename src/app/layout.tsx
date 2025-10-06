import type {Metadata} from 'next';
import './globals.css';
import { Toaster } from "@/components/ui/toaster";
import { Inter as FontSans } from "next/font/google"
import { cn } from "@/lib/utils"

const fontSans = FontSans({
  subsets: ["latin"],
  variable: "--font-sans",
})

export const metadata: Metadata = {
  title: 'Dementia Detect AI',
  description: 'An AI-powered assistant for early-stage cognitive assessment.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full dark" style={{colorScheme: 'dark'}} suppressHydrationWarning>
      <body className={cn("min-h-screen bg-background font-sans antialiased h-full", fontSans.variable)}>
          {children}
          <Toaster />
      </body>
    </html>
  );
}
