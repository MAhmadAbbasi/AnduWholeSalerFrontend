import React from 'react';
import STORE from '../../config/store';

// `light` is the white and amber version for dark backgrounds.
const Logo = ({ light = false }) => (
  <img className="dt-logo" src={`/assets/brand/logo${light ? '-light-2' : ''}.webp`} alt={STORE.name} width="660" height="105" />
);

export default Logo;
