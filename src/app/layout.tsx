import type { Metadata } from "next";
import { Poppins, Source_Serif_4 } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { Navbar } from "@/components/navbar";

const poppins = Poppins({ 
    subsets: ['latin'], 
    weight: ['300', '400', '500', '600', '700'],
    variable: '--font-poppins'
});

const sourceSerif = Source_Serif_4({ 
    subsets: ['latin'],
    variable: '--font-source-serif',
    style: ['normal', 'italic']
});

export const metadata: Metadata = {
    title: "Veridex Sentinel - Liquid Glass Data Forensics",
    description: "Advanced AI Forensics & Immutable Takedowns.",
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en" className="dark">
            <body className={`${poppins.variable} ${sourceSerif.variable} font-sans bg-black text-white`}>
                <AuthProvider>
                    <Navbar />
                    {children}
                </AuthProvider>
            </body>
        </html>
    );
}
