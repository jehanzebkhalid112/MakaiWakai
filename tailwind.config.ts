import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        sunshine: '#FFC900',
        golden: '#FFB800',
        cheese: '#FFE15A',
        chocolate: '#401A0A',
        'chocolate-soft': '#6B3A1E',
        cream: '#FFF1C9',
        softwhite: '#FFFCF5',
        flame: '#E94E1B',
        'bbq': '#9A3412',
      },
      fontFamily: {
        display: ['var(--font-display)', 'Fredoka', 'Baloo 2', 'system-ui', 'sans-serif'],
        body: ['var(--font-body)', 'Nunito', 'Poppins', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        sticker: '0 6px 0 #401A0A, 0 16px 30px rgba(64,26,10,0.18)',
        softsticker: '0 4px 0 rgba(64,26,10,0.85), 0 12px 24px rgba(64,26,10,0.12)',
        glow: '0 0 0 8px rgba(255,201,0,0.22), 0 18px 40px rgba(64,26,10,0.18)',
      },
      borderRadius: {
        blob: '48% 52% 43% 57% / 55% 42% 58% 45%',
        blob2: '38% 62% 55% 45% / 46% 38% 62% 54%',
      },
      keyframes: {
        bob: {
          '0%,100%': { transform: 'translateY(0) rotate(-1deg)' },
          '50%': { transform: 'translateY(-10px) rotate(1deg)' },
        },
        wiggle: {
          '0%,100%': { transform: 'rotate(-3deg)' },
          '50%': { transform: 'rotate(3deg)' },
        },
        float: {
          '0%,100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-16px)' },
        },
        pop: {
          '0%': { transform: 'scale(0.7)', opacity: '0' },
          '70%': { transform: 'scale(1.06)', opacity: '1' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        shimmer: {
          '0%': { backgroundPosition: '200% center' },
          '100%': { backgroundPosition: '-200% center' },
        },
        kernelFall: {
          '0%': { transform: 'translateY(-40px) rotate(0deg)', opacity: '0' },
          '10%': { opacity: '1' },
          '100%': { transform: 'translateY(105vh) rotate(540deg)', opacity: '0' },
        },
        sauceDrip: {
          '0%': { transform: 'translateY(-12px) scaleY(0.6)', opacity: '0' },
          '40%': { opacity: '1' },
          '100%': { transform: 'translateY(50px) scaleY(1.2)', opacity: '0' },
        },
      },
      animation: {
        bob: 'bob 3s ease-in-out infinite',
        wiggle: 'wiggle 2.4s ease-in-out infinite',
        float: 'float 4s ease-in-out infinite',
        pop: 'pop 0.45s cubic-bezier(0.34,1.56,0.64,1) both',
        shimmer: 'shimmer 3s linear infinite',
        'kernel-fall': 'kernelFall 3.2s linear infinite',
        'sauce-drip': 'sauceDrip 2.4s ease-in infinite',
      },
    },
  },
  plugins: [],
};

export default config;
