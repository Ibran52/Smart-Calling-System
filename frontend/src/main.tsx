import React, { useEffect } from 'react'
import ReactDOM from 'react-dom/client'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ConfigProvider, theme as antdTheme } from 'antd'
import App from './App'
import './index.css'
import './styles/globals.css'
import { useThemeStore } from './store/themeStore'

// Create React Query client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
      staleTime: 5 * 60 * 1000, // 5 minutes
    },
  },
})

// Professional Theme Provider Component - Google Style
function ThemeProvider({ children }: { children: React.ReactNode }) {
  const { mode } = useThemeStore()

  // Apply theme to document for CSS variables
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', mode)
  }, [mode])

  const lightTheme = {
    algorithm: antdTheme.defaultAlgorithm,
    token: {
      colorPrimary: '#1a73e8', // Google Blue
      colorSuccess: '#1e8e3e', // Google Green
      colorWarning: '#f9ab00', // Google Yellow
      colorError: '#d93025', // Google Red
      colorInfo: '#1a73e8',
      borderRadius: 8,
      fontSize: 14,
      fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
      colorBgContainer: '#ffffff',
      colorBgLayout: '#f8f9fa',
      colorBorder: '#dadce0',
      colorText: '#202124',
      colorTextSecondary: '#5f6368',
      controlHeight: 40,
    },
  }

  const darkTheme = {
    algorithm: antdTheme.darkAlgorithm,
    token: {
      colorPrimary: '#8ab4f8', // Google Blue (dark mode)
      colorSuccess: '#81c995', // Google Green (dark mode)
      colorWarning: '#fdd663', // Google Yellow (dark mode)
      colorError: '#f28b82', // Google Red (dark mode)
      colorInfo: '#8ab4f8',
      borderRadius: 8,
      fontSize: 14,
      fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
      colorBgContainer: '#202124',
      colorBgLayout: '#292a2d',
      colorBorder: '#3c4043',
      colorText: '#e8eaed',
      colorTextSecondary: '#9aa0a6',
      controlHeight: 40,
    },
  }

  return (
    <ConfigProvider theme={mode === 'dark' ? darkTheme : lightTheme}>
      {children}
    </ConfigProvider>
  )
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <App />
      </ThemeProvider>
    </QueryClientProvider>
  </React.StrictMode>,
)
