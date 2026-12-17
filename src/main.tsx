import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { App } from './App'
import './globals.css'

const root = document.getElementById('root')!
const app = <StrictMode><App /></StrictMode>

// Em produção o HTML já vem pronto do build; no "npm run dev" a página é montada do zero.
if (root.hasChildNodes()) hydrateRoot(root, app)
else createRoot(root).render(app)
