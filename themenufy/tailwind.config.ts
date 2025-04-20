import type { Config } from "tailwindcss";
import lineClamp from '@tailwindcss/line-clamp'

export default {
  content: ["./src/**/*.{html,js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        customSalmon: '#FA8072', 
      },
    },
  },
  plugins: [lineClamp],
} satisfies Config;
