// tailwind.config.ts
import type { Config } from "tailwindcss";

export default {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./app/**/*.{ts,tsx}",
    "./src/**/*.{ts,tsx}",
  ],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        success: {
          DEFAULT: "hsl(var(--success))",
          foreground: "hsl(var(--success-foreground))",
        },
        warning: {
          DEFAULT: "hsl(var(--warning))",
          foreground: "hsl(var(--warning-foreground))",
        },
        sidebar: {
          DEFAULT: "hsl(var(--sidebar))",
          foreground: "hsl(var(--sidebar-foreground))",
          primary: "hsl(var(--sidebar-primary))",
          "primary-foreground": "hsl(var(--sidebar-primary-foreground))",
          accent: "hsl(var(--sidebar-accent))",
          "accent-foreground": "hsl(var(--sidebar-accent-foreground))",
          border: "hsl(var(--sidebar-border))",
          ring: "hsl(var(--sidebar-ring))",
        },
        chart: {
          1: "hsl(var(--chart-1))",
          2: "hsl(var(--chart-2))",
          3: "hsl(var(--chart-3))",
          4: "hsl(var(--chart-4))",
          5: "hsl(var(--chart-5))",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      fontFamily: {
        sans: [
          "Inter",
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "Roboto",
          "Helvetica Neue",
          "Arial",
          "Noto Sans",
          "sans-serif",
        ],
        serif: [
          "Lora",
          "ui-serif",
          "Georgia",
          "Cambria",
          "Times New Roman",
          "Times",
          "serif",
        ],
        mono: [
          "Fira Code",
          "ui-monospace",
          "SFMono-Regular",
          "Menlo",
          "Monaco",
          "Consolas",
          "Liberation Mono",
          "Courier New",
          "monospace",
        ],
      },
      keyframes: {
        //Landing 
        gradient: {
          '0%, 100%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
        },
        'spin-reverse': {
          from: { transform: 'rotate(360deg)' },
          to: { transform: 'rotate(0deg)' },
        },
        // Radix UI Animations
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        
        // Medical Animations
        heartbeat: {
          "0%": { transform: "scale(1)" },
          "5%": { transform: "scale(1.15)" },
          "10%": { transform: "scale(1)" },
          "15%": { transform: "scale(1.08)" },
          "20%": { transform: "scale(1)" },
        },
        "heartbeat-slow": {
          "0%, 100%": { transform: "scale(1)" },
          "50%": { transform: "scale(1.08)" },
        },
        "pulse-glow": {
          "0%, 100%": { 
            opacity: "1",
            boxShadow: "0 0 5px currentColor",
          },
          "50%": { 
            opacity: "0.8",
            boxShadow: "0 0 25px currentColor",
          },
        },
        "pulse-slow": {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.6" },
        },
        "pulse-subtle": {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.6" },
        },
        "fade-in": {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
        "fade-in-up": {
          from: {
            opacity: "0",
            transform: "translateY(25px)",
          },
          to: {
            opacity: "1",
            transform: "translateY(0)",
          },
        },
        float: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-15px)" },
        },
        scan: {
          "0%": { transform: "translateY(-100%)" },
          "100%": { transform: "translateY(100vh)" },
        },
        hologram: {
          "0%, 100%": { 
            opacity: "0.8",
            transform: "translateY(0) scale(1)",
          },
          "50%": { 
            opacity: "1",
            transform: "translateY(-5px) scale(1.02)",
          },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% center" },
          "100%": { backgroundPosition: "200% center" },
        },
        "ecg-peak": {
          "0%, 100%": { transform: "scale(1)" },
          "50%": { transform: "scale(1.25)" },
        },
        "rotate-slow": {
          from: { transform: "rotate(0deg)" },
          to: { transform: "rotate(360deg)" },
        },
        breath: {
          "0%, 100%": { transform: "scale(1)" },
          "50%": { transform: "scale(1.08)" },
        },
        "critical-blink": {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.4" },
        },
        wave: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
        "stroke-dashoffset": {
          from: { strokeDashoffset: "283" },
          to: { strokeDashoffset: "var(--offset)" },
        },
        "bpm-count": {
          "0%": { transform: "scale(1)" },
          "50%": { transform: "scale(1.08)" },
          "100%": { transform: "scale(1)" },
        },
        "connection-pulse": {
          "0%, 100%": { 
            opacity: "0.6",
            transform: "scale(1)",
          },
          "50%": { 
            opacity: "1",
            transform: "scale(1.15)",
          },
        },
        "skeleton-loading": {
          "0%": { backgroundPosition: "200% 0" },
          "100%": { backgroundPosition: "-200% 0" },
        },
        
        // Layout Animations
        "slide-up": {
          from: { 
            opacity: "0",
            transform: "translateY(30px)",
          },
          to: { 
            opacity: "1",
            transform: "translateY(0)",
          },
        },
        "slide-down": {
          from: { 
            opacity: "0",
            transform: "translateY(-30px)",
          },
          to: { 
            opacity: "1",
            transform: "translateY(0)",
          },
        },
        "slide-left": {
          from: { 
            opacity: "0",
            transform: "translateX(30px)",
          },
          to: { 
            opacity: "1",
            transform: "translateX(0)",
          },
        },
        "slide-right": {
          from: { 
            opacity: "0",
            transform: "translateX(-30px)",
          },
          to: { 
            opacity: "1",
            transform: "translateX(0)",
          },
        },
        "scale-in": {
          from: { 
            opacity: "0",
            transform: "scale(0.95)",
          },
          to: { 
            opacity: "1",
            transform: "scale(1)",
          },
        },
      },
      animation: {

        //Loading Screen 
        // 'scan': 'scan 2s linear infinite',
        'gradient': 'gradient 3s ease infinite',
        'spin-reverse': 'spin-reverse 1s linear infinite',
        // 'shimmer': 'shimmer 2s infinite',
        // Radix UI
        "accordion-down": "accordion-down 0.2s cubic-bezier(0.4, 0, 0.2, 1)",
        "accordion-up": "accordion-up 0.2s cubic-bezier(0.4, 0, 0.2, 1)",
        
        // Medical Animations
        "heartbeat": "heartbeat 1.5s cubic-bezier(0.4, 0, 0.2, 1) infinite",
        "heartbeat-slow": "heartbeat-slow 2s cubic-bezier(0.4, 0, 0.2, 1) infinite",
        "pulse-glow": "pulse-glow 2.5s cubic-bezier(0.4, 0, 0.2, 1) infinite",
        "pulse-slow": "pulse-slow 3.5s cubic-bezier(0.4, 0, 0.2, 1) infinite",
        "pulse-subtle": "pulse-subtle 2.5s cubic-bezier(0.4, 0, 0.2, 1) infinite",
        "fade-in": "fade-in 0.6s cubic-bezier(0.4, 0, 0.2, 1)",
        "fade-in-up": "fade-in-up 0.8s cubic-bezier(0.4, 0, 0.2, 1)",
        "float": "float 4s cubic-bezier(0.4, 0, 0.2, 1) infinite",
        "scan": "scan 3s linear infinite",
        "hologram": "hologram 3s cubic-bezier(0.4, 0, 0.2, 1) infinite",
        "shimmer": "shimmer 4s linear infinite",
        "ecg-peak": "ecg-peak 0.8s cubic-bezier(0.34, 1.56, 0.64, 1)",
        "rotate-slow": "rotate-slow 25s linear infinite",
        "breath": "breath 5s cubic-bezier(0.4, 0, 0.2, 1) infinite",
        "critical-blink": "critical-blink 1.2s cubic-bezier(0.4, 0, 0.2, 1) infinite",
        "wave": "wave 30s linear infinite",
        "radial-progress": "stroke-dashoffset 2s cubic-bezier(0.4, 0, 0.2, 1)",
        "bpm-counter": "bpm-count calc(60s / var(--bpm, 72)) cubic-bezier(0.4, 0, 0.2, 1) infinite",
        "connection-pulse": "connection-pulse 2.5s cubic-bezier(0.4, 0, 0.2, 1) infinite",
        "skeleton": "skeleton-loading 2s linear infinite",
        
        // Layout Animations
        "slide-up": "slide-up 0.6s cubic-bezier(0.4, 0, 0.2, 1)",
        "slide-down": "slide-down 0.6s cubic-bezier(0.4, 0, 0.2, 1)",
        "slide-left": "slide-left 0.6s cubic-bezier(0.4, 0, 0.2, 1)",
        "slide-right": "slide-right 0.6s cubic-bezier(0.4, 0, 0.2, 1)",
        "scale-in": "scale-in 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)",
      },
      backdropBlur: {
        xs: "2px",
        sm: "4px",
        md: "8px",
        lg: "12px",
        xl: "16px",
        "2xl": "24px",
        "3xl": "40px",
      },
      backdropSaturate: {
        "125": "1.25",
        "150": "1.5",
        "200": "2",
      },
      boxShadow: {
        "soft": "var(--shadow-soft)",
        "card": "var(--shadow-card)",
        "glow": "var(--shadow-glow)",
        "elevated": "var(--shadow-elevated)",
        "xs": "var(--shadow-xs)",
        "sm": "var(--shadow-sm)",
        "md": "var(--shadow-md)",
        "lg": "var(--shadow-lg)",
        "xl": "var(--shadow-xl)",
        "2xl": "var(--shadow-2xl)",
        "inner-soft": "inset 0 2px 4px 0 rgb(0 0 0 / 0.05)",
        "inner-glow": "inset 0 0 20px 0 hsl(var(--primary) / 0.1)",
      },
      backgroundImage: {
        "gradient-primary": "var(--gradient-primary)",
        "gradient-accent": "var(--gradient-accent)",
        "gradient-success": "var(--gradient-success)",
        "gradient-hero": "var(--gradient-hero)",
        "gradient-card": "var(--gradient-card)",
        "gradient-glass": "var(--gradient-glass)",
        "gradient-risk-low": "var(--gradient-risk-low)",
        "gradient-risk-medium": "var(--gradient-risk-medium)",
        "gradient-risk-high": "var(--gradient-risk-high)",
        "gradient-ecg": "linear-gradient(90deg, transparent, #3b82f6, transparent)",
        "gradient-shimmer": "linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.15), transparent)",
      },
      backgroundSize: {
        "200-auto": "200% auto",
        "300-auto": "300% auto",
      },
      animationDelay: {
        "100": "100ms",
        "200": "200ms",
        "300": "300ms",
        "400": "400ms",
        "500": "500ms",
        "600": "600ms",
        "700": "700ms",
        "800": "800ms",
        "900": "900ms",
        "1000": "1000ms",
      },
      animationDuration: {
        "1000": "1000ms",
        "2000": "2000ms",
        "3000": "3000ms",
        "4000": "4000ms",
        "5000": "5000ms",
      },
      scale: {
        "102": "1.02",
        "105": "1.05",
        "108": "1.08",
        "115": "1.15",
        "120": "1.20",
      },
      opacity: {
        "15": "0.15",
        "25": "0.25",
        "35": "0.35",
        "65": "0.65",
        "85": "0.85",
      },
      borderWidth: {
        "3": "3px",
        "5": "5px",
        "6": "6px",
      },
      spacing: {
        "18": "4.5rem",
        "88": "22rem",
        "100": "25rem",
        "112": "28rem",
        "128": "32rem",
        "144": "36rem",
      },
      gridTemplateColumns: {
        "medical": "repeat(auto-fit, minmax(280px, 1fr))",
        "vitals": "repeat(auto-fit, minmax(240px, 1fr))",
        "dashboard": "1fr 380px",
      },
      zIndex: {
        "60": "60",
        "70": "70",
        "80": "80",
        "90": "90",
        "100": "100",
      },
      transitionTimingFunction: {
        "medical": "cubic-bezier(0.4, 0, 0.2, 1)",
        "bounce-soft": "cubic-bezier(0.34, 1.56, 0.64, 1)",
      },
      transitionDuration: {
        "400": "400ms",
        "600": "600ms",
        "800": "800ms",
        "1200": "1200ms",
      },
      strokeWidth: {
        "3": "3",
        "4": "4",
      },
    },
  },
  plugins: [
    require("tailwindcss-animate"),
    function ({ addUtilities }: any) {
      addUtilities({
        ".text-balance": {
          "text-wrap": "balance",
        },
        ".text-pretty": {
          "text-wrap": "pretty",
        },
        ".no-scrollbar": {
          "-ms-overflow-style": "none",
          "scrollbar-width": "none",
        },
        ".no-scrollbar::-webkit-scrollbar": {
          display: "none",
        },
        ".truncate-2-lines": {
          display: "-webkit-box",
          "-webkit-line-clamp": "2",
          "-webkit-box-orient": "vertical",
          overflow: "hidden",
        },
        ".truncate-3-lines": {
          display: "-webkit-box",
          "-webkit-line-clamp": "3",
          "-webkit-box-orient": "vertical",
          overflow: "hidden",
        },
        ".glass-effect": {
          background: "rgba(255, 255, 255, 0.08)",
          "backdrop-filter": "blur(16px) saturate(180%)",
          border: "1px solid rgba(255, 255, 255, 0.12)",
        },
        ".glass-effect-heavy": {
          background: "rgba(0, 0, 0, 0.75)",
          "backdrop-filter": "blur(24px) saturate(200%)",
          border: "1px solid rgba(255, 255, 255, 0.15)",
        },
        ".ecg-monitor": {
          background: "linear-gradient(90deg, transparent 49%, rgba(255,255,255,0.03) 50%, transparent 51%), linear-gradient(0deg, transparent 49%, rgba(255,255,255,0.03) 50%, transparent 51%)",
          "background-size": "30px 30px",
        },
        ".neon-glow-primary": {
          "box-shadow": "0 0 10px #3b82f6, 0 0 20px #3b82f6, 0 0 30px #3b82f6",
        },
        ".neon-glow-danger": {
          "box-shadow": "0 0 10px #ef4444, 0 0 20px #ef4444, 0 0 30px #ef4444",
        },
        ".skeleton-animation": {
          background: "linear-gradient(90deg, rgba(255, 255, 255, 0.08) 25%, rgba(255, 255, 255, 0.18) 50%, rgba(255, 255, 255, 0.08) 75%)",
          "background-size": "200% 100%",
          animation: "skeleton-loading 2s ease-in-out infinite",
        },
        ".custom-scrollbar": {
          "scrollbar-width": "thin",
        },
        ".custom-scrollbar::-webkit-scrollbar": {
          width: "10px",
          height: "10px",
        },
        ".custom-scrollbar::-webkit-scrollbar-track": {
          background: "rgba(0, 0, 0, 0.1)",
          "border-radius": "8px",
        },
        ".custom-scrollbar::-webkit-scrollbar-thumb": {
          background: "linear-gradient(135deg, #3b82f6, #8b5cf6)",
          "border-radius": "8px",
          border: "2px solid transparent",
          "background-clip": "padding-box",
        },
        ".custom-scrollbar::-webkit-scrollbar-thumb:hover": {
          background: "linear-gradient(135deg, #2563eb, #7c3aed)",
        },
      });
    },
  ],
} satisfies Config;