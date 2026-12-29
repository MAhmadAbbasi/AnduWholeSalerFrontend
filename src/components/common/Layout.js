import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';
import QuickViewModal from './QuickViewModal';
import ProgressiveLoader from './ProgressiveLoader';

const Layout = ({ children }) => {
  const { pathname, search } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [pathname, search]);

  return (
    <>
      <ProgressiveLoader />
      <Header />
      <main>{children}</main>
      <Footer />
      <QuickViewModal />
    </>
  );
};

export default Layout;
