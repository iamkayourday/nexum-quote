import { useState, useEffect } from 'react';

export const useClickIds = () => {
  const [clickIds, setClickIds] = useState({
    gclid: '',
    msclkid: ''
  });

  useEffect(() => {
    const captureClickIds = () => {
      // Capture from URL
      const params = new URLSearchParams(window.location.search);
      const urlGclid = params.get('gclid');
      const urlMsclkid = params.get('msclkid');

      // Capture from localStorage
      const storedGclid = localStorage.getItem('gclid');
      const storedMsclkid = localStorage.getItem('msclkid');

      // Capture from GTM globals
      const gtmGclid = window.gtmGclid;
      const gtmMsclkid = window.gtmMsclkid;

      // Set values with priority: URL > GTM > localStorage
      const gclid = urlGclid || gtmGclid || storedGclid || '';
      const msclkid = urlMsclkid || gtmMsclkid || storedMsclkid || '';

      // Store in localStorage for persistence
      if (gclid) localStorage.setItem('gclid', gclid);
      if (msclkid) localStorage.setItem('msclkid', msclkid);

      setClickIds({ gclid, msclkid });
      
      // Push to dataLayer
      if (window.dataLayer && (gclid || msclkid)) {
        window.dataLayer.push({
          event: 'click_ids_captured',
          gclid,
          msclkid
        });
      }
    };

    // Listen for postMessage from parent (Wix)
    const handleMessage = (event) => {
      if (event.data?.gclid || event.data?.msclkid) {
        const { gclid, msclkid } = event.data;
        
        if (gclid) {
          localStorage.setItem('gclid', gclid);
          setClickIds(prev => ({ ...prev, gclid }));
        }
        if (msclkid) {
          localStorage.setItem('msclkid', msclkid);
          setClickIds(prev => ({ ...prev, msclkid }));
        }
      }
    };

    window.addEventListener('message', handleMessage);
    captureClickIds();

    // Try multiple times for slow loads
    const timers = [100, 500, 1000, 2000].map(delay => 
      setTimeout(captureClickIds, delay)
    );

    return () => {
      window.removeEventListener('message', handleMessage);
      timers.forEach(clearTimeout);
    };
  }, []);

  return clickIds;
};