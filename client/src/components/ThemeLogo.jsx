import { useTheme } from '../context/theme'

// The logo in the right colors for the current theme (dark text on light, light text on dark)
function ThemeLogo({ className }) {
  const { theme } = useTheme()
  return (
    <img
      src={theme === 'dark' ? '/logo-dark.svg' : '/logo.svg'}
      alt="FridgeRescue"
      className={className}
    />
  )
}

export default ThemeLogo