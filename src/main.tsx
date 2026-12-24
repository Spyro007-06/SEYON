import { StrictMode } from 'react'
import { hydrateRoot } from 'react-dom/client'
import './styles/global.css'
import { App } from './App'

// The landing screen is already in the page (see vite.config.ts); App takes it over and adds the rest
hydrateRoot(
  document.getElementById('root')!,
  <StrictMode>
    <App />
  </StrictMode>,
)
