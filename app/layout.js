import { Fraunces } from "next/font/google";
import { Toaster } from "react-hot-toast";
import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { ConfirmProvider } from "@/components/ConfirmProvider";
import "./globals.css";
import Chatbot from "@/components/Chatbot"

const heading = Fraunces({ subsets: ["latin"], variable: "--font-heading" });

export const metadata = { title: "CaterHere", description: "Book catering for any event" };

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-theme="caterhere" className={heading.variable}>
      <body>
        <ConfirmProvider>
          <Navbar />
          {children}
          <Footer />
          <Chatbot />
          <Toaster position="top-center" />
        </ConfirmProvider>
      </body>
    </html>
  );
}