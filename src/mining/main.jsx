import React from 'react';
import { createRoot } from 'react-dom/client';
import MiningApp from './App.jsx';
createRoot(document.getElementById('mining-root')).render(<React.StrictMode><MiningApp /></React.StrictMode>);
