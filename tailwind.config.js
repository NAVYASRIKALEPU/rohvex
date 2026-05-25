/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        cyber: {
          bg: '#080a13',
          panel: 'rgba(15, 23, 42, 0.45)',
          border: 'rgba(255, 255, 255, 0.08)',
          'border-neon': 'rgba(6, 182, 212, 0.3)',
          'border-neon-purple': 'rgba(168, 85, 247, 0.3)',
        },
      },
      fontFamily: {
        sans: ['Inter', 'Outfit', 'sans-serif'],
        mono: ['Fira Code', 'Courier New', 'monospace'],
      },
      animation: {
        'pulse-glow': 'pulseGlow 2s infinite ease-in-out',
        'float': 'float 4s ease-in-out infinite',
        'typing': 'typing 1.4s infinite',
        'shimmer': 'shimmer 2s infinite linear',
        'border-pulse': 'borderPulse 4s infinite linear',
      },
      keyframes: {
        pulseGlow: {
          '0%, 100%': { transform: 'scale(1)', filter: 'drop-shadow(0 0 5px rgba(6, 182, 212, 0.6))' },
          '50%': { transform: 'scale(1.03)', filter: 'drop-shadow(0 0 15px rgba(168, 85, 247, 0.8))' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        typing: {
          '0%, 100%': { transform: 'translateY(0px)', opacity: 0.4 },
          '28%': { transform: 'translateY(-5px)', opacity: 1 },
          '56%': { transform: 'translateY(0px)', opacity: 0.4 },
        },
        shimmer: {
          '100%': { transform: 'translateX(100%)' },
        },
        borderPulse: {
          '0%, 100%': { borderColor: 'rgba(6, 182, 212, 0.3)' },
          '50%': { borderColor: 'rgba(168, 85, 247, 0.5)' },
        }
      },
      boxShadow: {
        'neon-cyan': '0 0 10px rgba(6, 182, 212, 0.4), 0 0 20px rgba(6, 182, 212, 0.1)',
        'neon-purple': '0 0 10px rgba(168, 85, 247, 0.4), 0 0 20px rgba(168, 85, 247, 0.1)',
        'neon-emerald': '0 0 10px rgba(16, 185, 129, 0.4), 0 0 20px rgba(16, 185, 129, 0.1)',
        'glass': '0 8px 32px 0 rgba(0, 0, 0, 0.37)',
      },
      backdropBlur: {
        'xs': '2px',
      }
    },
  },
  plugins: [],
}
