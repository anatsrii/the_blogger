import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        serif: ['"Source Serif 4"', '"Noto Serif Thai"', 'Georgia', 'serif'],
        sans: ['-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'Roboto', 'sans-serif'],
      },
      colors: {
        primary: {
          DEFAULT: '#4a9eff',
          hover: '#6ab2ff',
        },
        background: '#fafafa',
        surface: '#ffffff',
        border: '#e5e5e5',
        text: {
          DEFAULT: '#2d2d2d',
          muted: '#6b6b6b',
          heading: '#1a1a1a',
        },
      },
    },
  },
  plugins: [],
};

export default config;
