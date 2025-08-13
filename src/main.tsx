// src/main.tsx

import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import './index.css';

// Import all of our application-wide providers
import { NotificationProvider } from './context/NotificationContext';
import { UserProvider } from './context/UserContext';
import { ReorderProvider } from './context/ReorderContext';
import { ClientProvider } from './context/ClientContext';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <NotificationProvider>
         <ClientProvider>
          <UserProvider>
            <ReorderProvider>
              <App />
            </ReorderProvider>
          </UserProvider>
        </ClientProvider>
      </NotificationProvider>
    </BrowserRouter>
  </React.StrictMode>
);