import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "OnlineExamStation — Online Testing, AI Grading & Assessment Platform",
  description:
    "Create multiple-choice and essay exams from PDFs or notes, run timed proctored tests in any language, and deliver instant scorecards and certificates.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600;700&display=swap"
        />
      </head>
      <body
        className="antialiased text-slate-900 bg-[#faf9f6] selection:bg-indigo-600 selection:text-white"
        style={{ fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif" }}
      >
        {children}
      </body>
    </html>
  );
}
