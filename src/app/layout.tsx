import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "LeadClose-AI — Close every visitor", template: "%s | LeadClose-AI" },
  description: "AI sales conversations that turn website visitors into qualified leads.",
  applicationName: "LeadClose-AI"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
