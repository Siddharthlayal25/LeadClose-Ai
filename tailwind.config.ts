import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: "#111827",
        paper: "#FAFAF8",
        line: "#E7E7E5",
        mint: "#DDF7E9",
        emerald: { 450: "#10A574" }
      },
      boxShadow: {
        soft: "0 18px 60px rgba(15, 23, 42, 0.07)",
        card: "0 8px 30px rgba(15, 23, 42, 0.045)"
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"]
      }
    }
  },
  plugins: []
};
export default config;
