import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        void: "#0A0A0A",
        lime: {
          50: "#f7fee7",
          100: "#ecfccb",
          200: "#d9f99d",
          300: "#c7f758",
          400: "#B6F500",
          500: "#9cd400",
          600: "#78a600",
        },
        lr: {
          primary50: "#f6f6f9",
          primary100: "#ededf3",
          primary200: "#d4d6e2",
          primary500: "#64699b",
          primary800: "#343750",
          primary900: "#2a2b3c",
          primary950: "#181925",
          secondary50: "#f7f7f8",
          secondary100: "#eeeff1",
          secondary200: "#d8dade",
          secondary500: "#6b7280",
          neutral50: "#f7f7f7",
          neutral100: "#f0f0f0",
          neutral600: "#6b6b6b",
          neutral950: "#171717",
        },
      },
      fontFamily: {
        sans: [
          "var(--font-geist-sans)",
          "Geist Variable",
          "Geist",
          "system-ui",
          "sans-serif",
        ],
        display: [
          "var(--font-geist-sans)",
          "Geist Variable",
          "Geist",
          "system-ui",
          "sans-serif",
        ],
        mono: ["var(--font-geist-mono)", "Geist Mono Variable", "monospace"],
      },
      boxShadow: {
        "lr-soft": "rgba(0, 0, 0, 0.04) 0px 1px 4px 0px",
        "lr-xl": "rgba(24, 25, 37, 0.04) 0px 8px 20px 0px",
      },
    },
  },
  plugins: [],
};

export default config;
