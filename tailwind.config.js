/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        background: "#0a0e17",
        surface: "#111827",
        card: "#151d2e",
        border: "#1f2a40",
        primary: "#22d3ee",
        accent: "#818cf8",
        success: "#34d399",
        danger: "#f87171",
        warning: "#fbbf24",
        muted: "#64748b",
      },
      fontFamily: {
        mono: ["JetBrains Mono", "ui-monospace", "monospace"],
      },
    },
  },
  plugins: [],
};
