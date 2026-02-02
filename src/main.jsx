import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import ErrorBoundary from './ErrorBoundary.jsx'
import './index.css'

const rootEl = document.getElementById('root')
if (!rootEl) {
  document.body.innerHTML = '<div style="padding:2rem;font-family:system-ui;background:#0f0f12;color:#ef4444;min-height:100vh">Erreur: élément #root introuvable.</div>'
} else {
  try {
    ReactDOM.createRoot(rootEl).render(
      <React.StrictMode>
        <ErrorBoundary>
          <App />
        </ErrorBoundary>
      </React.StrictMode>,
    )
  } catch (err) {
    rootEl.innerHTML = `<div style="padding:2rem;font-family:system-ui;background:#0f0f12;color:#f4f4f5"><h2 style="color:#ef4444">Erreur au chargement</h2><pre style="background:#18181c;padding:1rem;margin-top:1rem;overflow:auto">${String(err)}</pre></div>`
    console.error(err)
  }
}
