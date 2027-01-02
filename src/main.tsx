import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './tailwind.css'
import './styles/main.scss'
import App from './App.tsx'
import { initializeAppearancePreferences } from './utils/appearancePreferences'

initializeAppearancePreferences()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
