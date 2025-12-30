import React from 'react';
import ReactDOM from 'react-dom/client';
import Popup from './components/Popup';
import ErrorBoundary from './components/ErrorBoundary';
import './styles/popup.css';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error('Root element not found');
}
ReactDOM.createRoot(rootElement).render(
  <React.StrictMode>
    <ErrorBoundary>
      <Popup />
    </ErrorBoundary>
  </React.StrictMode>
);
