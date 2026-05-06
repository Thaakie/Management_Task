/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        // Color palette from ColorHunt: https://colorhunt.co/palette/546b4199ad7adcccacfff8ec
        primary: {
          DEFAULT: "#546B41", // Deep green - main brand color
          light: "#6B8A5A",
          dark: "#3D4F2F",
        },
        secondary: {
          DEFAULT: "#99AD7A", // Sage green - secondary color
          light: "#B5C99A",
          dark: "#7A8F60",
        },
        accent: {
          DEFAULT: "#DCCCAC", // Warm beige - accent color
          light: "#E8DCC4",
          dark: "#C4B896",
        },
        'background': {
          DEFAULT: "#FFF8EC", // Cream white - background
          light: "#FFFEF9",
          dark: "#F5ECD8",
        },
        'text': {
          DEFAULT: "#2D3B24", // Dark green-gray - text color
          light: "#5A6B4F",
          dark: "#1A2314",
        },
      },
      fontFamily: {
        sans: ["Cause", "Inter", "system-ui", "sans-serif"],
        display: ["Cause", "Playfair Display", "serif"],
      },
      boxShadow: {
        soft: "0 4px 20px -2px rgba(84, 107, 65, 0.1)",
        medium: "0 6px 24px -4px rgba(84, 107, 65, 0.15)",
        large: "0 10px 40px -6px rgba(84, 107, 65, 0.2)",
      },
      borderRadius: {
        soft: "12px",
        medium: "16px",
        large: "24px",
      },
    },
  },
  plugins: [],
};
