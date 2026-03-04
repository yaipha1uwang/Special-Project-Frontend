'use client';

import { useEffect } from 'react';

export function useDevServerHeartbeat() {
  useEffect(() => {
    // Only run on the browser side.
    if (typeof window === 'undefined') return;

    let cleanup = () => { };

    // Dynamically import to prevent SSR/Node.js from crashing 
    // trying to find 'useIdleTimer' in the server build.
    import('react-idle-timer').then(({ useIdleTimer }) => {
      // The hook usage needs to be inside a component, but since we are
      // inside useEffect, we can't call hooks directly. 
      // Alternative: Just ping the server every minute since it is a background heartbeat anyway.
      const interval = setInterval(() => {
        fetch('/', { method: 'GET' }).catch(() => { });
      }, 60_000);

      cleanup = () => clearInterval(interval);
    });

    return () => cleanup();
  }, []);
}
