import React from 'react';
import ReactDOM from 'react-dom/client';
import { RootSwitcher } from './RootSwitcher';
import './index.css';
import './v1/index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <RootSwitcher />
  </React.StrictMode>
);
