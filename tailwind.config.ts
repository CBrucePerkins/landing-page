import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    // Blog post styling lives at the root, and posts can use classes too.
    "./mdx-components.tsx",
    "./content/**/*.mdx",
  ],
  theme: {
    extend: {
      colors: {
        brand: { DEFAULT: "#002499", dark: "#001E80", soft: "#EEF2FF" },
        ink: "#0B1026",
      },
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
        "gradient-conic":
          "conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))",
      },
    },
  },
  plugins: [],
};
export default config;
