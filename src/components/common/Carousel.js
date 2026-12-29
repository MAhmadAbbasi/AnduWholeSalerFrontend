import React, { useCallback, useEffect, useRef, useState } from 'react';
import './Carousel.css';

// A row that scrolls sideways. Shows arrows or dots only when there is more to see.
const Carousel = ({ label, className = '', arrows = false, dots = false, children }) => {
  const trackRef = useRef(null);
  const [{ pages, page }, setState] = useState({ pages: 1, page: 0 });

  const measure = useCallback(() => {
    const el = trackRef.current;
    if (!el || !el.clientWidth) return; // not laid out yet
    const room = el.scrollWidth - el.clientWidth;
    const nextPages = room > 4 ? Math.ceil(room / el.clientWidth - 0.05) + 1 : 1;
    const nextPage = room > 4 ? Math.round((el.scrollLeft / room) * (nextPages - 1)) : 0;
    setState((s) => (s.pages === nextPages && s.page === nextPage ? s : { pages: nextPages, page: nextPage }));
  }, []);

  useEffect(() => {
    measure();
    // Also fires once the row first gets a width, for example after the styles load.
    const observer = new ResizeObserver(measure);
    observer.observe(trackRef.current);
    return () => observer.disconnect();
  }, [measure, children]);

  const goTo = (n) => {
    const el = trackRef.current;
    const room = el.scrollWidth - el.clientWidth;
    el.scrollTo({ left: (room * n) / (pages - 1), behavior: 'smooth' });
  };

  return (
    <div className={`dt-carousel ${className}`}>
      <div className="dt-carousel-track" ref={trackRef} onScroll={measure} role="group" aria-label={label}>
        {children}
      </div>
      {arrows && pages > 1 && (
        <>
          <button type="button" className="dt-carousel-arrow is-prev" aria-label={`Previous ${label}`} disabled={page === 0} onClick={() => goTo(page - 1)}><i className="fi-rs-angle-left"></i></button>
          <button type="button" className="dt-carousel-arrow is-next" aria-label={`Next ${label}`} disabled={page === pages - 1} onClick={() => goTo(page + 1)}><i className="fi-rs-angle-right"></i></button>
        </>
      )}
      {dots && pages > 1 && (
        <div className="dt-dots">
          {Array.from({ length: pages }, (_, i) => (
            <button key={i} type="button" className={i === page ? 'is-active' : ''} aria-label={`${label}, page ${i + 1}`} aria-current={i === page} onClick={() => goTo(i)} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Carousel;
