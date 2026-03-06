const colors = require('tailwindcss/colors')

module.exports = {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Use Tailwind's `sky` palette as the project's primary color.
        primary: {
          DEFAULT: colors.sky[500],
          600: colors.sky[600],
        },
      },
    },
  },
  plugins: [],
}
