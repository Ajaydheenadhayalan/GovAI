import "./globals.css";

export const metadata = {
  title: "GovAI — Government Scheme Assistant",
  description:
    "AI-powered assistant that helps Indian citizens discover the government schemes they're actually eligible for.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
