import { StrictMode, type CSSProperties } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { AdminDashboardNeuWeb } from './admin-dashboard'

// The dashboard fills the window; below 1440 × 810 the page scrolls instead of squeezing it.
const fill = { '--page-w': 'max(100vw, 1440px)', '--page-h': 'max(100vh, 810px)' } as CSSProperties

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <div style={fill}>
      <AdminDashboardNeuWeb />
    </div>
  </StrictMode>,
)
