import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { setLocale } from '@arcgis/core/intl.js';
import '@fontsource-variable/inter';
import '@arcgis/core/assets/esri/themes/light/main.css';
import './styles/app.css';
import App from './App';
import { AuthProvider } from './context/AuthContext';

setLocale('ro');

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AuthProvider>
      <App />
    </AuthProvider>
  </StrictMode>,
);
