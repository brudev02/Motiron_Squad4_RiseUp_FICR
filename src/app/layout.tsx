
import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";
import { INICIALIZAR_TEMA } from "@/lib/tema";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Adgestion",
  description: "Organização e controle para suas licenças",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" data-theme="light" suppressHydrationWarning data-scroll-behavior="smooth" className={`${poppins.variable} h-full antialiased`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: INICIALIZAR_TEMA }} />
      </head>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
