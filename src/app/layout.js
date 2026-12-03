import "./globals.css";

export const metadata = {
  title: "CodeLens AI — Real-Time Streaming Code Reviewer",
  description: "Purpose-built AI code review assistant with server-side streaming analysis, bug detection, and refactored code suggestions.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased selection:bg-indigo-500/30 selection:text-indigo-200">
        {children}
      </body>
    </html>
  );
}
