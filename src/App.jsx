import { ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import AppRoutes from './routes/AppRoutes'
import { useTheme } from './context/ThemeContext'

export default function App() {
  const { isDark } = useTheme()

  return (
    <>
      <AppRoutes />
      <ToastContainer
        position="top-right"
        autoClose={3500}
        newestOnTop
        theme={isDark ? 'dark' : 'light'}
        toastClassName="!rounded-xl !font-sans !text-sm"
      />
    </>
  )
}
