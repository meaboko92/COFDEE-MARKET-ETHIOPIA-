import React from 'react';
import { createRoot } from 'react-dom/client';
import SellRentApp from './App.jsx';
import './styles.css';

createRoot(document.getElementById('sell-rent-root')).render(
  <React.StrictMode><SellRentApp /></React.StrictMode>
);