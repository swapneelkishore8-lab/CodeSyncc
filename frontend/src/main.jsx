import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import App from './App'
import { AuthProvider } from './hooks/useAuth'
import './styles/globals.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
        <Toaster 
          position="top-right"
          toastOptions={{
            className: 'toast-custom',
            duration: 4000,
            style: {
              background: '#16161F',
              border: '1px solid #1E1E2E',
              color: '#E8E8F0',
            },
            success: {
              iconTheme: {
                primary: '#00FF94',
                secondary: '#0A0A0F',
              },
            },
            error: {
              iconTheme: {
                primary: '#FF4466',
                secondary: '#0A0A0F',
              },
            },
          }}
        />
      </AuthProvider>
    </BrowserRouter>
  </React.StrictMode>,
)

