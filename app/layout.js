import "./globals.css";

export const metadata = {
  title: "RST App",
  description: "A minimal Next.js starter app",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
