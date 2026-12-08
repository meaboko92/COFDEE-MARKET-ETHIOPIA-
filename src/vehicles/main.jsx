import React from 'react';
import { createRoot } from 'react-dom/client';
import SellRentApp from '../sell-rent/App.jsx';
import '../sell-rent/styles.css';
createRoot(document.getElementById('vehicles-root')).render(<React.StrictMode><SellRentApp appType="vehicles" /></React.StrictMode>);