import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/lib/useAuth";
import { NotebooksProvider } from "@/lib/useNotebooks";
import { TestsProvider } from "@/lib/useTests";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Dynamic metadata based on environment variable
const appName = process.env.NEXT_PUBLIC_APP_NAME || 'AI App';

export const metadata: Metadata = {
  title: appName,
  description: "AI-powered application with authentication",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <AuthProvider>
          <NotebooksProvider>
            <TestsProvider>
              {children}
            </TestsProvider>
          </NotebooksProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
