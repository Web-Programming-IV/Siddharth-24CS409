import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '../../../Experiment 3 - Building the Frontend with React/web/src/index.css'
import App from '../../../Experiment 3 - Building the Frontend with React/web/src/App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
