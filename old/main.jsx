import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from '../src/App.jsx'
import './index.css'
import 'responsive.css'
import 'theme.css'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import Sobre from '../src/pages/Sobre.jsx'
const root = createBrowserRouter([
  {
    path: "/",
    element: <App />,
  },
  {
    path: "/pages",
    element: <Sobre />,
}
])

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <RouterProvider router={root} />
  </StrictMode>,
)
