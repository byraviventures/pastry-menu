const logout = () => {
  // clear browser storage
  localStorage.removeItem('userPhone');
  localStorage.removeItem('pmUserPhone');

  // clear cookies
  document.cookie = "userPhone=; Max-Age=0; path=/;";
  document.cookie = "pmUserPhone=; Max-Age=0; path=/;";

  // redirect to login
  window.location.href = '/login';
};
