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
        // Core 2036 Spatial Ceramic Palette
        canvas: "#F4F6FA",
        "surface-bright": "#F8F9FF",
        "surface-low": "#EFF3FF",
        "surface-high": "#DFE9FC",
        "surface-card": "#FFFFFF",
        obsidian: "#0F172A",
        "ink-secondary": "#475569",
        "ink-muted": "#64748B",
        emerald: {
          DEFAULT: "#10B981",
          soft: "#D1FAE5",
          deep: "#065F46",
        },
        cyan: {
          DEFAULT: "#06B6D4",
          soft: "#CFFAFE",
          deep: "#155E75",
        },
        amber: {
          DEFAULT: "#F59E0B",
          soft: "#FEF3C7",
          deep: "#92400E",
        },
        rose: {
          DEFAULT: "#EF4444",
          soft: "#FEE2E2",
          deep: "#991B1B",
        },
      },
      fontFamily: {
        sans: ["var(--font-plus-jakarta)", "Plus Jakarta Sans", "sans-serif"],
        mono: ["var(--font-jetbrains-mono)", "JetBrains Mono", "monospace"],
      },
      fontSize: {
        // Strict minimum 14px floor for all labels, badges, and mono telemetry
        xs: ["0.875rem", { lineHeight: "1.35" }], // 14px
        sm: ["0.875rem", { lineHeight: "1.45" }], // 14px
        label: ["0.875rem", { lineHeight: "1.35", letterSpacing: "0.06em" }], // 14px
        // 17px-18px body text globally
        base: ["1.0625rem", { lineHeight: "1.65" }], // 17px
        lg: ["1.125rem", { lineHeight: "1.65" }], // 18px
        xl: ["1.25rem", { lineHeight: "1.4" }], // 20px
        "2xl": ["1.5rem", { lineHeight: "1.25" }], // 24px
        "3xl": ["2.25rem", { lineHeight: "1.15", letterSpacing: "-0.02em" }], // 36px
        "4xl": ["3rem", { lineHeight: "1.08", letterSpacing: "-0.03em" }], // 48px
      },
      borderRadius: {
        squircle: "28px",
        inner: "18px",
      },
      boxShadow: {
        ceramic:
          "0 12px 32px -4px rgba(15, 23, 42, 0.06), 0 4px 12px -2px rgba(15, 23, 42, 0.02)",
        "ceramic-lg":
          "0 24px 50px -12px rgba(15, 23, 42, 0.08), 0 4px 16px -2px rgba(15, 23, 42, 0.02)",
        "ceramic-pill":
          "0 12px 28px -6px rgba(15, 23, 42, 0.18), 0 2px 6px -1px rgba(15, 23, 42, 0.06)",
      },
    },
  },
  plugins: [],
};

export default config;
