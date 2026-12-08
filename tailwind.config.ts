import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        trust: { DEFAULT: "#2563EB", 50: "#EFF6FF", 100: "#DBEAFE", 600: "#2563EB", 700: "#1D4ED8" },
        energy: { DEFAULT: "#F97316", 50: "#FFF7ED", 100: "#FFEDD5", 600: "#EA580C" },
        navy: { DEFAULT: "#0F172A", 800: "#1E293B", 950: "#0B1220" },
        emerald: { DEFAULT: "#10B981", 50: "#ECFDF5", 100: "#D1FAE5", 600: "#059669" },
        canvas: "#E6EBF2",
        surface: "#EFF3F8",
      },
      fontFamily: {
        heading: ["var(--font-heading)", "system-ui", "sans-serif"],
        body: ["var(--font-body)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        soft: "0 1px 2px rgba(15,23,42,0.04), 0 8px 24px -12px rgba(15,23,42,0.12)",
        lift: "0 2px 4px rgba(15,23,42,0.04), 0 18px 40px -18px rgba(37,99,235,0.35)",
      },
      keyframes: {
        "soft-pulse": {
          "0%, 100%": { transform: "scale(1)", opacity: "0.6" },
          "50%": { transform: "scale(1.35)", opacity: "0" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-6px)" },
        },
        tape: {
          from: { transform: "translateX(0)" },
          to: { transform: "translateX(-50%)" },
        },
      },
      animation: {
        "soft-pulse": "soft-pulse 2.2s ease-in-out infinite",
        float: "float 4s ease-in-out infinite",
        tape: "tape 40s linear infinite",
        "tape-reverse": "tape 40s linear infinite reverse",
      },
    },
  },
  plugins: [],
};

export default config;
