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
        bg: "var(--bg)",
        surface: "var(--surface)",
        ink: "var(--ink)",
        muted: "var(--muted)",
        line: "var(--line)",
        brand: {
          DEFAULT: "var(--brand)",
          ink: "var(--brand-ink)",
        },
        soft: "var(--soft)",
        ok: {
          DEFAULT: "var(--ok)",
          bg: "var(--ok-bg)",
        },
        warn: {
          DEFAULT: "var(--warn)",
          bg: "var(--warn-bg)",
        },
        crit: {
          DEFAULT: "var(--crit)",
          bg: "var(--crit-bg)",
        },
        info: {
          DEFAULT: "var(--info)",
          bg: "var(--info-bg)",
        },
      },
      borderRadius: {
        control: "10px",
        card: "14px",
        hero: "18px",
      },
      boxShadow: {
        sheet: "var(--shadow)",
      },
      fontFamily: {
        sans: ["var(--font-manrope)", "var(--font-noto-kufi)", "system-ui", "sans-serif"],
        arabic: ["var(--font-noto-kufi)", "var(--font-manrope)", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
