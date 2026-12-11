import "./globals.css";
import { AppApolloProvider } from "@/providers/apollo-provider";
import { ThemeProvider } from "@/providers/theme-provider";
import { themeInitScript } from "@/lib/theme-script";
import { Inter } from "next/font/google";
import { cn } from "@/lib/utils";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn("h-full antialiased", "font-sans", inter.variable)}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="flex min-h-full flex-col">
        <ThemeProvider>
          <AppApolloProvider>{children}</AppApolloProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
