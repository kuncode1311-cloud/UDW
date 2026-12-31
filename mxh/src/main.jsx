import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import './index.css';
import App from './App.jsx';

// Tự nhận diện basename khi chạy trên GitHub Pages (/mxh) hoặc máy local (/)
const routerBasename = window.location.pathname.startsWith('/mxh')
  ? '/mxh'
  : '/';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter basename={routerBasename}>
      <App />
    </BrowserRouter>
  </StrictMode>
);
