import React from 'react';
import { Link } from 'react-router-dom';
import './InfoPages.css';

const Page404 = () => (
  <div className="container dt-info dt-missing">
    <div className="dt-missing-keys" aria-hidden="true"><span>4</span><span>0</span><span>4</span></div>
    <h1>That page is not here</h1>
    <p>The link may be old, or the address may have a typo in it.</p>
    <div className="dt-info-actions">
      <Link to="/shop" className="dt-btn">See our products</Link>
      <Link to="/" className="dt-btn dt-btn-line">Go to the home page</Link>
    </div>
  </div>
);

export default Page404;
