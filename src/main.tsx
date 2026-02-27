import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

window.addEventListener('error', (event) => {
  document.body.innerHTML += `<div style="color:red; background: black; padding: 20px; z-index: 9999; position: absolute; top: 0; width: 100%;"><h2>Runtime Error:</h2><pre>${event.error?.stack || event.message}</pre></div>`;
});
window.addEventListener('unhandledrejection', (event) => {
  document.body.innerHTML += `<div style="color:red; background: black; padding: 20px; z-index: 9999; position: absolute; top: 0; width: 100%;"><h2>Unhandled Promise Rejection:</h2><pre>${event.reason?.stack || event.reason}</pre></div>`;
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
