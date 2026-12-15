import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import './styles.css'
import CloudAccess from './components/CloudAccess.jsx'

createRoot(document.getElementById('root')).render(<CloudAccess><App /></CloudAccess>)
