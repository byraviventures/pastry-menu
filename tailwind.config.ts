import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./pages/**/*.{js,ts,jsx,tsx,mdx}", // safe extra
    "./src/**/*.{js,ts,jsx,tsx,mdx}",   // safe extra
  ],
  theme: {
    extend: {
      colors: {
        brand: "#C49B63",  
        brandDark: "#9C7A4E",
        surface: "#FFFDF7",
        surfaceAlt: "#F7F3EB",
        line: "#E5E7EB",
        text: "#1F2937",
        textMuted: "#6B7280",
        selectedBg: "#121146",
        selectedText: "#ede0d1"
      },
    },
  },
  plugins: [],
};
export default config;