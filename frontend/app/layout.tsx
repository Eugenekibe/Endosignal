import type { Metadata } from "next";
import "./globals.css";
import { LanguageProvider } from "./providers";

export const metadata: Metadata = {
  title: "ENDOSIGNAL",
  description: "Explainable symptom screening and clinician decision support",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <LanguageProvider>{children}</LanguageProvider>
      </body>
    </html>
  );
}
