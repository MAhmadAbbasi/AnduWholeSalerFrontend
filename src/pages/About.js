import React from 'react';
import { Link } from 'react-router-dom';
import STORE from '../config/store';
import './InfoPages.css';

const About = () => (
  <div className="container dt-info">
    <div className="dt-info-split">
      <div>
        <h1>About {STORE.name}</h1>
        <p>
          {STORE.name} is a technology shop in {STORE.addressLine1}, District Bahawalpur. We sell laptops, mobiles,
          gaming devices, tools and the accessories that go with them.
        </p>
        <p>
          You can order on this website or come and see us. If you are unsure which product suits you, ask before you
          buy. We would rather help you choose the right one than sell you the wrong one.
        </p>
        <div className="dt-info-actions">
          <Link to="/shop" className="dt-btn">See our products</Link>
          <Link to="/contact" className="dt-btn dt-btn-line">Contact us</Link>
        </div>
      </div>
      <img src="/assets/brand/side-contact.webp" alt="Laptop, phone, headset and mouse on a dark desk" width="640" height="560" />
    </div>
  </div>
);

export default About;
