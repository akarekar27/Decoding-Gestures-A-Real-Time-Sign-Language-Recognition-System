import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'

// NOT using StrictMode to prevent double initialization of camera
ReactDOM.createRoot(document.getElementById('root')).render(
  <App />
)
