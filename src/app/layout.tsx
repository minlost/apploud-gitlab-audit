import type { Metadata } from "next";

import "./globals.css";

export const metadata: Metadata = {
  title: "GitLab Access Audit",
  description: "Audit user access across a GitLab group and its projects.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-background text-foreground antialiased">
        {children}
      </body>
    </html>
  );
}
