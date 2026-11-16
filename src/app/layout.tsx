import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/lib/theme";
import { OrderDrawerProvider } from "@/lib/order-drawer";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const jetbrainsMono = JetBrains_Mono({ variable: "--font-jetbrains-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Dry Run — Practise the trade before you make it",
  description: "A personal paper-trading terminal for US stocks and ETFs.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrainsMono.variable} h-full`} suppressHydrationWarning>
      <body className="min-h-full font-sans antialiased" suppressHydrationWarning>
        <ThemeProvider>
          <OrderDrawerProvider>{children}</OrderDrawerProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
