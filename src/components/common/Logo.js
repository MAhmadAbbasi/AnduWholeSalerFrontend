import React from 'react';
import STORE from '../../config/store';

// `light` is the white and yellow version for dark backgrounds.
const Logo = ({ light = false }) => (
  <img className="dt-logo" src={`/assets/brand/logo${light ? '-light' : ''}.webp`} alt={STORE.name} width="660" height="105" />
);

export default Logo;
