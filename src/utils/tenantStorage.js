// Carts, wishlists and logins saved in the browser belong to one tenant. When
// REACT_APP_TENANT_ID changes, drop them so old products cannot end up in a new order.
const TENANT_ID = process.env.REACT_APP_TENANT_ID || 'default';
const MARKER = 'storefrontTenant';
const TENANT_KEYS = ['cart', 'guestCompareList', 'authToken', 'authUser', 'customerEmail'];

export const clearOtherTenantData = () => {
  try {
    if (localStorage.getItem(MARKER) === TENANT_ID) return;
    TENANT_KEYS.forEach((key) => localStorage.removeItem(key));
    Object.keys(localStorage)
      .filter((key) => key.startsWith('catalogue:') || key.startsWith('webContentCache'))
      .filter((key) => !key.startsWith(`catalogue:${TENANT_ID}:`) && key !== `webContentCache:${TENANT_ID}`)
      .forEach((key) => localStorage.removeItem(key));
    Object.keys(localStorage).filter((key) => key.startsWith('wishlistItems')).forEach((key) => localStorage.removeItem(key));
    localStorage.setItem(MARKER, TENANT_ID);
  } catch {
    // Storage blocked: nothing was saved, so nothing to clear.
  }
};
