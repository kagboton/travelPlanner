import "./globals.css";
export const metadata = {
  title: "Puerto Plata entre amis",
  robots: { index: false, follow: false },
  referrer: "no-referrer" as const,
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr-CA">
      <body>{children}</body>
    </html>
  );
}
