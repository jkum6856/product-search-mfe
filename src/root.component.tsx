import React, { useState, useEffect } from 'react';
import { StoreProvider } from './store/StoreProvider';
import { ProductSearchPage } from './components/ProductSearchPage';
import { ToastContainer, ToastData } from './components/ToastContainer';

export default function Root(props: any) {
  const [toasts, setToasts] = useState<ToastData[]>([]);

  // Listen for global toast events from the event bus
  useEffect(() => {
    const getEventBus = () => {
      try {
        const rootModule = (window as any).root;
        if (rootModule && rootModule.eventBus) {
          return rootModule.eventBus;
        }
        return null;
      } catch (error) {
        console.error('Failed to load eventBus:', error);
        return null;
      }
    };

    const eventBus = getEventBus();
    let unsubscribeShowToast: (() => void) | null = null;

    if (eventBus) {
      // Listen for SHOW_TOAST events from ToastService
      unsubscribeShowToast = eventBus.on('SHOW_TOAST', (event: any) => {
        const { message, type, duration } = event.payload || {};
        if (message) {
          const toast: ToastData = {
            id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
            message,
            type: type || 'success',
            duration: duration || 4000
          };
          setToasts(prev => [...prev, toast]);
        }
      });
    }

    return () => {
      if (unsubscribeShowToast) unsubscribeShowToast();
    };
  }, []);

  const handleRemoveToast = (id: string) => {
    setToasts(prev => prev.filter(toast => toast.id !== id));
  };

  return (
    <StoreProvider>
      <ProductSearchPage />
      <ToastContainer toasts={toasts} onRemoveToast={handleRemoveToast} />
    </StoreProvider>
  );
}
