import nativewindPreset from "nativewind/preset";

/**
 * Tailwind CSS configuration with NativeWind preset support.
 * @module tailwind.config
 */

/**
 * Default Tailwind config: scans the app's source folders, uses class-based dark mode,
 * and exposes the Outfit font family via the `font-outfit` utility.
 *
 * @type {import('tailwindcss').Config}
 */
export default {
  darkMode: "class",
  content: [
    "app/**/*.{js,jsx,ts,tsx}",
    "components/**/*.{js,jsx,ts,tsx}",
    "screens/**/*.{js,jsx,ts,tsx}",
    "shared/**/*.{js,jsx,ts,tsx}",
    "stores/**/*.{js,jsx,ts,tsx}"
  ],
  presets: [
    nativewindPreset
  ],
  plugins: [],
  theme: {
    extend: {
      fontFamily: {
        outfit: [
          "Outfit",
          "sans-serif"
        ],
      },
    },
  }
};
