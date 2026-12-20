import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './style.css';

// Titik Masuk Utama Frontend React Website SD Qita
const elemenWadah = document.getElementById('root');

if (elemenWadah) {
  const akarAplikasi = createRoot(elemenWadah);
  akarAplikasi.render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  );
} else {
  console.error('Elemen #root tidak ditemukan pada dokumen HTML.');
}
