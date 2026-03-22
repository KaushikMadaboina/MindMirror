/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        mm: {
          background: "#0B1120",
          card: "#111827",
          primary: "#6366F1",
          "text-primary": "#E5E7EB",
          "text-secondary": "#9CA3AF",
          accent: "#22C55E",
        },
      },
      backgroundImage: {
        app: "radial-gradient(circle at 12% 12%, rgba(56,189,248,0.35), transparent 30%), radial-gradient(circle at 80% 16%, rgba(129,140,248,0.35), transparent 28%), radial-gradient(circle at 50% 85%, rgba(45,212,191,0.25), transparent 30%), linear-gradient(135deg, #eef6ff 0%, #eff4ff 48%, #ecfeff 100%)",
      },
      boxShadow: {
        soft: "0 16px 44px -22px rgba(15, 23, 42, 0.8)",
      },
    },
  },
  plugins: [],
}

