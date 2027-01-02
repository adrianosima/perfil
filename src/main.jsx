import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import './theme.css'
import './responsive.css'
import './animations.css'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import Sobre from './pages/Sobre.jsx'
import { FavoritosProvider } from './context/FavoritosContext.jsx'
import { ProjetosProvider } from './context/ProjetosContext.jsx'
import { AuthProvider } from './context/AuthContext.jsx'

const root = createBrowserRouter([
  {
    path: "/",
    element: <App />,
  },
  {
    path: "/sobre",
    element: <Sobre /> 
    
  },
])

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AuthProvider>
      <FavoritosProvider>
        <ProjetosProvider>
          <RouterProvider router={root} />
        </ProjetosProvider>
      </FavoritosProvider>
    </AuthProvider>
  </StrictMode>,
)
