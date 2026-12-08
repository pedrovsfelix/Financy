import tailwindcssAnimate from "tailwindcss-animate";

/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ["class"],
  content: ["./index.html", "./src/**/*.{ts,tsx,js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      colors: {
        brand: {
          dark: "#124B2B",
          base: "#1F6F43",
        },
        gray: {
          100: "#F8F9FA",
          200: "#E5E7EB",
          300: "#D1D5DB",
          400: "#9CA3AF",
          500: "#6B7280",
          600: "#4B5563",
          700: "#374151",
          800: "#111827",
        },
        black: "#000000",
        white: "#FFFFFF",
        danger: "#EF4444",
        success: "#19AD70",
        blue: {
          dark: "#1D4ED8",
          base: "#2563EB",
          light: "#DBEAFE",
        },
        purple: {
          dark: "#7E22CE",
          base: "#9333EA",
          light: "#F3E8FF",
        },
        pink: {
          dark: "#BE185D",
          base: "#DB2777",
          light: "#FCE7F3",
        },
        red: {
          dark: "#B91C1C",
          base: "#DC2626",
          light: "#FEE2E2",
        },
        orange: {
          dark: "#C2410C",
          base: "#EA580C",
          light: "#FFEDD5",
        },
        yellow: {
          dark: "#A16207",
          base: "#CA8A04",
          light: "#F7F3CA",
        },
        green: {
          dark: "#15803D",
          base: "#16A34A",
          light: "#E0FAE9",
        },
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
    },
  },
  plugins: [tailwindcssAnimate],
};
