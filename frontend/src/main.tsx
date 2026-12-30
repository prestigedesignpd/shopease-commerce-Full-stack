import { StrictMode } from 'react'
import { QueryClientProvider } from '@tanstack/react-query'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { queryClient } from './lib/queryClient'
import { setUnauthorizedHandler } from './services/api/client'
import { useAuthStore } from './stores/auth.store'

// Automatically clear only the matching session scope if the backend returns HTTP 401
setUnauthorizedHandler((requestUrl) => {
  if (requestUrl && requestUrl.startsWith('/admin')) {
    useAuthStore.getState().adminLogout()
    return
  }
  useAuthStore.getState().logout()
})

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  </StrictMode>
)
