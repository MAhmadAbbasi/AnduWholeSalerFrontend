import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import './styles/theme.css';
import { clearOtherTenantData } from './utils/tenantStorage';
import App from './App';

clearOtherTenantData();

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
