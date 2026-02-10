import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import TemplateTSLR3F from './TemplateTSLR3F.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <TemplateTSLR3F />
  </StrictMode>,
)
