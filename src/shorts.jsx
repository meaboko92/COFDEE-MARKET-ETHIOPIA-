import React from 'react';
import { createRoot } from 'react-dom/client';
import ShortsApp from './ShortsApp.jsx';
import './shorts.css';

createRoot(document.getElementById('shorts-root')).render(
  <React.StrictMode><ShortsApp /></React.StrictMode>,
);
