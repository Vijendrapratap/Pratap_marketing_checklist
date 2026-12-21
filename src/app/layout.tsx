import type { Metadata } from "next";
import "@fontsource-variable/plus-jakarta-sans";
import "./globals.css";
import "./workspace.css";

export const metadata: Metadata = {
  title: "Growth OS · Daily checklist",
  description: "Daily marketing and sales routines for every brand you run.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
