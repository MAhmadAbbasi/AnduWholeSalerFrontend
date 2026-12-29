import { useEffect } from 'react';

// Bootstrap's script only drives the quick view modal, so it loads once the page is idle.
// Everything else that used to need jQuery plugins is plain React and CSS now.
const BOOTSTRAP_SRC = '/assets/js/vendor/bootstrap.bundle.min.js';

const ProgressiveLoader = () => {
  useEffect(() => {
    const load = () => {
      if (document.querySelector(`script[src="${BOOTSTRAP_SRC}"]`)) return;
      const script = document.createElement('script');
      script.src = BOOTSTRAP_SRC;
      script.async = true;
      document.body.appendChild(script);
    };

    if ('requestIdleCallback' in window) {
      const id = window.requestIdleCallback(load, { timeout: 1500 });
      return () => window.cancelIdleCallback(id);
    }
    const id = setTimeout(load, 300);
    return () => clearTimeout(id);
  }, []);

  return null;
};

export default ProgressiveLoader;
