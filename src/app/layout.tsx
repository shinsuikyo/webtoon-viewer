import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, DM_Sans } from "next/font/google";
import { TRPCProvider } from "@/trpc/Provider";
import { SocketProvider } from "@/components/SocketProvider";
import { NextSSRPlugin } from "@uploadthing/react/next-ssr-plugin";
import { extractRouterConfig } from "uploadthing/server";
import { ourFileRouter } from "@/app/api/uploadthing/core";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  display: "swap",
});

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Webtoon Viewer",
  description: "Scroll through webtoon panels in a seamless reading experience.",
  openGraph: {
    title: "Webtoon Viewer",
    description: "Scroll through webtoon panels in a seamless reading experience.",
    type: "website",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="touch-pan-y" data-theme="webtoon">
      <body
        className={`${plusJakarta.variable} ${dmSans.variable} font-sans antialiased`}
      >
        <NextSSRPlugin
          /**
           * The `extractRouterConfig` will extract the route config from the router
           * so we don't have to pass the full router config to the client.
           */
          routerConfig={extractRouterConfig(ourFileRouter)}
        />
        <TRPCProvider>
          <SocketProvider>{children}</SocketProvider>
        </TRPCProvider>
      </body>
    </html>
  );
}
