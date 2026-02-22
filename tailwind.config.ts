import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      fontFamily: {
        arcade: ["var(--font-arcade)", "monospace"],
        body: ["var(--font-body)", "monospace"]
      },
      colors: {
        swamp: {
          900: "#08130f",
          800: "#0f2119",
          700: "#174129",
          600: "#1f5b35"
        },
        slime: {
          500: "#45d96f",
          400: "#83ff8d"
        },
        portal: {
          500: "#1ca9f0",
          400: "#4fe2ff"
        },
        ember: {
          500: "#ff5c39",
          400: "#ff8a5b"
        }
      },
      boxShadow: {
        glow: "0 0 0 2px rgba(131,255,141,0.35), 0 0 16px rgba(131,255,141,0.2)"
      }
    }
  },
  plugins: []
};

export default config;
