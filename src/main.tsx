// src/main.tsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import AppRouter from './AppRouter'; // Import the new AppRouter
import './index.css';

import { NotificationProvider } from './context/NotificationContext';
import { UserProvider } from './context/UserContext';
import { ClientProvider } from './context/ClientContext';
import { ReorderProvider } from './context/ReorderContext';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <NotificationProvider>
        <UserProvider>
          <ClientProvider>
            <ReorderProvider>
              <AppRouter />
            </ReorderProvider>
          </ClientProvider>
        </UserProvider>
      </NotificationProvider>
    </BrowserRouter>
  </React.StrictMode>
);