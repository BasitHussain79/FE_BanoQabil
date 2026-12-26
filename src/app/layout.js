import "./globals.css";

export const metadata = {
  title: "BlogDash — Auth-Protected Blog & Dashboard",
  description: "A beginner-friendly Next.js App Router blog with auth, API routes, and React Hook Form.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-background font-sans text-foreground">
        {children}
      </body>
    </html>
  );
}
