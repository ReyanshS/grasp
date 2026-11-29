import type { Metadata, Viewport } from "next";
import { Figtree } from "next/font/google";
import "@/styles/globals.css";
import { UploadQueueRunner } from "@/components/UploadQueueRunner";

const figtree = Figtree({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-figtree",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Grasp",
  description: "Practice speaking English with friends.",
  applicationName: "Grasp",
  appleWebApp: {
    capable: true,
    title: "Grasp",
    statusBarStyle: "default",
  },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FFFFFF" },
    { media: "(prefers-color-scheme: dark)", color: "#121212" },
  ],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={figtree.variable}>
      <body>
        {/* Phone-width app column. On wide screens it sits centered on the desktop backdrop. */}
        <div className="relative mx-auto flex min-h-dvh w-full max-w-app flex-col overflow-x-clip bg-canvas">{children}</div>
        {/* Uploads anything saved on this phone that hasn't reached the server yet. */}
        <UploadQueueRunner />
      </body>
    </html>
  );
}
