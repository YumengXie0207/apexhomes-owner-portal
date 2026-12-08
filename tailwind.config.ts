import type { Config } from "tailwindcss";

/**
 * Design tokens recovered verbatim from the original ApexHomes Owner Portal build.
 * Values were read out of the deployed stylesheet, so they match the original 1:1.
 */
const config: Config = {
  darkMode: ["class"],
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-body)", "Georgia", "serif"],
        display: ["var(--font-display)", "Georgia", "serif"],
      },
      colors: {
        // Surfaces
        bg: "#F3F5EC",
        bg2: "#FFFFFF",
        surface: "#FFFFFF",
        surface2: "#EDF2E3",
        surface3: "#CFDCB2",
        sidebar: "#DFE9C9",
        cream: "#E6EFD4",

        // Brand (the "gold" scale is the olive/green accent used throughout)
        gold: {
          DEFAULT: "#4C6A2A",
          bright: "#6C8B3D",
          deep: "#37521E",
        },
        onGold: "#FFFFFF",

        // Type
        ink: {
          DEFAULT: "#1D2515",
          2: "#515944",
          3: "#7E8770",
        },

        // Lines
        line: "rgba(36,46,26,.12)",
        lineStrong: "rgba(36,46,26,.2)",

        // Status
        good: "#4C6A2A",
      },
      boxShadow: {
        lux: "0 24px 60px -22px rgba(45,55,35,.18)",
        luxsm: "0 10px 30px -16px rgba(45,55,35,.12)",
        goldglow: "0 12px 30px -12px rgba(76,106,42,.45)",
      },
      keyframes: {
        rise: {
          "0%": { opacity: "0", transform: "translateY(14px)" },
          "100%": { opacity: "1", transform: "none" },
        },
        // Slow heartbeat on the "current milestone" dot.
        beat: {
          "0%, 100%": { transform: "scale(1)", opacity: "1" },
          "50%": { transform: "scale(.55)", opacity: ".5" },
        },
        // Expanding halo behind live/active indicators.
        pulsering: {
          "0%": { transform: "scale(.7)", opacity: ".6" },
          "70%": { transform: "scale(2.4)", opacity: "0" },
          "100%": { opacity: "0" },
        },
        pop: {
          "0%": { opacity: "0", transform: "scale(.94) translateY(12px)" },
          "100%": { opacity: "1", transform: "none" },
        },
        fade: {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
      },
      animation: {
        rise: "rise .6s cubic-bezier(.22,.61,.36,1) forwards",
        beat: "beat 1.6s cubic-bezier(.22,.61,.36,1) infinite",
        pulsering: "pulsering 1.9s cubic-bezier(.22,.61,.36,1) infinite",
        pop: "pop .35s cubic-bezier(.22,.61,.36,1)",
        fade: "fade .3s ease",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};

export default config;
