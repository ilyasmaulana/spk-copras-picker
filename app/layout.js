import "./globals.css";

export const metadata = {
  title: "SPK COPRAS — Pemilihan Picker Terbaik",
  description: "Sistem Pendukung Keputusan pemilihan picker terbaik dengan metode COPRAS",
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
