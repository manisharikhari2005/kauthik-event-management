import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eef4ff",
          100: "#dbe6ff",
          200: "#bed1ff",
          300: "#94b2ff",
          400: "#6488ff",
          500: "#3f61f5",
          600: "#2c45e0",
          700: "#2436b4",
          800: "#22308f",
          900: "#212e72",
        },
      },
    },
  },
  plugins: [],
};

export default config;
