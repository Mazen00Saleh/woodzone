import type { Config } from 'tailwindcss'

// Public site: colours come from the project photos (limestone, sky, timber glow). The older `wood`,
// `stone`, `ivory` and `charcoal` tokens stay because the dashboard still uses them.
export default <Partial<Config>>{
  // Apply hover: styles only on devices that can hover (avoids sticky hover on touch screens).
  future: { hoverOnlyWhenSupported: true },
  theme: {
    extend: {
      colors: {
        // dashboard + legacy
        wood: { DEFAULT: '#45241a', light: '#6b3e2c', accent: '#835637' },
        stone: { DEFAULT: '#d8d2cb', light: '#ebe7e1' },
        ivory: '#f7f4ef',
        charcoal: '#262626',
        // public site
        limestone: { DEFAULT: '#f1ede6', deep: '#e3ddd2' },
        sky: { DEFAULT: '#bfd6f3', deep: '#6e9be0' },
        ember: { DEFAULT: '#f2a765', deep: '#d98a3d' },
        dusk: { DEFAULT: '#1d2b45', deep: '#101a2e' },
        walnut: '#3a2218',
        ink: '#121821'
      },
      fontFamily: {
        display: ['"Bricolage Grotesque"', 'system-ui', 'sans-serif'],
        sans: ['"Instrument Sans"', 'system-ui', 'sans-serif']
      },
      borderRadius: { '4xl': '2rem', '5xl': '2.5rem' },
      // One shared easing so every movement decelerates the same way: fast start, long soft landing.
      transitionTimingFunction: { 'out-expo': 'cubic-bezier(0.16, 1, 0.3, 1)', spring: 'cubic-bezier(0.34, 1.45, 0.64, 1)' }
    }
  }
}
