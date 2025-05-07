import type { Config } from "tailwindcss";
import lineClamp from '@tailwindcss/line-clamp'

export default {
  content: ["./src/**/*.{html,js,jsx,ts,tsx}"],
  theme: {
    extend: {
      animation: {
        'float-slow': 'float 8s ease-in-out infinite',
        'float-medium': 'float 6s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-20px)' },
        }
      },
      colors: {
        customSalmon: '#FA8072', 
      },
    },
  },
  plugins: [lineClamp],
} satisfies Config;
