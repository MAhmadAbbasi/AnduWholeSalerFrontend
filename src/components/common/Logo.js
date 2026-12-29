import React from 'react';
import STORE from '../../config/store';

const Logo = () => (
  <img className="dt-logo" src="/assets/brand/logo.webp" alt={STORE.name} width="660" height="105" />
);

export default Logo;
