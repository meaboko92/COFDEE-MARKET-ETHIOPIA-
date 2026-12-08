import React from 'react';
import { createRoot } from 'react-dom/client';
import SellRentApp from '../sell-rent/App.jsx';
import '../sell-rent/styles.css';
createRoot(document.getElementById('machinery-root')).render(<React.StrictMode><SellRentApp appType="machinery" /></React.StrictMode>);