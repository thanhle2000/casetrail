import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
import { AnimateUIProvider } from "@animate-ui/react/provider";
import { ReducedMotionConfig } from "@animate-ui/react/utils/motion";
import { TooltipProvider } from "@/components/ui/tooltip";
import { BRAND } from "@/lib/brand";

const geist = Geist({ variable: "--font-geist-sans", subsets: ["latin", "latin-ext", "vietnamese"] });

export const metadata: Metadata = {
  title: { default: BRAND.name, template: `%s · ${BRAND.name}` },
  description: BRAND.tagline,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geist.variable} h-full antialiased`}>
      <body className="min-h-full">
        <AnimateUIProvider tempo={1.1}>
          <ReducedMotionConfig>
            <TooltipProvider>{children}</TooltipProvider>
          </ReducedMotionConfig>
        </AnimateUIProvider>
      </body>
    </html>
  );
}
