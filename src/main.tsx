import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/global.css'
import { App } from './App'
import { loadLiveContent } from './content/live'

// Render once the admin's saved content is in (or has failed / timed out), so nothing swaps after first paint
loadLiveContent().finally(() =>
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  ),
)
