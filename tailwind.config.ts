import type { Config } from "tailwindcss";

const config: Config = {
    content: [
        "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
        "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
        "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    ],
    theme: {
        extend: {
            colors: {
                background: "#000000",
                foreground: "#ffffff",
                primary: {
                    DEFAULT: "#38BDF8", // Electric Blue
                    foreground: "#000000",
                },
                secondary: {
                    DEFAULT: "#1e1e1e",
                    foreground: "#ffffff",
                },
                destructive: {
                    DEFAULT: "#F87171", // Coral Red
                    foreground: "#000000",
                },
                muted: {
                    DEFAULT: "#2a2a2a",
                    foreground: "#a3a3a3",
                },
                accent: {
                    DEFAULT: "#38BDF8",
                    foreground: "#000000",
                },
                card: {
                    DEFAULT: "rgba(20, 20, 20, 0.4)",
                    foreground: "#ffffff"
                },
                "antigravity-orb": "#38BDF8",
                "antigravity-bg": "#000000",
                border: "hsl(var(--border))",
                input: "hsl(var(--input))",
                ring: "hsl(var(--ring))",
            },
            backgroundImage: {
                "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
                "gradient-conic":
                    "conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))",
            },
            fontFamily: {
                sans: ['var(--font-poppins)', 'sans-serif'],
                serif: ['var(--font-source-serif)', 'serif'],
            },
        },
    },
    plugins: [],
};
export default config;
