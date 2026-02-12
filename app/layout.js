import "./globals.css";

export const metadata = {
  title: "Learning Plan App",
  description: "AI-powered personalized learning plans with 1:1 tutor sessions",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
