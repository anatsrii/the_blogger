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
        sans: ['-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'Roboto', 'sans-serif'],
      },
      colors: {
        primary: {
          DEFAULT: '#4a9eff',
          hover: '#6ab2ff',
        },
        bg: '#1a1a2e',
        surface: '#2a2a4a',
        'surface-hover': '#3a3a5a',
        border: '#4a4a6a',
        text: {
          DEFAULT: '#c6c6dc',
          muted: '#8a8aac',
          heading: '#e6e6fc',
        },
      },
    },
  },
  plugins: [],
};

export default config;
