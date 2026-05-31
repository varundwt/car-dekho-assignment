import type { Metadata } from "next";
import "./globals.css";
import ThemeToggle from "@/components/ThemeToggle";

export const metadata: Metadata = {
  title: "AI Car Matchmaker - Find Your Perfect Car",
  description:
    "Discover the ideal car for you using AI-powered recommendations. Compare features, prices, and get expert insights on Indian market cars.",
  keywords: "car recommendation, India cars, car comparison, AI matchmaker",
  openGraph: {
    title: "AI Car Matchmaker",
    description: "Find your perfect car with AI-powered recommendations",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;600;700&display=swap" rel="stylesheet" />
      </head>
      <body className="antialiased bg-slate-50 text-slate-950 dark:bg-slate-950 dark:text-slate-100">
        <div className="min-h-screen flex flex-col">
          <header className="w-full border-b border-slate-200 bg-white/80 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-950/80">
            <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-indigo-600 to-blue-500 flex items-center justify-center text-white font-bold shadow-md">AC</div>
                <div>
                  <div className="font-semibold text-lg">AI Car Matchmaker</div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">Find the right car, faster</div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <nav className="hidden md:flex items-center gap-6 text-sm text-gray-700 dark:text-gray-300">
                  <a className="hover:underline" href="#">Home</a>
                  <a className="hover:underline" href="#">Compare</a>
                  <a className="hover:underline" href="#">About</a>
                </nav>
                <ThemeToggle />
              </div>
            </div>
          </header>

          <main className="flex-1">
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
