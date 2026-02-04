/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      animation: {
        'slide-in': 'slideIn 0.2s ease-out',
        'fade-in': 'fadeIn 0.3s ease-out',
      },
      keyframes: {
        slideIn: {
          '0%': { transform: 'translateY(-10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
      },
      fontFamily: {
        serif: ['Crimson Pro', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      lineHeight: {
        relaxed: '1.75',
        loose: '2',
      },
      letterSpacing: {
        wider: '0.02em',
        wide: '0.01em',
      },
      colors: {
        // Primary: Eucalyptus Green - soft, calming greens with blue undertones
        eucalyptus: {
          50: '#F2F7F5',
          100: '#E5F0EB',
          200: '#C8E0D6',
          300: '#A8CFBF',
          400: '#88BEA8',
          500: '#6BA890',
          600: '#568A76',
          700: '#446D5E',
          800: '#335145',
          900: '#22362D',
          950: '#111B17',
        },
        // Primary: Warm Sand - welcoming, grounded earth tones
        sand: {
          50: '#FDFCFA',
          100: '#F9F6F1',
          200: '#F5F1ED',
          300: '#EDE6DC',
          400: '#E3D7C7',
          500: '#D4C4AE',
          600: '#C0AD94',
          700: '#A8937A',
          800: '#8B7860',
          900: '#6B5A47',
          950: '#403629',
        },
        // Secondary: Deep Forest - grounding, protective darker greens
        forest: {
          50: '#F0F3F1',
          100: '#DEE6E1',
          200: '#BDCDC3',
          300: '#9BB4A5',
          400: '#7A9B87',
          500: '#5E7D6C',
          600: '#4A6456',
          700: '#3A4E44',
          800: '#2B3933',
          900: '#1C2521',
          950: '#0E1311',
        },
        // Secondary: Soft Clay - warm, nurturing earth tones
        clay: {
          50: '#FAF6F3',
          100: '#F4EBE4',
          200: '#E9D7C9',
          300: '#DCBEA8',
          400: '#CFA287',
          500: '#BC8769',
          600: '#A66F54',
          700: '#8B5A43',
          800: '#6F4735',
          900: '#533528',
          950: '#2F1E17',
        },
        // Secondary: Mist Grey - calm, spacious neutrals
        mist: {
          50: '#F7F8F8',
          100: '#EFF1F1',
          200: '#DFE3E3',
          300: '#CDD3D4',
          400: '#B5BFC0',
          500: '#98A5A7',
          600: '#7B8A8D',
          700: '#627073',
          800: '#4B5759',
          900: '#353E40',
          950: '#1D2223',
        },
        // Accent: Sunrise Amber - warm, hopeful energy
        amber: {
          50: '#FEF9F3',
          100: '#FDF2E6',
          200: '#FBE5CD',
          300: '#F8D4A8',
          400: '#F4BE7E',
          500: '#EFA554',
          600: '#E18B36',
          700: '#C27127',
          800: '#9C5A20',
          900: '#744419',
          950: '#42260E',
        },
        // Semantic color mappings for easy use
        primary: {
          DEFAULT: '#6BA890',
          light: '#A8CFBF',
          dark: '#446D5E',
        },
        secondary: {
          DEFAULT: '#D4C4AE',
          light: '#EDE6DC',
          dark: '#A8937A',
        },
        accent: {
          DEFAULT: '#EFA554',
          light: '#F8D4A8',
          dark: '#C27127',
        },
      },
    },
  },
  plugins: [],
};
