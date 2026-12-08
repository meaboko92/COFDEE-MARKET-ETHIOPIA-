import React from 'react';
import { createRoot } from 'react-dom/client';
import FaithApp from './FaithApp.jsx';
import './faith.css';

createRoot(document.getElementById('faith-root')).render(
  <React.StrictMode><FaithApp /></React.StrictMode>,
);
