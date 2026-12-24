import { Toaster } from "react-hot-toast";
import "./globals.css";
import Navbar from "@/components/Navbar";
export const metadata = { title: "CaterHere", description: "Book catering for any event" };

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-theme="caterhere">
      <body>
        <Navbar />
        {children}
        <Toaster position="top-center" />
      </body>
    </html>
  );
}
