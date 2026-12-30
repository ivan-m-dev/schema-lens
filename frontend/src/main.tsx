import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
// the theme comes first, so component styles can override it
import './styles/theme.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
