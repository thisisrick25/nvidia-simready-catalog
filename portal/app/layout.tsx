import type { Metadata } from "next";
import { Analytics } from "@vercel/analytics/react";
import Script from "next/script";
import "./globals.css";

export const metadata: Metadata = {
  title: "SimReady Catalog Explorer – NVIDIA OpenUSD Asset Analytics",
  description:
    "Interactive data visualization and catalog explorer for NVIDIA SimReady OpenUSD 3D simulation assets: 2,919 assets, 517.85 GB, PhysX/MuJoCo/Newton physics, and Robotics-Prop validation.",
  metadataBase: new URL("https://swapnaneel.me"),
  alternates: {
    canonical: "/projects/nvidia-simready-catalog",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta name="theme-color" content="#6C50F6" />
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){var ids=['lavender-press','newsprint','night-edition','gazette-mono','swiss-poster','forest-ochre','riso-pastel','nvidia-simready'];var t='lavender-press';try{var s=localStorage.getItem('folio.theme.v1');if(ids.indexOf(s)>-1)t=s;}catch(e){}document.documentElement.setAttribute('data-theme',t);})();`,
          }}
        />
      </head>
      {/* <!-- Google tag (gtag.js) --> */}
      <Script
        async
        src="https://www.googletagmanager.com/gtag/js?id=G-HVS1V1YG5Z"
      />
      <Script id="google-analytics" strategy="afterInteractive">
        {`window.dataLayer = window.dataLayer || [];
        function gtag(){dataLayer.push(arguments);}
        gtag('js', new Date());

        gtag('config', 'G-HVS1V1YG5Z');`}
      </Script>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
