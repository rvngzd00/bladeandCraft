import React from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.js';
import './styles/site.css';
import {activateMotion} from './animations/motion.js';
createRoot(document.getElementById('root')).render(React.createElement(App));
requestAnimationFrame(()=>requestAnimationFrame(activateMotion));
