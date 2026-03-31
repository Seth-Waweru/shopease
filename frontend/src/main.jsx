import React, { Suspense } from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import App from './App';
import './index.css';

function FullPageLoader() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-white">
      <div className="flex flex-col items-center gap-4">
        <div className="relative">
          <div className="w-14 h-14 border-4 border-dark-100 rounded-full" />
          <div className="absolute inset-0 w-14 h-14 border-4 border-t-primary-500 rounded-full animate-spin" />
        </div>
        <p className="font-display text-xl font-bold text-dark-900">
          Shop<span className="text-primary-500">Ease</span>
        </p>
      </div>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <Suspense fallback={<FullPageLoader />}>
        <App />
      </Suspense>
      <Toaster
        position="top-right"
        gutter={8}
        containerStyle={{ top: 80 }}
        toastOptions={{
          duration: 3500,
          style: {
            fontFamily: '"DM Sans", system-ui, sans-serif',
            fontWeight: 500,
            borderRadius: '14px',
            padding: '14px 18px',
            fontSize: '14px',
            maxWidth: '380px',
          },
          success: {
            style: {
              background: '#0e0e0e',
              color: '#ffffff',
              borderLeft: '4px solid #22c55e',
            },
            iconTheme: { primary: '#22c55e', secondary: '#0e0e0e' },
          },
          error: {
            style: {
              background: '#0e0e0e',
              color: '#ffffff',
              borderLeft: '4px solid #ef4444',
            },
            iconTheme: { primary: '#ef4444', secondary: '#0e0e0e' },
          },
          loading: {
            style: {
              background: '#0e0e0e',
              color: '#ffffff',
              borderLeft: '4px solid #f97316',
            },
          },
        }}
      />
    </BrowserRouter>
  </React.StrictMode>
);
