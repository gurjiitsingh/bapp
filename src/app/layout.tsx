import "@/app/globals.css";
import { Lato } from "next/font/google";
import { Toaster } from "react-hot-toast";
const lato = Lato({
  subsets: ["latin"],
  weight: ["400", "700"],
});

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
      <html lang="en" translate="no">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Days+One&family=Dosis&family=Quicksand&display=swap"
          rel="stylesheet"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Dosis:wght@600&display=swap"
          rel="stylesheet"
        />
      </head>

      <body className={`${lato.className} bg-white text-[#2b2b2b]`} suppressHydrationWarning>
      {children}
      
<Toaster
  position="top-center"
  reverseOrder={false}
  toastOptions={{
    duration: 3000,
    style: {
      background: "#252525",
      color: "#ffffff",
      border: "1px solid #444444",
      padding: "12px 16px",
      borderRadius: "10px",
      fontSize: "14px",
      fontWeight: "500",
    },
    success: {
      iconTheme: {
        primary: "#22c55e",
        secondary: "#ffffff",
      },
    },
    error: {
      iconTheme: {
        primary: "#ef4444",
        secondary: "#ffffff",
      },
    },
  }}
/>
      
      </body>
    </html>
  );
}